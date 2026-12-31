export type Role = "student" | "staff";

export type Resource = {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  totalUnits: number;
  availableUnits: number;
};

export type Loan = {
  id: string;
  resourceId: string;
  resourceName: string;
  quantity: number;
  dueDate: string;
  status: "reserved" | "issued" | "returned";
  createdAt: string;
};

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };
export type ResourcePage = { data: Resource[]; meta: PageMeta };
