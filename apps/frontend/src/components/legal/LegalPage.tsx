/** Shared layout for the privacy policy and terms pages. */
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="relative w-full flex flex-col items-center px-6 md:px-10">
      <article className="relative z-10 w-full max-w-[760px] flex flex-col gap-8 pt-16 md:pt-24 pb-24 md:pb-32">
        <header className="flex flex-col gap-3">
          <h1 className="h-page">{title}</h1>
          <p className="text-fgMuted text-sm">Last updated {updated}</p>
        </header>
        <div className="card p-6 md:p-10 flex flex-col gap-6 text-fgMuted leading-relaxed [&_h2]:text-fg [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-[-0.01em] [&_h2]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_a]:text-accentFg [&_a]:underline [&_a]:underline-offset-2 [&_strong]:text-fg">
          {children}
        </div>
      </article>
    </div>
  );
}
