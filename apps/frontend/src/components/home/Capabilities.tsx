import ServicePanels from './ServicePanels';

/** The title is for screen readers and search engines only; the panels speak for themselves. */
export default function Capabilities({ id = 'capabilities', title = 'What we build' }: { id?: string; title?: string }) {
  return (
    <section id={id} className="relative w-full scroll-mt-[72px] border-b border-line/10">
      <h2 className="sr-only">{title}</h2>
      <ServicePanels id={id} />
    </section>
  );
}
