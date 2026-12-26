/** Simple outline marks for the footer links. */
export default function SocialIcon({ name }: { name: string }) {
  const c = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  switch (name) {
    case "whatsapp":
      return <svg {...c}><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z" /><path d="M9 8.5c0 3.3 3.2 6.5 6.5 6.5l1-1.4-1.8-1-1 .8c-1-.4-2.2-1.6-2.6-2.6l.8-1-1-1.8z" /></svg>;
    case "social_facebook":
      return <svg {...c}><path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z" /></svg>;
    case "social_instagram":
      return <svg {...c}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" fill="currentColor" /></svg>;
    case "social_tiktok":
      return <svg {...c}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.8 2.3 4.5 5 4.8" /></svg>;
    case "social_snapchat":
      return <svg {...c}><path d="M12 3c3 0 5 2.2 5 5v2.5l2 .8c.4.2.3.8-.1.9l-2 .6c.6 1.6 1.8 2.8 3.4 3.3-.3.8-1.6 1-2.8 1.1-.2.6-.3 1.2-.7 1.3-.6.1-1.6-.4-2.8 0-1 .4-1.6 1.5-2.9 1.5s-2-1.1-3-1.5c-1.2-.4-2.1.1-2.7 0-.4-.1-.5-.7-.7-1.3-1.2-.1-2.5-.3-2.8-1.1 1.6-.5 2.8-1.7 3.4-3.3l-2-.6c-.4-.1-.5-.7-.1-.9l2-.8V8c0-2.8 2-5 5-5z" /></svg>;
    case "social_x":
      return <svg {...c}><path d="M4 4l16 16M20 4L4 20" /></svg>;
    case "social_threads":
      return <svg {...c}><path d="M16.5 11.2c-.4-2.6-2.1-3.9-4.4-3.9-2 0-3.3 1.1-3.8 2.4M16.5 11.2c-3.7-.9-7.3.2-7.3 2.6 0 1.5 1.4 2.4 3 2.3 2.6-.1 4.4-1.9 4.3-5zM16.5 11.2c2.2 1 3 2.9 2.3 4.9-1 2.9-3.6 4.4-7 4.4-4.8 0-7.8-3.3-7.8-8.5S7.1 3.5 12 3.5c3.6 0 6 1.6 7.2 4.6" /></svg>;
    case "social_youtube":
      return <svg {...c}><rect x="2.5" y="5.5" width="19" height="13" rx="3.5" /><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" /></svg>;
    case "social_linkedin":
      return <svg {...c}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10.5V16M8 7.5v.01M12 16v-3.2c0-1.4 1-2.3 2.2-2.3s2 .9 2 2.3V16M12 10.5V16" /></svg>;
    default:
      return <svg {...c}><circle cx="12" cy="12" r="8" /></svg>;
  }
}
