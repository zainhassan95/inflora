const P: Record<string, string> = {
  brief: "M8 4h8l3 3v13H5V4h3zM8 11h8M8 15h6",
  match: "M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v3M12 19v3M2 12h3M19 12h3",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14c2 .8 3 3 3 6",
  cart: "M3 4h2l2.4 11h10.2L20 8H7M10 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  check: "M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M8.5 12.5l2.5 2.5 4.5-5",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  profile: "M4 5h16v14H4zM9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 16c.5-2 1.7-3 3-3s2.5 1 3 3M14 9h4M14 13h3",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0",
  tap: "M9 11V5.5a1.5 1.5 0 0 1 3 0V11l4.5.8c1 .2 1.6 1.1 1.4 2.1L17 19H10l-3.5-4.5a1.4 1.4 0 0 1 2-2L9 13",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1-3-5-3.5-5-1s5 1 5 1zM12 7c1-3 5-3.5 5-1s-5 1-5 1z",
  wallet: "M4 7h14a2 2 0 0 1 2 2v9H4zM4 7l11-3v3M16 12.5h4",
  food: "M5 3v7a3 3 0 0 0 6 0V3M8 3v18M17 21V3c-2.2 0-4 2.5-4 6s1.8 5 4 5",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z",
  bag: "M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  coins: "M8 9a5 2.5 0 1 0 10 0 5 2.5 0 1 0-10 0M8 9v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V9M6 13.5C4.2 13 3 12.2 3 11.2V15c0 1.4 2.2 2.5 5 2.5",
};

export default function Icon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={P[name] ?? P.star} />
    </svg>
  );
}
