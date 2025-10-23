export function slugifyNama(n) {
  return (n || "")
    .toString()
    .normalize("NFKD") // buang aksen
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function deslugifyNama(slug) {
  // cukup ganti '-' jadi spasi; nanti kita cari exact match case-insensitive
  return decodeURIComponent((slug || "").toString().replace(/-/g, " ").trim());
}
