/** Tables shown in Admin → Database (owner only). Read with the server key, so every row is visible. */
export const DB_TABLES = [
  { name: "profiles", ar: "الحسابات", en: "Accounts", order: "created_at" },
  { name: "blogger_profiles", ar: "ملفات البلوقرز", en: "Influencer profiles", order: "created_at" },
  { name: "blogger_socials", ar: "حسابات السوشيال للبلوقرز", en: "Influencer social accounts", order: "user_id" },
  { name: "brands", ar: "البراندات", en: "Brands", order: "created_at" },
  { name: "campaigns", ar: "الحملات", en: "Campaigns", order: "created_at" },
  { name: "campaign_invites", ar: "الدعوات", en: "Invitations", order: "created_at" },
  { name: "campaign_files", ar: "ملفات الحملات", en: "Campaign files", order: "created_at" },
  { name: "notifications", ar: "الإشعارات", en: "Notifications", order: "created_at" },
  { name: "admin_log", ar: "سجل النشاط", en: "Activity log", order: "created_at" },
  { name: "site_settings", ar: "إعدادات الموقع", en: "Site settings", order: "key" },
] as const;
export type DbTable = (typeof DB_TABLES)[number]["name"];
export const findTable = (n?: string | null) => DB_TABLES.find((t) => t.name === n);

export function cell(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
