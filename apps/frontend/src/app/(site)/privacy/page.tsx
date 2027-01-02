import LegalPage from '../../../components/legal/LegalPage';
import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Privacy policy',
  description: 'How Senvis Labs collects, uses and protects the personal data you share through this website.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="4 December 2026">
      <p>
        This policy explains what personal data {SITE.name} (&quot;we&quot;, &quot;us&quot;) collects through this website,
        why, and what you can ask us to do with it. We handle personal data in line with Sri Lanka&apos;s Personal Data
        Protection Act, No. 9 of 2022.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Contact form:</strong> your name, company, work email, area of interest and the message you write.
        </li>
        <li>
          <strong>Testimonials:</strong> if you submit one, your name, role, company, optional LinkedIn link and
          quote, which we publish only after review and with your consent, and your email, which is never published.
        </li>
        <li>
          <strong>Email and calls:</strong> whatever you choose to send us when you email, call or book a meeting.
        </li>
        <li>
          <strong>Website analytics:</strong> anonymous, aggregated page-view data (page, referrer, country, device type)
          through Vercel Web Analytics. It does not use cookies and does not identify you personally.
        </li>
      </ul>

      <h2>How we use it</h2>
      <p>
        We use your details only to respond to your inquiry and, if you go on to work with us, to manage that
        relationship. We do not sell your data, add you to a mailing list without asking, or share it with anyone
        for their own marketing.
      </p>

      <h2>Where it is stored</h2>
      <p>
        Form submissions are stored in our database (hosted by Neon) and the website runs on Vercel. A copy of each
        submission is emailed to our team inbox. These providers process data on our behalf and may store it outside
        Sri Lanka, under their own security and data protection terms.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep inquiries for as long as needed to follow up and for our business records, and delete inquiries
        that did not lead to work within 24 months. You can ask us to delete your data sooner at any time.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see the personal data we hold about you, correct it, or have it deleted, and you can withdraw
        consent to us contacting you. Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> and we will respond
        within 30 days.
      </p>

      <h2>Confidential business information</h2>
      <p>
        Details you share about your operations, processes or data are treated as confidential and used only to
        assess and deliver your project. We are happy to sign a non-disclosure agreement before you share anything
        sensitive.
      </p>

      <h2>Changes</h2>
      <p>We will post any changes to this policy on this page and update the date above.</p>

      <h2>Contact</h2>
      <p>
        {SITE.name}, {SITE.address || SITE.city}
        {SITE.registrationNumber ? ` (company registration ${SITE.registrationNumber})` : ''}.
        Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or call {SITE.phone.display}.
      </p>
    </LegalPage>
  );
}
