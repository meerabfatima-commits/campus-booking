// Runs the API as a normal Node server, for local use and Node hosts.
import { createServer } from "node:http";
import handler from "./app.mjs";

const port = Number(process.env.PORT ?? 4000);
createServer(handler).listen(port, () => console.log(`Booking API listening on port ${port}`));
