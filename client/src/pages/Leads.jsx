import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, fmtDate } from "../api.js";
import { Card, Button, Modal, Input, Select, Textarea, Badge, EmptyState, Spinner } from "../components/ui.jsx";
import { LEAD_STATUSES, LEAD_SOURCES, humanize, statusColors, sourceIcons } from "../constants.js";

const emptyForm = {
  name: "",
  company: "",
  email: "",
  phone: "",
  source: "INSTAGRAM",
  status: "NEW",
  category: "",
  budget: "",
  notes: "",
};

export default function Leads() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (source) params.set("source", source);
    api.get(`/leads?${params.toString()}`).then((r) => setLeads(r.leads)).catch(() => setLeads([]));
  };

  useEffect(load, [search, status, source]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (lead) => {
    setEditing(lead);
    setForm({
      name: lead.name || "",
      company: lead.company || "",
      email: lead.email || "",
      phone: lead.phone || "",
      source: lead.source || "OTHER",
      status: lead.status || "NEW",
      category: lead.category || "",
      budget: lead.budget || "",
      notes: lead.notes || "",
    });
    setError("");
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = { ...form, budget: form.budget ? Number(form.budget) : null };
      if (editing) {
        await api.put(`/leads/${editing.id}`, body);
      } else {
        await api.post("/leads", body);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (lead) => {
    if (!window.confirm(`Delete lead "${lead.name}"? This also removes activities and follow-ups.`)) return;
    await api.del(`/leads/${lead.id}`);
    load();
  };

  if (leads === null) return <Spinner />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-500 mt-0.5">{leads.length} leads in your pipeline</p>
        </div>
        <Button onClick={openAdd}>+ Add lead</Button>
      </div>

      <Card className="p-4">
        <div className="grid md:grid-cols-4 gap-3">
          <Input placeholder="Search name, company, email…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{humanize(s)}</option>
            ))}
          </Select>
          <Select value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="">All sources</option>
            {LEAD_SOURCES.map((s) => (
              <option key={s} value={s}>{humanize(s)}</option>
            ))}
          </Select>
          <Button variant="ghost" onClick={() => { setSearch(""); setStatus(""); setSource(""); }}>
            Clear filters
          </Button>
        </div>
      </Card>

      {leads.length === 0 ? (
        <Card>
          <EmptyState
            icon="🎯"
            title="No leads found"
            subtitle="Add your first lead or clear filters."
            action={<Button onClick={openAdd}>+ Add lead</Button>}
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 uppercase border-b border-slate-200">
                  <th className="px-4 py-3 font-medium">Lead</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Budget</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => navigate(`/leads/${lead.id}`)}>
                    <td className="px-4 py-3">
                      <Link to={`/leads/${lead.id}`} className="font-medium text-slate-800 hover:text-indigo-600">
                        {lead.name}
                      </Link>
                      {lead.company && <p className="text-xs text-slate-500">{lead.company}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-slate-600">
                        {sourceIcons[lead.source]} {humanize(lead.source)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={statusColors[lead.status]}>{humanize(lead.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {lead.phone && <p>{lead.phone}</p>}
                      {lead.email && <p className="text-xs text-slate-400 truncate max-w-[160px]">{lead.email}</p>}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{lead.budget ? `₹${lead.budget.toLocaleString("en-IN")}` : "—"}</td>
                    <td className="px-4 py-3 text-slate-500">{fmtDate(lead.createdAt)}</td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(lead)} className="text-indigo-600 hover:text-indigo-800 text-xs font-medium">
                          Edit
                        </button>
                        <button onClick={() => remove(lead)} className="text-red-600 hover:text-red-800 text-xs font-medium">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit lead" : "Add new lead"} wide>
        <form onSubmit={save} className="space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Name *" value={form.name} onChange={set("name")} required />
            <Input label="Company" value={form.company} onChange={set("company")} />
            <Input label="Email" type="email" value={form.email} onChange={set("email")} />
            <Input label="Phone" value={form.phone} onChange={set("phone")} />
            <Select label="Source" value={form.source} onChange={set("source")}>
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>{humanize(s)}</option>
              ))}
            </Select>
            <Select label="Status" value={form.status} onChange={set("status")}>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>{humanize(s)}</option>
              ))}
            </Select>
            <Input label="Category" placeholder="e.g. Design, Marketing" value={form.category} onChange={set("category")} />
            <Input label="Budget (₹)" type="number" value={form.budget} onChange={set("budget")} />
          </div>
          <Textarea label="Notes" rows={3} value={form.notes} onChange={set("notes")} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Add lead"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
