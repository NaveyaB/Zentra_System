import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, inr, fmtDate } from "../api.js";
import { Card, Spinner, Badge } from "../components/ui.jsx";
import { humanize, statusColors } from "../constants.js";

const kpis = [
  { key: "totalLeads", label: "Total Leads", icon: "🎯", color: "text-blue-600 bg-blue-50" },
  { key: "newLeads", label: "New Leads", icon: "✨", color: "text-cyan-600 bg-cyan-50" },
  { key: "activeClients", label: "Active Clients", icon: "🤝", color: "text-violet-600 bg-violet-50" },
  { key: "followupsDue", label: "Follow-ups Due", icon: "⏰", color: "text-amber-600 bg-amber-50" },
  { key: "activeProjects", label: "Active Projects", icon: "📁", color: "text-indigo-600 bg-indigo-50" },
  { key: "revenue", label: "Revenue", icon: "💰", color: "text-green-600 bg-green-50", money: true },
  { key: "pendingPayments", label: "Pending Payments", icon: "🧾", color: "text-red-600 bg-red-50", money: true },
  { key: "overdueFollowups", label: "Overdue Follow-ups", icon: "🔔", color: "text-orange-600 bg-orange-50" },
];

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/dashboard").then(setData).catch(() => {});
  }, []);

  if (!data) return <Spinner />;

  const activityIcons = {
    CALL: "📞",
    WHATSAPP: "💬",
    INSTAGRAM: "📸",
    LINKEDIN: "💼",
    EMAIL: "✉️",
    MEETING: "🤝",
    NOTE: "📝",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your agency at a glance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <Card key={k.key} className="p-4">
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center text-xl ${k.color}`}>
                {k.icon}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 truncate">{k.label}</p>
                <p className="text-xl font-bold text-slate-900 truncate">
                  {k.money ? inr(data.stats[k.key]) : data.stats[k.key]}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Follow-ups due</h2>
            <Link to="/followups" className="text-sm text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          {data.todayFollowups.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No follow-ups due 🎉</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.todayFollowups.map((f) => (
                <li key={f.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/leads/${f.lead.id}`} className="font-medium text-slate-800 hover:text-indigo-600 truncate block">
                      {f.lead.name}
                    </Link>
                    <p className="text-xs text-slate-500 truncate">
                      {f.lead.company || "—"} · {f.note || "No note"}
                    </p>
                  </div>
                  <Badge className={statusColors[f.lead.status]}>{humanize(f.lead.status)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Recent activities</h2>
          {data.recentActivities.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No activity yet</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.recentActivities.map((a) => (
                <li key={a.id} className="py-3 flex items-start gap-3">
                  <span className="text-lg">{activityIcons[a.type] || "📌"}</span>
                  <div className="min-w-0">
                    <Link to={`/leads/${a.leadId}`} className="font-medium text-slate-800 hover:text-indigo-600">
                      {a.lead.name}
                    </Link>
                    <p className="text-sm text-slate-500 truncate">{humanize(a.type)} — {a.note || "No note"}</p>
                    <p className="text-xs text-slate-400">{fmtDate(a.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
