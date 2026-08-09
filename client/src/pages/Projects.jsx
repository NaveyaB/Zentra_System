import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmtDate, inr } from "../api.js";
import { Card, Button, Modal, Input, Select, Textarea, Badge, EmptyState, Spinner } from "../components/ui.jsx";
import { PROJECT_STATUSES, humanize, projectStatusColors } from "../constants.js";

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [clients, setClients] = useState([]);
  const [createModal, setCreateModal] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [form, setForm] = useState({ name: "", clientId: "", scope: "", amount: "", deadline: "", notes: "" });
  const [payForm, setPayForm] = useState({ amount: "", method: "", date: "", note: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    api.get("/projects").then((r) => setProjects(r.projects)).catch(() => setProjects([]));
  };

  useEffect(() => {
    load();
    api.get("/clients").then((r) => setClients(r.clients)).catch(() => {});
  }, []);

  const saveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/projects", { ...form, amount: form.amount ? Number(form.amount) : 0 });
      setCreateModal(false);
      setForm({ name: "", clientId: "", scope: "", amount: "", deadline: "", notes: "" });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const savePayment = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post(`/projects/${payModal.id}/payments`, {
        amount: Number(payForm.amount),
        method: payForm.method,
        date: payForm.date || undefined,
        note: payForm.note,
      });
      setPayModal(null);
      setPayForm({ amount: "", method: "", date: "", note: "" });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (p, status) => {
    await api.put(`/projects/${p.id}`, { status });
    load();
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete project "${p.name}" and its payments?`)) return;
    await api.del(`/projects/${p.id}`);
    load();
  };

  if (projects === null) return <Spinner />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500 mt-0.5">{projects.length} projects</p>
        </div>
        <Button onClick={() => { setForm({ name: "", clientId: clients[0]?.id || "", scope: "", amount: "", deadline: "", notes: "" }); setError(""); setCreateModal(true); }}>
          + New project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <EmptyState icon="📁" title="No projects yet" subtitle="Create a project for a client to start tracking delivery and payments." />
        </Card>
      ) : (
        <div className="space-y-4">
          {projects.map((p) => (
            <Card key={p.id} className="p-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="font-semibold text-slate-900 text-lg">{p.name}</p>
                  <Link to={`/clients/${p.client.id}`} className="text-sm text-indigo-600 hover:underline">
                    {p.client.name}{p.client.company ? ` · ${p.client.company}` : ""}
                  </Link>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Select
                    value={p.status}
                    onChange={(e) => changeStatus(p, e.target.value)}
                    className="w-auto"
                  >
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>{humanize(s)}</option>
                    ))}
                  </Select>
                  <Button variant="secondary" onClick={() => { setPayForm({ amount: "", method: "", date: "", note: "" }); setError(""); setPayModal(p); }}>
                    + Payment
                  </Button>
                  <Button variant="ghost" onClick={() => remove(p)}>Delete</Button>
                </div>
              </div>

              {p.scope && <p className="text-sm text-slate-500 mt-1">{p.scope}</p>}

              <div className="mt-3 grid grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-400">Amount</p>
                  <p className="font-semibold text-slate-800">{inr(p.amount)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Paid</p>
                  <p className="font-semibold text-green-600">{inr(p.paid)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Pending</p>
                  <p className="font-semibold text-red-600">{inr(p.pending)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Deadline</p>
                  <p className="text-slate-700">{fmtDate(p.deadline)}</p>
                </div>
              </div>

              {p.pending > 0 && p.status === "ACTIVE" && (
                <div className="mt-3">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: `${p.amount > 0 ? Math.round((p.paid / p.amount) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={createModal} onClose={() => setCreateModal(false)} title="New project" wide>
        <form onSubmit={saveProject} className="space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <Input label="Project name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <Select label="Client *" value={form.clientId} onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))} required>
            <option value="">Select client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ""}</option>
            ))}
          </Select>
          <Textarea label="Scope" rows={2} value={form.scope} onChange={(e) => setForm((f) => ({ ...f, scope: e.target.value }))} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Amount (₹)" type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
            <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} />
          </div>
          <Textarea label="Notes" rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Create project"}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!payModal} onClose={() => setPayModal(null)} title={`Record payment — ${payModal?.name || ""}`}>
        <form onSubmit={savePayment} className="space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <Input label="Amount (₹) *" type="number" value={payForm.amount} onChange={(e) => setPayForm((f) => ({ ...f, amount: e.target.value }))} required />
            <Input label="Method" placeholder="UPI, Bank, Cash…" value={payForm.method} onChange={(e) => setPayForm((f) => ({ ...f, method: e.target.value }))} />
          </div>
          <Input label="Date" type="date" value={payForm.date} onChange={(e) => setPayForm((f) => ({ ...f, date: e.target.value }))} />
          <Input label="Note" value={payForm.note} onChange={(e) => setPayForm((f) => ({ ...f, note: e.target.value }))} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setPayModal(null)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Record payment"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
