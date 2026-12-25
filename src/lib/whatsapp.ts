/** A wa.me link for a phone number; 8-digit numbers are treated as Kuwaiti (+965). Null when the number can't be used. */
export function waLink(phone: string | null | undefined): string | null {
  let d = (phone ?? "").replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 8) d = "965" + d;
  return d.length >= 10 && d.length <= 15 ? `https://wa.me/${d}` : null;
}
