import BookCallButton from '../BookCallButton';

export default function FinalCta() {
  return (
    <section className="w-full bg-accent text-onAccent flex flex-col items-center py-24 md:py-32 px-6 md:px-10 relative overflow-hidden">
      <div className="w-full max-w-[760px] flex flex-col items-center gap-6 z-10 animate-fade-in-up text-center">
        <h2 className="text-4xl md:text-6xl font-bold tracking-[-0.035em] leading-[1.05] [text-wrap:balance]">
          Have a process you want to automate?
        </h2>
        <p className="text-onAccent/80 text-lg md:text-xl max-w-[580px] leading-relaxed">
          Tell us about the line, the robot or the data. In 30 minutes we will tell you whether it is feasible,
          what a proof of concept would cover and roughly what it costs. No obligation.
        </p>
        <BookCallButton className="btn btn-inverse mt-4 px-8 py-3.5" />
      </div>
    </section>
  );
}
