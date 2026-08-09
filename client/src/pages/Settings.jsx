import React, { useState } from "react";
import { api, getUser } from "../api.js";
import { Card, Button, Input, Spinner } from "../components/ui.jsx";

export default function Settings() {
  const user = getUser();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (newPassword !== confirm) {
      setError("New passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await api.put("/auth/password", { currentPassword, newPassword });
      setMessage("Password updated");
      setCurrentPassword("");
      setNewPassword("");
      setConfirm("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your account</p>
      </div>

      <Card className="p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Profile</h2>
        <div className="space-y-1 text-sm text-slate-600">
          <p><span className="text-slate-400">Name:</span> {user?.name}</p>
          <p><span className="text-slate-400">Email:</span> {user?.email}</p>
          <p><span className="text-slate-400">Role:</span> {user?.role}</p>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Change password</h2>
        <form onSubmit={submit} className="space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">{error}</div>}
          {message && <div className="bg-green-50 text-green-700 text-sm px-3 py-2 rounded-lg">{message}</div>}
          <Input label="Current password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          <Input label="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required />
          <Input label="Confirm new password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={6} required />
          <Button type="submit" disabled={loading}>{loading ? "Updating…" : "Update password"}</Button>
        </form>
      </Card>
    </div>
  );
}
