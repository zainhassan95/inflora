"use client";
import { useState } from "react";

/** Shows the fields for the chosen account type. */
export default function AccountTypeFields({ t, niches, initialRole = "blogger" }: { t: Record<string, string>; niches: { key: string; label: string }[]; initialRole?: string }) {
  const [role, setRole] = useState(initialRole);
  return (
    <>
      <div className="flex gap-2">
        {[["blogger", t.influencer], ["business", t.business]].map(([v, l]) => (
          <label key={v} className="flex cursor-pointer items-center gap-2 rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-stone">
            <input type="radio" name="role" value={v} checked={role === v} onChange={() => setRole(v)} className="accent-[#1a2320]" data-role={v} />{l}
          </label>
        ))}
      </div>
      {role === "business" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">{t.company} *</label><input name="company_name" className="input" /></div>
          <div><label className="label">Instagram</label><input name="instagram" dir="ltr" className="input" placeholder="@brand" /></div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {["instagram", "tiktok", "snapchat"].map((k) => (
              <div key={k}><label className="label capitalize">{k}</label><input name={k} dir="ltr" className="input" placeholder="@" /></div>
            ))}
            <div><label className="label">{t.area}</label><input name="area" className="input" /></div>
            <div><label className="label">{t.age}</label><input name="age" type="number" min={13} max={99} dir="ltr" className="input" /></div>
            <div><label className="label">{t.gender}</label>
              <select name="gender" className="input"><option value="" /><option value="female">{t.female}</option><option value="male">{t.male}</option></select></div>
          </div>
          <div>
            <div className="label">{t.interests}</div>
            <div className="flex flex-wrap gap-2">
              {niches.map((n) => (
                <label key={n.key} className="chip cursor-pointer gap-1.5 bg-white py-1 text-sm has-[:checked]:border-ink has-[:checked]:bg-stone">
                  <input type="checkbox" name="niches" value={n.key} className="accent-[#1a2320]" />{n.label}
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
