'use client';
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChatCenteredText, Folders, GearSix, List, SignOut, SquaresFour, UsersThree, X, type Icon } from "@phosphor-icons/react";
import ThemeToggle from "../../../components/theme/ThemeToggle";

type NavLink = { name: string; href: string; icon: Icon };

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    // If we're on the login page, don't try to fetch /me
    if (pathname === '/admin/login') {
      setLoading(false);
      return;
    }

    // Otherwise, check if authenticated
    fetch(`/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('accessToken')}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Not auth');
        return res.json();
      })
      .then(data => {
        setUser(data);
        setLoading(false);
      })
      .catch(() => {
        // Redirect to login if unauthorized
        router.push('/admin/login');
      });
  }, [pathname, router]);

  useEffect(() => { setDrawer(false); }, [pathname]);

  if (pathname === '/admin/login') {
    return <div className="w-full min-h-[100dvh]">{children}</div>;
  }

  if (loading) {
    return (
      <div className="w-full min-h-[100dvh] grid place-items-center">
        <div className="flex items-center gap-3 text-fgMuted text-sm">
          <img src="/logo-mark.svg" alt="" className="w-6 h-6 animate-pulse" />
          Checking access
        </div>
      </div>
    );
  }

  const navLinks: NavLink[] = [
    { name: 'Dashboard', href: '/admin', icon: SquaresFour },
    { name: 'Projects', href: '/admin/projects', icon: Folders },
    { name: 'Testimonials', href: '/admin/testimonials', icon: ChatCenteredText },
  ];
  if (user?.role === 'ADMIN') navLinks.push({ name: 'Users', href: '/admin/users', icon: UsersThree });
  navLinks.push({ name: 'Settings', href: '/admin/settings', icon: GearSix });

  const current = navLinks.find(l => l.href === pathname)?.name ?? 'Admin';

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    fetch(`/api/auth/logout`, { method: 'POST' }).finally(() => {
      router.push('/admin/login');
    });
  };

  const sidebar = (
    <nav className="h-full flex flex-col justify-between gap-8 p-4">
      <div className="flex flex-col gap-8">
        <Link href="/admin" className="flex items-center gap-2.5 px-3 pt-2 group">
          <img src="/logo-mark.svg" alt="" className="w-6 h-6 object-contain transition-transform duration-500 group-hover:rotate-90" />
          <span className="text-fg text-[17px] font-semibold tracking-tight">Senvis Labs</span>
          <span className="ml-auto text-[11px] font-mono text-fgMuted">Admin</span>
        </Link>

        <ul className="flex flex-col gap-1">
          {navLinks.map(({ name, href, icon: ItemIcon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`relative flex items-center gap-3 h-11 px-3 rounded-xl text-sm transition-colors ${active ? 'text-fg' : 'text-fgMuted hover:text-fg hover:bg-line/[0.04]'}`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-active"
                      className="absolute inset-0 rounded-xl bg-line/[0.07] border border-line/10"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <ItemIcon size={19} weight={active ? 'fill' : 'regular'} className={`relative ${active ? 'text-accentFg' : ''}`} />
                  <span className="relative">{name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-2">
        <Link href="/" className="flex items-center gap-3 h-10 px-3 rounded-xl text-sm text-fgMuted hover:text-fg hover:bg-line/[0.04] transition-colors">
          <ArrowUpRight size={18} />
          View public site
        </Link>
        <div className="flex items-center gap-3 rounded-2xl border border-line/10 bg-ink/40 p-3">
          <span className="h-9 w-9 shrink-0 grid place-items-center rounded-full bg-accent text-onAccent text-sm font-semibold">
            {user?.name?.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-fg text-sm font-medium truncate">{user?.name}</p>
            <p className="text-fgMuted text-xs capitalize">{user?.role?.toLowerCase()}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            className="h-9 w-9 grid place-items-center rounded-full text-fgMuted hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <SignOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="relative w-full min-h-[100dvh] flex">
      {/* Same ambient glow and grain as the public site */}
      <div className="site-grain" aria-hidden="true" />

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-[100dvh] border-r border-line/[0.08] bg-surface/60 backdrop-blur-xl">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              className="lg:hidden fixed inset-0 z-nav bg-ink/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              className="lg:hidden fixed inset-y-0 left-0 z-nav w-72 border-r border-line/10 bg-surface"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="relative flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-content h-16 flex items-center justify-between gap-4 px-4 md:px-8 border-b border-line/[0.08] bg-ink/75 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawer(d => !d)}
              aria-label={drawer ? 'Close menu' : 'Open menu'}
              className="lg:hidden h-10 w-10 grid place-items-center rounded-full text-fg hover:bg-line/[0.06]"
            >
              {drawer ? <X size={20} /> : <List size={20} />}
            </button>
            <span className="hidden sm:flex items-center gap-2 text-sm">
              <span className="text-fgMuted">Admin</span>
              <span className="text-fgMuted/50">/</span>
            </span>
            <span className="text-fg text-sm font-medium">{current}</span>
          </div>
          <ThemeToggle />
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
