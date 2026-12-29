/** Turns whatever someone pasted (a link, "@name", "name?igsh=…") into a plain account name. Empty for "none". */
export function cleanHandle(raw: string): string {
  let h = String(raw || "").trim();
  h = h.replace(/^https?:\/\/[^/]+\/(add\/|@)?/i, "").replace(/^@/, "");
  if (/^(لا ?يوجد|لايوجد|ما ?عندي|none|no|-|\.)$/i.test(h)) return "";
  // Account names have no spaces: "Al _name" means "Al_name"
  h = h.split(/[?#&/]/)[0].replace(/\s+/g, "");
  return h.slice(0, 60);
}
