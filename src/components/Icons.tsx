// Small, consistent line icons (1.6 stroke) used across the store.
const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const IconShield = (p: { className?: string }) => (
  <svg {...base} className={p.className}><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>
);
export const IconFileCheck = (p: { className?: string }) => (
  <svg {...base} className={p.className}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 14l2 2 4-4" /></svg>
);
export const IconReceipt = (p: { className?: string }) => (
  <svg {...base} className={p.className}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6M9 16h3" /></svg>
);
export const IconTruck = (p: { className?: string }) => (
  <svg {...base} className={p.className}><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></svg>
);
export const IconSpark = (p: { className?: string }) => (
  <svg {...base} className={p.className}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>
);
export const IconChat = (p: { className?: string }) => (
  <svg {...base} className={p.className}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 10h8M8 13h5" /></svg>
);
export const IconUser = (p: { className?: string }) => (
  <svg {...base} className={p.className}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" /></svg>
);
export const IconCart = (p: { className?: string }) => (
  <svg {...base} width={18} height={18} className={p.className}><path d="M6 6h15l-1.5 9h-12z M6 6 5 3H2" /><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>
);
export const IconSearch = (p: { className?: string }) => (
  <svg {...base} width={18} height={18} className={p.className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const IconArrowRight = (p: { className?: string }) => (
  <svg {...base} width={16} height={16} className={p.className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
