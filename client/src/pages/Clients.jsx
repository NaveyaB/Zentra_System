import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, fmtDate, inr } from "../api.js";
import { Card, Button, Modal, Input, Textarea, Badge, EmptyState, Spinner } from "../components/ui.jsx";

const emptyForm = { name: "", email: "", phone: "", company: "", services: "", notes: "" };

export default function Clients() {
  const navigate = useNavigate();
  const [clients, setClients] = useState(null);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    api.get(`/clients?${params.toString()}`).then((r) => setClients(r.clients)).catch(() => setClients([]));
  };

  useEffect(load, [search]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/clients", form);
      setModalOpen(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete client "${c.name}"? This also removes their projects and payments.`)) return;
    await api.del(`/clients/${c.id}`);
    load();
  };

  if (clients === null) return <Spinner />;

  const totalFor = (c) => c.projects.reduce((s, p) => s + (p.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
          <p className="text-sm text-slate-500 mt-0.5">{clients.length} clients</p>
        </div>
        <Button onClick={() => { setForm(emptyForm); setError(""); setModalOpen(true); }}>+ Add client</Button>
      </div>

      <Card className="p-4">
        <Input placeholder="Search clients…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </Card>

      {clients.length === 0 ? (
        <Card>
          <EmptyState icon="🤝" title="No clients yet" subtitle="Convert a won lead or add a client manually." />
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {clients.map((c) => (
            <Card key={c.id} className="p-5 flex flex-col">
              <Link to={`/clients/${c.id}`} className="font-semibold text-slate-900 hover:text-indigo-600 text-lg">
                {c.name}
              </Link>
              {c.company && <p className="text-sm text-slate-500">{c.company}</p>}
              <div className="mt-3 space-y-1 text-sm text-slate-600">
                {c.email && <p>✉️ {c.email}</p>}
                {c.phone && <p>📞 {c.phone}</p>}
                <p>📁 {c._count.projects} project{c._count.projects === 1 ? "" : "s"}</p>
                <p>💰 {inr(totalFor(c))} total</p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                <Link to={`/clients/${c.id}`} className="text-sm text-indigo-600 hover:underline">View →</Link>
                <button onClick={() => remove(c)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add client" wide>
        <form onSubmit={save} className="space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            <Input label="Company" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
          <Input label="Services purchased" placeholder="e.g. Logo, Website, SEO" value={form.services} onChange={(e) => setForm((f) => ({ ...f, services: e.target.value }))} />
          <Textarea label="Notes" rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Add client"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
