// Order status names as stored in the database, and how people see them.
export const STATUS_LABEL: Record<string, string> = {
  paid: "Placed",
  accepted: "Accepted",
  rejected: "Rejected, refunded (demo)",
  shipped: "Shipped",
  delivered: "Delivered",
};

/** The moves an admin can make from each status. The database function checks the same rules. */
export const NEXT_STATUS: Record<string, { to: string; label: string }[]> = {
  paid: [{ to: "accepted", label: "Accept" }, { to: "rejected", label: "Reject" }],
  accepted: [{ to: "shipped", label: "Mark shipped" }, { to: "rejected", label: "Reject" }],
  shipped: [{ to: "delivered", label: "Mark delivered" }],
};

export function statusLabel(s: string) {
  return STATUS_LABEL[s] ?? s;
}
