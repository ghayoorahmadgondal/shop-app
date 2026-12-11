async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: "PATCH", body: JSON.stringify(body) }),
  del: (path) => request(path, { method: "DELETE" }),
};
// Accepts [..], { data: [..] }, { products: [..] }, { orders: [..] } etc.
export function asList(data) {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const found = Object.values(data).find(Array.isArray);
    if (found) return found;
  }
  return [];
}