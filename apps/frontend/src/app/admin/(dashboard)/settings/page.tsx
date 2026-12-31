'use client';
import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, FloppyDisk } from "@phosphor-icons/react";
import { Button, ErrorBanner, Field, PageHeader, Panel, fieldCls } from "../../../../components/admin/ui";

export default function AdminSettings() {
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [formData, setFormData] = useState({ name: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/auth/me`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
    })
      .then(res => res.json())
      .then(data => {
        setUser(data);
        setFormData({ name: data.name, password: '' });
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setError(null);
    try {
      const res = await fetch(`/api/users/me`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        body: JSON.stringify({
          name: formData.name,
          ...(formData.password ? { password: formData.password } : {})
        })
      });
      if (res.ok) {
        setSuccessMsg('Profile updated.');
        setFormData(prev => ({ ...prev, password: '' })); // clear password field
      } else {
        setError('Failed to update profile.');
      }
    } catch (e) {
      console.error(e);
      setError('Network error. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-10 flex flex-col gap-8">
      <PageHeader title="Account settings" description="Update your personal information and password." />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.05 }}
        className="max-w-[640px]"
      >
        <Panel>
          {!user ? (
            <div className="p-6 flex flex-col gap-4">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-10 rounded-xl bg-surface2 animate-pulse" />)}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 md:p-8 flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <span className="h-14 w-14 grid place-items-center rounded-full bg-accent text-onAccent text-xl font-semibold">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="text-fg font-medium">{user.name}</p>
                  <p className="text-fgMuted text-sm capitalize">{user.role.toLowerCase()}</p>
                </div>
              </div>

              <AnimatePresence>
                {successMsg && (
                  <motion.p
                    role="status"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success"
                  >
                    <CheckCircle size={18} weight="fill" /> {successMsg}
                  </motion.p>
                )}
              </AnimatePresence>
              <ErrorBanner message={error} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Email address" htmlFor="email" help="Email address cannot be changed.">
                  <input id="email" disabled type="email" value={user.email} className={fieldCls} />
                </Field>
                <Field label="Role" htmlFor="role">
                  <input id="role" disabled type="text" value={user.role} className={`${fieldCls} font-mono`} />
                </Field>
              </div>

              <div className="h-px bg-line/[0.08]" />

              <Field label="Display name" htmlFor="name">
                <input id="name" required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className={fieldCls} />
              </Field>
              <Field label="New password" htmlFor="password" help="Leave blank to keep your current password.">
                <input id="password" type="password" autoComplete="new-password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className={fieldCls} />
              </Field>

              <div className="flex justify-end">
                <Button type="submit" disabled={loading} icon={FloppyDisk}>
                  {loading ? 'Saving...' : 'Save changes'}
                </Button>
              </div>
            </form>
          )}
        </Panel>
      </motion.div>
    </main>
  );
}
