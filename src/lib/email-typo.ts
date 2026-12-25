/** Spots common typos in email addresses (gmail.con, hotmial.com...) so people don't sign up with an address that can't get our emails. */
const KNOWN = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com", "live.com", "me.com", "msn.com"];
const BIG = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com"];
const BAD_TLD = /\.(con|cmo|comm|coom|cpm|xom|vom|om|cm|co)$/i;

function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** The corrected address, or null when the address looks fine. */
export function suggestEmail(email: string): string | null {
  const m = email.trim().toLowerCase().match(/^([^@\s]+)@([^@\s]+)$/);
  if (!m) return null;
  const [, user, domain] = m;
  if (KNOWN.includes(domain)) return null;
  let best: string | null = null, bestD = 3;
  for (const k of KNOWN) {
    const dd = distance(domain, k);
    if (dd < bestD) { bestD = dd; best = k; }
  }
  if (best && bestD <= 2) return `${user}@${best}`;
  if (BAD_TLD.test(domain) && domain.includes(".")) return `${user}@${domain.replace(BAD_TLD, ".com")}`;
  return null;
}

/** True when the address surely can't receive email (e.g. ends in .con), so sign-up should stop. */
export function surelyWrong(email: string) {
  const e = email.trim().toLowerCase();
  if (/\.(con|cmo|comm|coom|cpm|xom|vom)$/.test(e)) return true;
  // A near miss of a big provider (cioud.com, gmial.com, hotmal.com...) is a typo, not a real mailbox
  const domain = e.split("@")[1] ?? "";
  const fix = suggestEmail(e)?.split("@")[1];
  return !!fix && BIG.includes(fix) && fix !== domain;
}
