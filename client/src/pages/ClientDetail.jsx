import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api, fmtDate, inr } from "../api.js";
import { Card, Button, Modal, Input, Select, Textarea, Badge, Spinner } from "../components/ui.jsx";
import { PROJECT_STATUSES, humanize, projectStatusColors } from "../constants.js";

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [projectModal, setProjectModal] = useState(false);
  const [form, setForm] = useState({ name: "", scope: "", amount: "", deadline: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    api.get(`/clients/${id}`).then((r) => setClient(r.client)).catch(() => navigate("/clients"));
  };

  useEffect(load, [id]);

  if (!client) return <Spinner />;

  const saveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/projects", { ...form, clientId: id, amount: form.amount ? Number(form.amount) : 0 });
      setProjectModal(false);
      setForm({ name: "", scope: "", amount: "", deadline: "", notes: "" });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const allPayments = client.projects.flatMap((p) =>
    p.payments.map((pay) => ({ ...pay, projectName: p.name, projectId: p.id }))
  ).sort((a, b) => new Date(b.date) - new Date(a.date));

  const removeClient = async () => {
    if (!window.confirm(`Delete client "${client.name}" and all related data?`)) return;
    await api.del(`/clients/${client.id}`);
    navigate("/clients");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">{client.name}</h1>
            {client.company && <Badge className="bg-slate-100 text-slate-600">{client.company}</Badge>}
          </div>
          <p className="text-sm text-slate-500 mt-1">Client since {fmtDate(client.createdAt)}</p>
          {client.lead && (
            <p className="text-sm mt-2">
              <span className="text-slate-400">From lead</span>{" "}
              <Link to={`/leads/${client.lead.id}`} className="text-indigo-600 hover:underline">{client.lead.name}</Link>
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setProjectModal(true)}>+ New project</Button>
          <Button variant="danger" onClick={removeClient}>Delete</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Contact</h2>
            <div className="space-y-1 text-sm text-slate-600">
              <p>✉️ {client.email || "—"}</p>
              <p>📞 {client.phone || "—"}</p>
              <p>🏢 {client.company || "—"}</p>
            </div>
            {client.services && (
              <div className="mt-4">
                <p className="text-xs uppercase text-slate-400 font-medium mb-1">Services</p>
                <p className="text-sm text-slate-700">{client.services}</p>
              </div>
            )}
            {client.notes && (
              <div className="mt-4">
                <p className="text-xs uppercase text-slate-400 font-medium mb-1">Notes</p>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{client.notes}</p>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Payment history</h2>
            {allPayments.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">No payments recorded</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {allPayments.map((pay) => (
                  <li key={pay.id} className="py-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-slate-800">{inr(pay.amount)}</span>
                      <span className="text-xs text-slate-400">{fmtDate(pay.date)}</span>
                    </div>
                    <p className="text-xs text-slate-500">on {pay.projectName}{pay.method ? ` · ${humanize(pay.method)}` : ""}</p>
                    {pay.note && <p className="text-xs text-slate-400">{pay.note}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <h2 className="font-semibold text-slate-900">Projects</h2>
          {client.projects.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500">
              No projects yet — create the first one.
            </Card>
          ) : (
            <div className="space-y-4">
              {client.projects.map((p) => {
                const paid = p.payments.reduce((s, x) => s + x.amount, 0);
                const pending = p.amount - paid;
                const pct = p.amount > 0 ? Math.round((paid / p.amount) * 100) : 0;
                return (
                  <Card key={p.id} className="p-5">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="text-sm text-slate-500">
                          {fmtDate(p.deadline)} deadline{p.scope ? ` · ${p.scope}` : ""}
                        </p>
                      </div>
                      <Badge className={projectStatusColors[p.status]}>{humanize(p.status)}</Badge>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-400">Amount</p>
                        <p className="font-semibold text-slate-800">{inr(p.amount)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Paid</p>
                        <p className="font-semibold text-green-600">{inr(paid)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Pending</p>
                        <p className="font-semibold text-red-600">{inr(pending)}</p>
                      </div>
                    </div>
                    <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Modal open={projectModal} onClose={() => setProjectModal(false)} title="New project" wide>
        <form onSubmit={saveProject} className="space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <Input label="Project name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <Textarea label="Scope" rows={2} placeholder="What are you delivering?" value={form.scope} onChange={(e) => setForm((f) => ({ ...f, scope: e.target.value }))} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Amount (₹)" type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
            <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} />
          </div>
          <Textarea label="Notes" rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setProjectModal(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Create project"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
