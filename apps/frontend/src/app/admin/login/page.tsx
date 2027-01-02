'use client';
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import VoxelStage from '../../../components/voxel/VoxelStage';
import ThemeToggle from '../../../components/theme/ThemeToggle';
import BuildText from '../../../components/motion/BuildText';
import { useVoxelScene } from '../../../components/voxel/useVoxelScene';
import { ErrorBanner, Field, fieldCls } from '../../../components/admin/ui';

export default function AdminLogin() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useVoxelScene([{ shape: 'logoCube', x: 15, y: 0, scale: 1.5, yaw: -0.7, pitch: 0.5 }]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        // Store access token in memory / localStorage for now
        localStorage.setItem('accessToken', data.accessToken);
        router.push('/admin');
      } else if (response.status === 429) {
        const body = await response.json().catch(() => null);
        setError(body?.message || "Too many sign-in attempts. Please wait a few minutes and try again.");
      } else {
        setError("Invalid credentials. Please check your email and password.");
      }
    } catch {
      setError("Could not connect to the backend. Please ensure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full min-h-[100dvh] flex flex-col">
      <VoxelStage />
      <div className="site-grain" aria-hidden="true" />

      <header className="relative z-content flex items-center justify-between px-4 md:px-10 pt-5">
        <Link href="/" className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-sm text-fgMuted hover:text-fg hover:bg-line/[0.05] transition-colors">
          <ArrowLeft size={16} /> Back to site
        </Link>
        <ThemeToggle />
      </header>

      <main className="relative z-content flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-10 flex items-center py-12">
        <div className="w-full max-w-[420px] flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <img src="/logo-mark.svg" alt="" className="w-7 h-7 object-contain" />
              <span className="text-fg text-lg font-semibold tracking-tight">Senvis Labs</span>
            </div>
            <BuildText
              as="h1"
              immediate
              delay={0.15}
              text="Admin console"
              className="text-fg text-4xl md:text-5xl font-semibold tracking-tighter"
            />
            <p className="text-fgMuted">Sign in to manage projects, messages and team access.</p>
          </div>

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.3 }}
            className="rounded-2xl border border-line/10 bg-surface/80 backdrop-blur-xl shadow-[inset_0_1px_0_rgb(255_255_255/0.05)] p-6 md:p-8 flex flex-col gap-5"
          >
            <Field label="Email address" htmlFor="login-email">
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                className={fieldCls}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </Field>
            <Field label="Password" htmlFor="login-password">
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                className={fieldCls}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </Field>

            <ErrorBanner message={error || null} />

            <button
              type="submit"
              disabled={loading}
              className="group mt-1 inline-flex items-center justify-center gap-2 h-12 rounded-full bg-accent text-onAccent font-semibold transition-transform duration-200 hover:-translate-y-px active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={18} weight="bold" className="transition-transform group-hover:translate-x-0.5" />}
            </button>
          </motion.form>
        </div>
      </main>
    </div>
  );
}
