export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "REPLIED",
  "INTERESTED",
  "CALL_SCHEDULED",
  "PROPOSAL_SENT",
  "NEGOTIATION",
  "WON",
  "LOST",
];

export const LEAD_SOURCES = [
  "INSTAGRAM",
  "LINKEDIN",
  "WHATSAPP",
  "REFERRAL",
  "GOOGLE",
  "WEBSITE",
  "COLD_CALL",
  "OTHER",
];

export const ACTIVITY_TYPES = ["CALL", "WHATSAPP", "INSTAGRAM", "LINKEDIN", "EMAIL", "MEETING", "NOTE"];

export const PROJECT_STATUSES = ["ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED"];

export const statusColors = {
  NEW: "bg-blue-100 text-blue-700",
  CONTACTED: "bg-cyan-100 text-cyan-700",
  REPLIED: "bg-indigo-100 text-indigo-700",
  INTERESTED: "bg-violet-100 text-violet-700",
  CALL_SCHEDULED: "bg-purple-100 text-purple-700",
  PROPOSAL_SENT: "bg-amber-100 text-amber-700",
  NEGOTIATION: "bg-orange-100 text-orange-700",
  WON: "bg-green-100 text-green-700",
  LOST: "bg-red-100 text-red-700",
};

export const projectStatusColors = {
  ACTIVE: "bg-green-100 text-green-700",
  ON_HOLD: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-blue-100 text-blue-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export function humanize(s) {
  if (!s) return s;
  return s.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export const sourceIcons = {
  INSTAGRAM: "📸",
  LINKEDIN: "💼",
  WHATSAPP: "💬",
  REFERRAL: "🤝",
  GOOGLE: "🔍",
  WEBSITE: "🌐",
  COLD_CALL: "📞",
  OTHER: "📍",
};
