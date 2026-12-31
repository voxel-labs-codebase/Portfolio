'use client';
import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Trash, UserPlus, UsersThree } from "@phosphor-icons/react";
import { Badge, Button, EmptyState, ErrorBanner, Field, IconButton, Modal, PageHeader, Panel, SkeletonRows, fieldCls } from "../../../../components/admin/ui";

type User = { id: string; name: string; email: string; role: string; createdAt: string };

const EMPTY = { name: '', email: '', password: '', role: 'EDITOR' };

export default function AdminUsers() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch(`/api/users`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      if (response.ok) {
        setUsers(await response.json());
      } else if (response.status === 403) {
        // Not admin
        router.push('/admin');
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const closeModal = useCallback(() => { setIsModalOpen(false); setFormError(null); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const res = await fetch(`/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        closeModal();
        setFormData(EMPTY);
        fetchUsers();
      } else {
        setFormError('Could not create user. The email may already be in use.');
      }
    } catch (e) {
      console.error(e);
      setFormError('Network error. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u: User) => {
    if (!confirm(`Permanently delete ${u.name}? This cannot be undone.`)) return;
    setError(null);
    try {
      const res = await fetch(`/api/users/${u.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      });
      if (res.ok) fetchUsers();
      else setError(`Failed to delete ${u.name}.`);
    } catch (e) {
      console.error(e);
      setError('Network error. Try again.');
    }
  };

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-10 flex flex-col gap-8">
      <PageHeader
        title="Users"
        description="Create and remove system access for your team."
        action={<Button icon={UserPlus} onClick={() => setIsModalOpen(true)}>New user</Button>}
      />

      <ErrorBanner message={error} />

      <Panel className="overflow-hidden">
        {loading ? (
          <SkeletonRows rows={3} />
        ) : users.length === 0 ? (
          <EmptyState icon={UsersThree} title="No users found" body="Add a teammate to give them access to the admin console." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="text-fgMuted border-b border-line/[0.08]">
                  <th className="px-5 py-3.5 font-medium">User</th>
                  <th className="px-5 py-3.5 font-medium">Email</th>
                  <th className="px-5 py-3.5 font-medium">Role</th>
                  <th className="px-5 py-3.5 font-medium">Added</th>
                  <th className="px-5 py-3.5 font-medium sr-only">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(i, 8) * 0.04 }}
                    className="border-b border-line/[0.06] last:border-0 hover:bg-line/[0.03] transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="h-9 w-9 grid place-items-center rounded-full bg-accent/15 text-accentFg text-sm font-semibold">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="text-fg font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-fgMuted">{u.email}</td>
                    <td className="px-5 py-4"><Badge tone={u.role === 'ADMIN' ? 'accent' : 'neutral'}>{u.role === 'ADMIN' ? 'Admin' : 'Editor'}</Badge></td>
                    <td className="px-5 py-4 text-fgMuted font-mono text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4 text-right">
                      <IconButton icon={Trash} label={`Delete ${u.name}`} tone="danger" onClick={() => handleDelete(u)} />
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal open={isModalOpen} onClose={closeModal} title="New user">
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <Field label="Full name" htmlFor="u-name">
            <input id="u-name" required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className={fieldCls} />
          </Field>
          <Field label="Email address" htmlFor="u-email">
            <input id="u-email" required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className={fieldCls} />
          </Field>
          <Field label="Password" htmlFor="u-password">
            <input id="u-password" required type="password" autoComplete="new-password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className={fieldCls} />
          </Field>
          <Field label="Role" htmlFor="u-role">
            <select id="u-role" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} className={fieldCls}>
              <option value="EDITOR" className="bg-surface">Editor (manage projects)</option>
              <option value="ADMIN" className="bg-surface">Admin (full access)</option>
            </select>
          </Field>
          <ErrorBanner message={formError} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={closeModal}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Create user'}</Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
