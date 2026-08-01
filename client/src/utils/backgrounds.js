/**
 * backgrounds.js — Brighter, more vibrant healthcare backgrounds
 * Lighter overlays + higher brightness + carefully chosen vivid images
 */

const UNS = (id, w = 1920, q = 80) =>
  `https://images.unsplash.com/${id}?w=${w}&q=${q}&fit=crop&auto=format`;

/* ── ADMIN backgrounds ─────────────────────────────────────────── */
export const ADMIN_BG = {
  "/admin/login": {
    img: UNS("photo-1576091160399-112ba8d25d1d"),
    overlay: "rgba(2,8,23,0.65)",
    accent: "#06b6d4",
    label: "AI Healthcare Interface",
  },
  "/admin/dashboard": {
    img: UNS("photo-1504439468489-c8920d796a29"),
    overlay: "rgba(2,8,23,0.62)",
    accent: "#06b6d4",
    label: "Data Analytics",
  },
  "/admin/doctors": {
    img: UNS("photo-1559757148-5c350d0d3c56"),
    overlay: "rgba(2,8,23,0.62)",
    accent: "#8b5cf6",
    label: "Medical Team",
  },
  "/admin/hospitals": {
    img: UNS("photo-1587351021759-3e566b6af7cc"),
    overlay: "rgba(2,8,23,0.62)",
    accent: "#22c55e",
    label: "Hospital Facilities",
  },
  "/admin/services": {
    img: UNS("photo-1576671081837-49000212a370"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#f97316",
    label: "Medical Services",
  },
  "/admin/appointments": {
    img: UNS("photo-1612349317150-e413f6a5b16d"),
    overlay: "rgba(2,8,23,0.62)",
    accent: "#f97316",
    label: "Patient Consultation",
  },
  "/admin/users": {
    img: UNS("photo-1573497161161-c3e73707e25c"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#06b6d4",
    label: "User Management",
  },
  "/admin/blogs": {
    img: UNS("photo-1519389950473-47ba0277781c"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#3b82f6",
    label: "Blog & Content",
  },
  "/admin/faqs": {
    img: UNS("photo-1576669801775-ff43c5ab079d"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#06b6d4",
    label: "Frequently Asked Questions",
  },
  "/admin/testimonials": {
    img: UNS("photo-1582750433449-648ed127bb54"),
    overlay: "rgba(2,8,23,0.62)",
    accent: "#f59e0b",
    label: "Patient Reviews",
  },
  "/admin/contacts": {
    img: UNS("photo-1551190822-a9333d879b1f"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#ef4444",
    label: "Contact Messages",
  },
  "/admin/media": {
    img: UNS("photo-1504474298820-3c23a64dd9d7"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#8b5cf6",
    label: "Media Library",
  },
  "/admin/ai": {
    img: UNS("photo-1677442135703-1787eea5ce01"),
    overlay: "rgba(2,8,23,0.60)",
    accent: "#06b6d4",
    label: "AI Management",
  },
  "/admin/notifications": {
    img: UNS("photo-1460925895917-afdab827c52f"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#f97316",
    label: "Notifications",
  },
  "/admin/activity": {
    img: UNS("photo-1551288049-bebda4e38f71"),
    overlay: "rgba(2,8,23,0.62)",
    accent: "#22c55e",
    label: "Activity Log",
  },
  "/admin/settings": {
    img: UNS("photo-1518770660439-4636190af475"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#a78bfa",
    label: "Platform Settings",
  },
  "/admin/analytics": {
    img: UNS("photo-1551288049-bebda4e38f71"),
    overlay: "rgba(2,8,23,0.60)",
    accent: "#06b6d4",
    label: "Analytics & Insights",
  },
  "/admin/profile": {
    img: UNS("photo-1573497491208-6b1acb260507"),
    overlay: "rgba(2,8,23,0.62)",
    accent: "#8b5cf6",
    label: "Admin Profile",
  },
  default_admin: {
    img: UNS("photo-1576091160399-112ba8d25d1d"),
    overlay: "rgba(2,8,23,0.63)",
    accent: "#06b6d4",
    label: "MediAssist AI Admin",
  },
};

/* ── USER-FACING backgrounds ───────────────────────────────────── */
export const USER_BG = {
  "/": {
    img: UNS("photo-1576669801775-ff43c5ab079d"),
    overlay: "rgba(2,8,23,0.38)",
    accent: "#06b6d4",
    label: "Healthcare Hero",
  },
  "/login": {
    img: UNS("photo-1631217868264-e5b90bb7e133"),
    overlay: "rgba(2,8,23,0.48)",
    accent: "#06b6d4",
    label: "Secure Access",
  },
  "/register": {
    // EXCLUSIVE to Register page — photo-1581091226825 not used anywhere else in the project.
    // Futuristic AI healthcare data visualization — woman with holographic blue interface.
    img: UNS("photo-1581091226825-a6a2a5aee158"),
    overlay: "rgba(2,8,23,0.40)",
    accent: "#8b5cf6",
    label: "Join MediAssist — AI Healthcare",
  },
  "/dashboard": {
    img: UNS("photo-1488521787991-ed7bbaae773c"),
    overlay: "rgba(2,8,23,0.42)",
    accent: "#06b6d4",
    label: "Health Dashboard",
  },
  "/symptom-checker": {
    img: UNS("photo-1579684385127-1ef15d508118"),
    overlay: "rgba(2,8,23,0.42)",
    accent: "#22c55e",
    label: "AI Symptom Analysis",
  },
  "/medicine": {
    img: UNS("photo-1584308666744-24d5c474f2ae"),
    overlay: "rgba(2,8,23,0.40)",
    accent: "#f59e0b",
    label: "Medicine Management",
  },
  "/reports": {
    img: UNS("photo-1516549655169-df83a0774514"),
    overlay: "rgba(2,8,23,0.42)",
    accent: "#3b82f6",
    label: "Health Reports",
  },
  "/hospitals": {
    img: UNS("photo-1519494026892-80bbd2d6fd0d"),
    overlay: "rgba(2,8,23,0.38)",
    accent: "#22c55e",
    label: "Find Hospitals",
  },
  "/appointments": {
    img: UNS("photo-1551190822-a9333d879b1f"),
    overlay: "rgba(2,8,23,0.40)",
    accent: "#f97316",
    label: "Book Appointment",
  },
  "/profile": {
    img: UNS("photo-1573497491208-6b1acb260507"),
    overlay: "rgba(2,8,23,0.42)",
    accent: "#8b5cf6",
    label: "My Profile",
  },
  "/settings": {
    img: UNS("photo-1484417894907-623942c8ee29"),
    overlay: "rgba(2,8,23,0.44)",
    accent: "#a78bfa",
    label: "Account Settings",
  },
  "/emergency": {
    img: UNS("photo-1582750433449-648ed127bb54"),
    overlay: "rgba(2,8,23,0.42)",
    accent: "#ef4444",
    label: "Emergency Services",
  },
  default_user: {
    img: UNS("photo-1576091160399-112ba8d25d1d"),
    overlay: "rgba(2,8,23,0.40)",
    accent: "#06b6d4",
    label: "MediAssist AI",
  },
};

/** Resolve the right background for a given pathname and scope */
export function resolveBackground(pathname, scope = "admin") {
  const map = scope === "admin" ? ADMIN_BG : USER_BG;
  const fallbackKey = scope === "admin" ? "default_admin" : "default_user";

  if (map[pathname]) return map[pathname];

  // Longest-prefix match (e.g. /admin/doctors/123 → /admin/doctors)
  const match = Object.keys(map)
    .filter(k => k !== fallbackKey && pathname.startsWith(k))
    .sort((a, b) => b.length - a.length)[0];

  return match ? map[match] : map[fallbackKey];
}
