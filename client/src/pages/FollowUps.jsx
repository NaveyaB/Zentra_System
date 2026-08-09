import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmtDate } from "../api.js";
import { Card, Button, Badge, Spinner, EmptyState } from "../components/ui.jsx";
import { humanize, statusColors } from "../constants.js";

const tabs = [
  { key: "today", label: "Today" },
  { key: "overdue", label: "Overdue" },
  { key: "upcoming", label: "Upcoming" },
];

export default function FollowUps() {
  const [tab, setTab] = useState("today");
  const [followups, setFollowups] = useState(null);

  useEffect(() => {
    setFollowups(null);
    api.get(`/followups?filter=${tab}`).then((r) => setFollowups(r.followups)).catch(() => setFollowups([]));
  }, [tab]);

  const complete = async (f) => {
    await api.patch(`/followups/${f.id}/complete`, {});
    setFollowups((prev) => prev.filter((x) => x.id !== f.id));
  };

  const remove = async (f) => {
    if (!window.confirm("Delete this follow-up?")) return;
    await api.del(`/followups/${f.id}`);
    setFollowups((prev) => prev.filter((x) => x.id !== f.id));
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Follow-ups</h1>
        <p className="text-sm text-slate-500 mt-0.5">Stay on top of every conversation</p>
      </div>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.key ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {followups === null ? (
        <Spinner />
      ) : followups.length === 0 ? (
        <Card>
          <EmptyState icon="⏰" title={`No ${tab} follow-ups`} subtitle="All clear for now." />
        </Card>
      ) : (
        <Card className="p-5">
          <ul className="divide-y divide-slate-100">
            {followups.map((f) => (
              <li key={f.id} className="py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link to={`/leads/${f.lead.id}`} className="font-medium text-slate-800 hover:text-indigo-600">
                      {f.lead.name}
                    </Link>
                    <Badge className={statusColors[f.lead.status]}>{humanize(f.lead.status)}</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5">
                    <span className="font-medium text-slate-700">{fmtDate(f.dueDate)}</span>
                    {f.lead.company ? ` · ${f.lead.company}` : ""}
                    {f.lead.phone ? ` · ${f.lead.phone}` : ""}
                  </p>
                  {f.note && <p className="text-sm text-slate-500 mt-0.5">📝 {f.note}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="secondary" onClick={() => complete(f)}>✓ Done</Button>
                  <Button variant="ghost" onClick={() => remove(f)}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
