import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api, fmtDate } from "../api.js";
import { Card, Button, Badge, Input, Select, Textarea, Spinner } from "../components/ui.jsx";
import { LEAD_STATUSES, ACTIVITY_TYPES, humanize, statusColors, sourceIcons } from "../constants.js";

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);

  const [activityType, setActivityType] = useState("WHATSAPP");
  const [activityNote, setActivityNote] = useState("");
  const [followDate, setFollowDate] = useState("");
  const [followNote, setFollowNote] = useState("");
  const [convertServices, setConvertServices] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    api.get(`/leads/${id}`).then((r) => setLead(r.lead)).catch(() => navigate("/leads"));
  };

  useEffect(load, [id]);

  if (!lead) return <Spinner />;

  const addActivity = async (e) => {
    e.preventDefault();
    await api.post(`/leads/${id}/activities`, { type: activityType, note: activityNote });
    setActivityNote("");
    load();
  };

  const addFollowup = async (e) => {
    e.preventDefault();
    if (!followDate) return;
    await api.post(`/leads/${id}/followups`, { dueDate: followDate, note: followNote });
    setFollowDate("");
    setFollowNote("");
    load();
  };

  const completeFollowup = async (fu) => {
    await api.patch(`/followups/${fu.id}/complete`, {});
    load();
  };

  const removeFollowup = async (fu) => {
    if (!window.confirm("Delete this follow-up?")) return;
    await api.del(`/followups/${fu.id}`);
    load();
  };

  const removeActivity = async (a) => {
    if (!window.confirm("Delete this activity?")) return;
    await api.del(`/leads/activities/${a.id}`);
    load();
  };

  const changeStatus = async (status) => {
    await api.patch(`/leads/${id}/status`, { status });
    load();
  };

  const convert = async () => {
    setError("");
    try {
      const { client } = await api.post(`/leads/${id}/convert`, { services: convertServices || null });
      navigate(`/clients/${client.id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  const removeLead = async () => {
    if (!window.confirm("Delete this lead permanently?")) return;
    await api.del(`/leads/${id}`);
    navigate("/leads");
  };

  const activityIcon = { CALL: "📞", WHATSAPP: "💬", INSTAGRAM: "📸", LINKEDIN: "💼", EMAIL: "✉️", MEETING: "🤝", NOTE: "📝" };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">{lead.name}</h1>
            <Badge className={statusColors[lead.status]}>{humanize(lead.status)}</Badge>
            <Badge className="bg-slate-100 text-slate-600">
              {sourceIcons[lead.source]} {humanize(lead.source)}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Added {fmtDate(lead.createdAt)}
            {lead.company ? ` · ${lead.company}` : ""}
            {lead.category ? ` · ${humanize(lead.category)}` : ""}
          </p>
          {lead.client && (
            <p className="text-sm mt-2">
              <span className="text-green-600 font-medium">Client</span>{" "}
              <Link to={`/clients/${lead.client.id}`} className="text-indigo-600 hover:underline">
                View client profile →
              </Link>
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setError("")} variant="secondary">Edit</Button>
          <Button onClick={removeLead} variant="danger">Delete</Button>
          {!lead.client && (
            <Button onClick={() => {
              const s = window.prompt("Services purchased? (optional)", "");
              if (s !== null) { setConvertServices(s || ""); convert(); }
            }}>
              🎉 Convert to client
            </Button>
          )}
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}

      <Card className="p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Pipeline</h2>
        <div className="flex flex-wrap gap-2">
          {LEAD_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => changeStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                lead.status === s
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : "bg-white border-slate-200 text-slate-600 hover:border-indigo-400"
              }`}
            >
              {humanize(s)}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Contact details</h2>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <p className="text-slate-600"><span className="text-slate-400">Email:</span> {lead.email || "—"}</p>
              <p className="text-slate-600"><span className="text-slate-400">Phone:</span> {lead.phone || "—"}</p>
              <p className="text-slate-600"><span className="text-slate-400">Company:</span> {lead.company || "—"}</p>
              <p className="text-slate-600"><span className="text-slate-400">Budget:</span> {lead.budget ? `₹${lead.budget.toLocaleString("en-IN")}` : "—"}</p>
            </div>
            {lead.notes && (
              <div className="mt-4 bg-slate-50 rounded-lg p-3 text-sm text-slate-700 whitespace-pre-wrap">{lead.notes}</div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Record outreach</h2>
            <form onSubmit={addActivity} className="flex flex-col sm:flex-row gap-3">
              <Select value={activityType} onChange={(e) => setActivityType(e.target.value)}>
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t} value={t}>{humanize(t)}</option>
                ))}
              </Select>
              <Input placeholder="What happened? e.g. Sent portfolio" value={activityNote} onChange={(e) => setActivityNote(e.target.value)} />
              <Button type="submit">Add</Button>
            </form>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Communication history</h2>
            {lead.activities.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No outreach recorded yet</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {lead.activities.map((a) => (
                  <li key={a.id} className="py-3 flex items-start gap-3">
                    <span className="text-lg">{activityIcon[a.type] || "📌"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800">{humanize(a.type)}</p>
                      <p className="text-sm text-slate-500">{a.note || "No note"}</p>
                      <p className="text-xs text-slate-400">{fmtDate(a.createdAt)}</p>
                    </div>
                    <button onClick={() => removeActivity(a)} className="text-xs text-red-500 hover:text-red-700">
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Schedule follow-up</h2>
            <form onSubmit={addFollowup} className="space-y-3">
              <Input label="Due date" type="date" value={followDate} onChange={(e) => setFollowDate(e.target.value)} required />
              <Textarea label="Note" rows={2} value={followNote} onChange={(e) => setFollowNote(e.target.value)} />
              <Button type="submit" className="w-full">Add follow-up</Button>
            </form>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Follow-ups</h2>
            {lead.followups.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">No follow-ups scheduled</p>
            ) : (
              <ul className="space-y-3">
                {lead.followups.map((f) => (
                  <li key={f.id} className={`rounded-lg border p-3 ${f.status === "COMPLETED" ? "border-green-200 bg-green-50" : "border-slate-200"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-slate-800">{fmtDate(f.dueDate)}</p>
                      <Badge className={f.status === "COMPLETED" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}>
                        {f.status === "COMPLETED" ? "Done" : "Pending"}
                      </Badge>
                    </div>
                    {f.note && <p className="text-sm text-slate-500 mt-1">{f.note}</p>}
                    <div className="flex gap-3 mt-2">
                      {f.status !== "COMPLETED" && (
                        <button onClick={() => completeFollowup(f)} className="text-xs text-green-600 font-medium hover:text-green-800">
                          ✓ Mark done
                        </button>
                      )}
                      <button onClick={() => removeFollowup(f)} className="text-xs text-red-500 hover:text-red-700">
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
