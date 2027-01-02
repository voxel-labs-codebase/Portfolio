import nodemailer from 'nodemailer';

type ContactPayload = {
  affiliation: string;
  operatorName: string;
  email: string;
  systemOfInterest: string;
  message: string;
};

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Sends a notification for a new contact message through SMTP (Gmail by default).
 * Requires SMTP_USER and SMTP_PASS; for Gmail, SMTP_PASS is an App Password.
 * Returns false when mail is not configured or sending fails, so callers can still succeed.
 */
export async function sendContactNotification(data: ContactPayload): Promise<boolean> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    console.warn('Contact notification skipped: SMTP_USER / SMTP_PASS not set');
    return false;
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const rows: [string, string][] = [
    ['Name', data.operatorName],
    ['Company', data.affiliation],
    ['Email', data.email],
    ['Area of interest', data.systemOfInterest],
  ];

  try {
    await transporter.sendMail({
      from: `"Senvis Labs Website" <${user}>`,
      to: process.env.CONTACT_TO_EMAIL || 'voxellabs.info@gmail.com',
      replyTo: `"${data.operatorName.replace(/"/g, '')}" <${data.email}>`,
      subject: `New inquiry from ${data.operatorName} (${data.affiliation})`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${data.message}`,
      html: `
        <div style="font-family:system-ui,sans-serif;font-size:14px;color:#111;max-width:600px">
          <h2 style="font-size:18px;margin:0 0 16px">New website inquiry</h2>
          <table style="border-collapse:collapse;margin-bottom:16px">
            ${rows
              .map(
                ([k, v]) =>
                  `<tr><td style="padding:4px 16px 4px 0;color:#666">${k}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`,
              )
              .join('')}
          </table>
          <div style="white-space:pre-wrap;padding:16px;background:#f5f5f6;border-radius:8px">${escapeHtml(data.message)}</div>
          <p style="color:#666;font-size:12px;margin-top:16px">Reply to this email to respond directly to the sender.</p>
        </div>`,
    });
    return true;
  } catch (err) {
    console.error('Contact notification failed:', err);
    return false;
  }
}

type TestimonialPayload = { quote: string; name: string; role: string; company: string; email: string; linkedinUrl: string };

/** Tells the team a testimonial is waiting for review in /admin/testimonials. Never throws. */
export async function sendTestimonialNotification(data: TestimonialPayload): Promise<boolean> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return false;
  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://voxel-labs-portfolio.bus-tracker-app.workers.dev').replace(/\/+$/, '');
  try {
    await transporter.sendMail({
      from: `"Senvis Labs Website" <${user}>`,
      to: process.env.CONTACT_TO_EMAIL || 'voxellabs.info@gmail.com',
      replyTo: data.email,
      subject: `New testimonial from ${data.name} (${data.company}) awaiting review`,
      text: `${data.name}, ${data.role}, ${data.company}\n${data.email}${data.linkedinUrl ? `\n${data.linkedinUrl}` : ''}\n\n"${data.quote}"\n\nReview and publish: ${site}/admin/testimonials`,
      html: `
        <div style="font-family:system-ui,sans-serif;font-size:14px;color:#111;max-width:600px">
          <h2 style="font-size:18px;margin:0 0 12px">New testimonial awaiting review</h2>
          <p style="margin:0 0 4px"><strong>${escapeHtml(data.name)}</strong>, ${escapeHtml(data.role)}, ${escapeHtml(data.company)}</p>
          <p style="margin:0 0 16px;color:#666">${escapeHtml(data.email)}${data.linkedinUrl ? ` · ${escapeHtml(data.linkedinUrl)}` : ''}</p>
          <blockquote style="margin:0 0 16px;padding:16px;background:#f5f5f6;border-radius:8px;white-space:pre-wrap">${escapeHtml(data.quote)}</blockquote>
          <a href="${site}/admin/testimonials" style="color:#c2410c">Review and publish</a>
        </div>`,
    });
    return true;
  } catch (err) {
    console.error('Testimonial notification failed:', err);
    return false;
  }
}
