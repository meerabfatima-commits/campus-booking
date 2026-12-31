// Campus Resource Booking API, variant 0: lab equipment and loans.
// No dependencies. Data lives in memory, so it resets when the process restarts.
// On Vercel each function instance has its own copy, so bookings can disappear there.
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";

if (process.env.VERCEL && !process.env.API_TOKEN_SECRET) {
  // A random fallback would differ between instances and reject valid logins.
  throw new Error("Set API_TOKEN_SECRET in the Vercel project settings.");
}
const SECRET = process.env.API_TOKEN_SECRET ?? randomBytes(32).toString("hex");
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const STATUSES = ["reserved", "issued", "returned"];

const users = [
  { id: "u1", username: "student1", password: "pass1234", role: "student" },
  { id: "u2", username: "staff1", password: "pass1234", role: "staff" },
];

const equipment = [
  ["Digital Oscilloscope", "Electronics", "Two-channel 100 MHz oscilloscope for viewing signals.", 6],
  ["Function Generator", "Electronics", "Sine, square and triangle waves up to 20 MHz.", 5],
  ["Digital Multimeter", "Electronics", "Measures voltage, current, resistance and continuity.", 15],
  ["Bench Power Supply", "Electronics", "Adjustable 0-30 V, 5 A DC supply.", 8],
  ["Soldering Station", "Electronics", "Temperature-controlled iron with stand.", 7],
  ["Logic Analyzer", "Electronics", "Eight-channel USB analyzer for digital buses.", 3],
  ["Arduino Uno Kit", "Embedded", "Uno board with breadboard, sensors and jumper wires.", 20],
  ["Raspberry Pi 5", "Embedded", "8 GB single-board computer with power supply.", 10],
  ["ESP32 Dev Board", "Embedded", "Wi-Fi and Bluetooth microcontroller board.", 18],
  ["FPGA Trainer Board", "Embedded", "Entry-level FPGA board for digital design labs.", 4],
  ["Network Switch", "Networking", "24-port managed switch for VLAN labs.", 4],
  ["Lab Router", "Networking", "Enterprise router for routing protocol exercises.", 5],
  ["VR Headset", "Multimedia", "Standalone headset for HCI projects.", 2],
  ["DSLR Camera", "Multimedia", "24 MP camera with an 18-55 mm lens.", 3],
];

const resources = equipment.map(([name, category, description, totalUnits], i) => ({
  id: String(i + 1),
  name,
  category,
  description,
  location: `${category} Lab`,
  totalUnits,
  availableUnits: totalUnits,
}));
const bookings = [];

class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const sign = (payload) => createHmac("sha256", SECRET).update(payload).digest("base64url");

function createToken(user) {
  const claims = { sub: user.id, role: user.role, exp: Date.now() + TOKEN_TTL_MS };
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function requireRole(req, role) {
  const [payload, signature] = (req.headers.authorization ?? "").replace(/^Bearer /, "").split(".");
  const expected = Buffer.from(sign(payload ?? ""));
  const actual = Buffer.from(signature ?? "");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw new ApiError(401, "UNAUTHENTICATED", "Please log in first.");
  }
  const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
  if (claims.exp < Date.now()) throw new ApiError(401, "TOKEN_EXPIRED", "Your login has expired.");
  if (claims.role !== role) throw new ApiError(403, "FORBIDDEN", `Only ${role} users can do this.`);
  return claims;
}

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) throw new ApiError(413, "TOO_LARGE", "Request body is too large.");
  }
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === "object") return body;
  } catch {}
  throw new ApiError(400, "BAD_JSON", "Request body must be a JSON object.");
}

const positiveInt = (value, fallback) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

