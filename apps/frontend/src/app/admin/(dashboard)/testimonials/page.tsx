'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { ChatCenteredText, Copy, LinkedinLogo, PencilSimple, Trash } from '@phosphor-icons/react';
import { Badge, Button, EmptyState, ErrorBanner, Field, IconButton, Modal, PageHeader, Panel, SkeletonRows, Toggle, fieldCls } from '../../../../components/admin/ui';

type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
  email: string;
  linkedinUrl: string | null;
  published: boolean;
  sortOrder: number;
  createdAt: string;
};

const auth = () => ({ Authorization: `Bearer ${localStorage.getItem('accessToken')}` });

export default function AdminTestimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('/testimonials/submit');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/testimonials', { headers: auth() });
      if (res.ok) setItems(await res.json());
      else setError('Could not load testimonials. Has the testimonials table been created?');
    } catch {
      setError('Network error. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setShareUrl(`${window.location.origin}/testimonials/submit`);
    load();
  }, [load]);

  const patch = async (id: string, data: Partial<Testimonial>) => {
    const res = await fetch(`/api/testimonials/${id}`, {
      method: 'PATCH',
      headers: { ...auth(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Save failed');
    return (await res.json()) as Testimonial;
  };

  const togglePublished = async (t: Testimonial) => {
    setItems((prev) => prev.map((x) => (x.id === t.id ? { ...x, published: !x.published } : x)));
    try {
      await patch(t.id, { published: !t.published });
    } catch {
      setItems((prev) => prev.map((x) => (x.id === t.id ? { ...x, published: t.published } : x)));
      setError('Could not update. Try again.');
    }
  };

  const remove = async (t: Testimonial) => {
    if (!confirm(`Delete the testimonial from ${t.name}? This cannot be undone.`)) return;
    const res = await fetch(`/api/testimonials/${t.id}`, { method: 'DELETE', headers: auth() });
    if (res.ok) setItems((prev) => prev.filter((x) => x.id !== t.id));
    else setError('Could not delete. Try again.');
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const { quote, name, role, company, linkedinUrl, sortOrder } = editing;
      const updated = await patch(editing.id, { quote, name, role, company, linkedinUrl: linkedinUrl || null, sortOrder: Number(sortOrder) || 0 });
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      setEditing(null);
    } catch {
      setError('Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const pending = items.filter((t) => !t.published).length;
  const set = (k: keyof Testimonial) => (e: { target: { value: string } }) => setEditing((d) => (d ? { ...d, [k]: e.target.value } : d));

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-10 flex flex-col gap-8">
      <PageHeader
        title="Testimonials"
        description="Share the submission link with clients and partners. New testimonials stay hidden until you publish them."
        action={<Button icon={Copy} variant="ghost" onClick={copyLink}>{copied ? 'Link copied' : 'Copy submission link'}</Button>}
      />

      <Panel className="p-5 flex flex-col sm:flex-row sm:items-center gap-3 text-sm">
        <span className="text-fgMuted">Submission link</span>
        <code className="font-mono text-fg break-all flex-1">{shareUrl}</code>
        {pending > 0 && <Badge tone="warning">{pending} awaiting review</Badge>}
      </Panel>

      <ErrorBanner message={error} />

      <Panel className="overflow-hidden">
        {loading ? (
          <SkeletonRows rows={3} />
        ) : items.length === 0 ? (
          <EmptyState icon={ChatCenteredText} title="No testimonials yet" body="Send the submission link to a client, supervisor or partner. Their testimonial will appear here for review." />
        ) : (
          <ul className="divide-y divide-line/[0.08] list-none m-0 p-0">
            {items.map((t) => (
              <li key={t.id} className="p-5 flex flex-col md:flex-row gap-5 md:items-start">
                <div className="flex-1 min-w-0 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={t.published ? 'success' : 'warning'}>{t.published ? 'Published' : 'Awaiting review'}</Badge>
                    <span className="text-fgMuted text-xs">{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                  <blockquote className="text-fg text-sm leading-relaxed m-0">“{t.quote}”</blockquote>
                  <p className="text-fgMuted text-xs flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-fg font-medium">{t.name}</span>
                    <span>{t.role}, {t.company}</span>
                    <a href={`mailto:${t.email}`} className="hover:text-fg">{t.email}</a>
                    {t.linkedinUrl && (
                      <a href={t.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-fg">
                        <LinkedinLogo size={14} /> LinkedIn
                      </a>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Toggle checked={t.published} onChange={() => togglePublished(t)} label={`Publish testimonial from ${t.name}`} />
                  <IconButton icon={PencilSimple} label={`Edit testimonial from ${t.name}`} onClick={() => setEditing(t)} />
                  <IconButton icon={Trash} tone="danger" label={`Delete testimonial from ${t.name}`} onClick={() => remove(t)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit testimonial" wide>
        {editing && (
          <form onSubmit={saveEdit} className="flex flex-col gap-5">
            <Field label="Quote" htmlFor="e-quote" help="Fix typos only. Confirm any change in meaning with the author.">
              <textarea id="e-quote" required maxLength={600} className={`${fieldCls} min-h-[130px]`} value={editing.quote} onChange={set('quote')} />
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Name" htmlFor="e-name"><input id="e-name" required className={fieldCls} value={editing.name} onChange={set('name')} /></Field>
              <Field label="Role" htmlFor="e-role"><input id="e-role" required className={fieldCls} value={editing.role} onChange={set('role')} /></Field>
              <Field label="Company" htmlFor="e-company"><input id="e-company" required className={fieldCls} value={editing.company} onChange={set('company')} /></Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_160px] gap-4">
              <Field label="LinkedIn URL" htmlFor="e-li"><input id="e-li" type="url" className={fieldCls} value={editing.linkedinUrl ?? ''} onChange={set('linkedinUrl')} /></Field>
              <Field label="Order" htmlFor="e-order" help="Lower shows first."><input id="e-order" type="number" className={fieldCls} value={editing.sortOrder} onChange={set('sortOrder')} /></Field>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
            </div>
          </form>
        )}
      </Modal>
    </main>
  );
}
