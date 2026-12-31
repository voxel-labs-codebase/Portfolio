'use client';
import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { ChatCircleDots, EnvelopeSimple, EnvelopeSimpleOpen, PaperPlaneTilt, type Icon } from "@phosphor-icons/react";
import { EmptyState, PageHeader, Panel, SkeletonRows } from "../../../components/admin/ui";

type Status = 'UNREAD' | 'READ' | 'REPLIED';

type Message = {
  id: string;
  operatorName: string;
  affiliation: string;
  email: string;
  systemOfInterest: string;
  message: string;
  status: Status;
  createdAt: string;
};

const STATUSES: { value: Status; label: string }[] = [
  { value: 'UNREAD', label: 'Unread' },
  { value: 'READ', label: 'Read' },
  { value: 'REPLIED', label: 'Replied' },
];

const spring = { type: 'spring' as const, stiffness: 100, damping: 20 };

function StatTile({ label, value, icon: ItemIcon, highlight, index }: { label: string; value: number; icon: Icon; highlight?: boolean; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay: 0.05 + index * 0.06 }}
    >
      <Panel className="p-5 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-fgMuted text-sm">{label}</p>
          <p className="text-fg text-3xl font-semibold tracking-tight font-mono">{value}</p>
        </div>
        <span className={`h-11 w-11 grid place-items-center rounded-2xl ${highlight ? 'bg-accent text-onAccent' : 'bg-line/[0.06] text-fgMuted'}`}>
          <ItemIcon size={20} />
        </span>
      </Panel>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    try {
      const response = await fetch(`/api/contacts`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        }
      });
      if (response.ok) {
        setMessages(await response.json());
      }
    } catch (error) {
      console.error("Failed to fetch messages", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const handleStatusChange = async (id: string, newStatus: Status) => {
    // Optimistic
    setMessages(prev => prev.map(m => m.id === id ? { ...m, status: newStatus } : m));
    try {
      await fetch(`/api/contacts/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({ status: newStatus })
      });
    } catch {
      fetchMessages(); // revert on fail
    }
  };

  const stats = [
    { label: 'Total inquiries', value: messages.length, icon: ChatCircleDots },
    { label: 'Unread', value: messages.filter(m => m.status === 'UNREAD').length, icon: EnvelopeSimple, highlight: true },
    { label: 'Replied', value: messages.filter(m => m.status === 'REPLIED').length, icon: PaperPlaneTilt },
  ];

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-10 flex flex-col gap-8">
      <PageHeader title="Message center" description="Review and manage inbound contact requests from the public site." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s, i) => <StatTile key={s.label} {...s} index={i} />)}
      </div>

      <Panel className="overflow-hidden">
        {loading ? (
          <SkeletonRows rows={4} />
        ) : messages.length === 0 ? (
          <EmptyState icon={EnvelopeSimpleOpen} title="No messages yet" body="Messages sent from the contact page will show up here." />
        ) : (
          <ul className="divide-y divide-line/[0.07]">
            {messages.map((msg, i) => (
              <motion.li
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring, delay: Math.min(i, 8) * 0.04 }}
                className="relative p-5 md:p-6 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-5"
              >
                {msg.status === 'UNREAD' && <span aria-hidden="true" className="absolute left-0 top-5 bottom-5 w-0.5 rounded-full bg-accent" />}
                <div className="flex flex-col gap-3 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className={`text-fg text-base ${msg.status === 'UNREAD' ? 'font-semibold' : 'font-medium'}`}>{msg.operatorName}</h3>
                    <span className="text-fgMuted text-sm">{msg.affiliation}</span>
                    <a href={`mailto:${msg.email}`} className="text-accentFg text-sm hover:underline underline-offset-4">{msg.email}</a>
                  </div>
                  <div className="rounded-xl border border-line/[0.07] bg-ink/40 p-4 flex flex-col gap-2">
                    <p className="text-fgMuted text-xs">Interested in <span className="text-fg">{msg.systemOfInterest}</span></p>
                    <p className="text-fg/90 text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                  </div>
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between gap-3">
                  <time className="text-fgMuted text-xs font-mono" dateTime={msg.createdAt}>
                    {new Date(msg.createdAt).toLocaleDateString()} {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </time>
                  <div role="radiogroup" aria-label="Message status" className="flex items-center gap-1 rounded-full border border-line/10 bg-ink/40 p-1">
                    {STATUSES.map(({ value, label }) => {
                      const active = msg.status === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleStatusChange(msg.id, value)}
                          className={`relative h-8 px-3 rounded-full text-xs transition-colors ${active ? 'text-onAccent font-medium' : 'text-fgMuted hover:text-fg'}`}
                        >
                          {active && (
                            <motion.span
                              layoutId={`status-${msg.id}`}
                              className="absolute inset-0 rounded-full bg-accent"
                              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                            />
                          )}
                          <span className="relative">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </Panel>
    </main>
  );
}