async function route(req, url) {
  const key = `${req.method} ${url.pathname}`;

  if (key === "POST /api/v1/auth/login") {
    const { username, password } = await readBody(req);
    const user = users.find((u) => u.username === username && u.password === password);
    if (!user) throw new ApiError(401, "BAD_CREDENTIALS", "Wrong username or password.");
    return [200, { accessToken: createToken(user), user: { id: user.id, username: user.username, role: user.role } }];
  }

  if (key === "GET /api/v1/resources") {
    const page = positiveInt(url.searchParams.get("page"), 1);
    const limit = Math.min(positiveInt(url.searchParams.get("limit"), 6), 100);
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const matches = resources.filter((r) => `${r.name} ${r.category}`.toLowerCase().includes(q));
    const total = matches.length;
    const data = matches.slice((page - 1) * limit, page * limit);
    return [200, { data, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } }];
  }

  const resourceMatch = url.pathname.match(/^\/api\/v1\/resources\/([^/]+)$/);
  if (req.method === "GET" && resourceMatch) {
    const resource = resources.find((r) => r.id === resourceMatch[1]);
    if (!resource) throw new ApiError(404, "NOT_FOUND", "Equipment not found.");
    return [200, { data: resource }];
  }

  if (key === "POST /api/v1/bookings") {
    const claims = requireRole(req, "student");
    const { resourceId, quantity, dueDate } = await readBody(req);
    const today = new Date().toISOString().slice(0, 10);
    const resource = resources.find((r) => r.id === resourceId);
    if (!resource) throw new ApiError(422, "INVALID", "Choose a valid piece of equipment.");
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ApiError(422, "INVALID", "Quantity must be a whole number of at least 1.");
    }
    if (!isValidDate(dueDate) || dueDate < today) {
      throw new ApiError(422, "INVALID", "Return date must be today or later.");
    }
    if (quantity > resource.availableUnits) {
      throw new ApiError(
        409,
        "NOT_ENOUGH_UNITS",
        `Not enough units left: ${resource.name} has ${resource.availableUnits} available, but you asked for ${quantity}.`,
      );
    }
    resource.availableUnits -= quantity;
    const booking = {
      id: randomUUID().slice(0, 8),
      resourceId,
      resourceName: resource.name,
      userId: claims.sub,
      quantity,
      dueDate,
      status: STATUSES[0],
      createdAt: new Date().toISOString(),
    };
    bookings.unshift(booking);
    return [201, { data: booking }];
  }

  if (key === "GET /api/v1/bookings/mine") {
    const claims = requireRole(req, "student");
    return [200, { data: bookings.filter((b) => b.userId === claims.sub) }];
  }

  const statusMatch = url.pathname.match(/^\/api\/v1\/bookings\/([^/]+)\/status$/);
  if (req.method === "PATCH" && statusMatch) {
    requireRole(req, "staff");
    const { status } = await readBody(req);
    const booking = bookings.find((b) => b.id === statusMatch[1]);
    if (!booking) throw new ApiError(404, "NOT_FOUND", "Loan not found.");
    if (!STATUSES.includes(status)) {
      throw new ApiError(422, "INVALID", `Status must be one of: ${STATUSES.join(", ")}.`);
    }
    if (STATUSES.indexOf(status) !== STATUSES.indexOf(booking.status) + 1) {
      throw new ApiError(409, "BAD_TRANSITION", `A loan cannot go from ${booking.status} to ${status}.`);
    }
    booking.status = status;
    if (status === "returned") {
      resources.find((r) => r.id === booking.resourceId).availableUnits += booking.quantity;
    }
    return [200, { data: booking }];
  }

  throw new ApiError(404, "NOT_FOUND", "No such endpoint.");
}

export default async function handler(req, res) {
  let status;
  let body;
  try {
    [status, body] = await route(req, new URL(req.url, "http://localhost"));
  } catch (error) {
    const known = error instanceof ApiError;
    if (!known) console.error(error);
    status = known ? error.status : 500;
    body = { error: { code: known ? error.code : "INTERNAL", message: known ? error.message : "Something went wrong." } };
  }
  const correlationId = req.headers["x-correlation-id"];
  console.log(JSON.stringify({ time: new Date().toISOString(), method: req.method, url: req.url, status, correlationId }));
  res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
}
