// Who can do what in the admin. Shared by the server checks and the sidebar.
export const PERMS = ["orders", "create_orders", "refunds", "catalog", "customers", "enquiries", "reports", "settings", "staff"] as const;
export type Perm = (typeof PERMS)[number];

export const ROLES = {
  owner: { label: "Owner", blurb: "Everything, including settings and staff", perms: PERMS },
  manager: { label: "Manager", blurb: "Everything except settings and staff", perms: ["orders", "create_orders", "refunds", "catalog", "customers", "enquiries", "reports"] },
  sales: { label: "Sales", blurb: "Orders, quotes, enquiries, customers and coupons", perms: ["orders", "create_orders", "customers", "enquiries"] },
  production: { label: "Production", blurb: "Orders, artwork checks, printing and dispatch", perms: ["orders"] },
  accounts: { label: "Accounts", blurb: "Orders, invoices, refunds and reports", perms: ["orders", "refunds", "reports"] },
} as const satisfies Record<string, { label: string; blurb: string; perms: readonly Perm[] }>;
export type Role = keyof typeof ROLES;

export const isRole = (r: unknown): r is Role => typeof r === "string" && Object.hasOwn(ROLES, r);
export const roleCan = (role: Role, perm: Perm) => (ROLES[role].perms as readonly Perm[]).includes(perm);
