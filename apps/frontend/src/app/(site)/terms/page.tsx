import Link from 'next/link';
import LegalPage from '../../../components/legal/LegalPage';
import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Terms of use',
  description: 'The terms that apply when you use the Senvis Labs website.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="4 December 2026">
      <p>
        These terms apply to your use of this website, operated by {SITE.name}. By using the site you agree to them.
        Engineering work we do for you is covered by a separate written agreement, not by these terms.
      </p>

      <h2>Website content</h2>
      <p>
        The content on this site, including text, images, videos and the {SITE.name} name and logo, belongs to
        {' '}{SITE.name} or is used with permission. You may view and share links to it, but you may not copy or reuse it
        commercially without our written consent.
      </p>

      <h2>Project information</h2>
      <p>
        Case studies describe work as it was delivered and measured at the time. Results depend on the site, data
        and conditions, so they are not a guarantee of the results of a future project. Figures for a specific
        project are agreed in writing in its proposal.
      </p>

      <h2>Confidentiality</h2>
      <p>
        Information you share with us about your business when asking about a project is treated as confidential.
        We will sign a non-disclosure agreement on request before any detailed discussion.
      </p>

      <h2>Acceptable use</h2>
      <p>
        Do not use the site or its contact form to send unlawful, abusive or automated messages, or attempt to
        access parts of the site that are not public.
      </p>

      <h2>Liability</h2>
      <p>
        The site is provided as is. We try to keep it accurate and available but do not guarantee either, and to
        the extent the law allows we are not liable for losses arising from your use of it. Links to other sites
        are provided for convenience and we are not responsible for their content.
      </p>

      <h2>Privacy</h2>
      <p>
        How we handle personal data is described in our <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of Sri Lanka, and the courts of Colombo have jurisdiction.</p>

      <h2>Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
    </LegalPage>
  );
}
