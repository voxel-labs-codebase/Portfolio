import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const metadata = { title: 'Page not found', robots: { index: false } };

/** Site-wide 404, with the normal navigation so visitors can find their way back. */
export default function NotFound() {
  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col">
      <Navbar />
      <main id="main" tabIndex={-1} className="relative z-content flex-1 w-full flex items-center justify-center px-6 md:px-10 py-24">
        <div className="w-full max-w-[640px] flex flex-col items-start gap-6">
          <p className="font-mono text-accentFg text-sm tracking-[0.12em]">404</p>
          <h1 className="h-page">This page does not exist</h1>
          <p className="lead">The link may be broken, or the page may have moved. Try one of these instead.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/" className="btn btn-primary">Go to the home page</Link>
            <Link href="/projects" className="btn btn-secondary">Browse projects</Link>
            <Link href="/contact" className="btn btn-secondary">Contact us</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
