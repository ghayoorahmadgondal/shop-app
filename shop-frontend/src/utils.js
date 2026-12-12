export const rs = (n) => "Rs " + Number(n || 0).toLocaleString();
export const STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];
export const fmtDate = (d) => new Date(d).toLocaleString();