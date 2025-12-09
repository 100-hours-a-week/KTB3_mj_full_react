// src/utils/formatters.js
export const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatCount = (n) => {
  const v = Number(n || 0);
  if (v >= 100000) return "100k+";
  if (v >= 10000) return `${Math.floor(v / 1000)}k`;
  if (v >= 1000) return `${Math.floor(v / 1000)}k`;
  return String(v);
};

export const escapeHtml = (s) => {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
};

export const escapeAttr = (s) => {
  return String(s ?? "").replace(/"/g, "&quot;");
};