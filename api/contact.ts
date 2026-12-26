/**
 * Vercel Serverless Function: POST /api/contact
 *
 * Validates, sanitizes, and forwards contact form submissions via Resend API.
 * API keys are read strictly from server-side environment variables:
 *   - RESEND_API_KEY
 *   - CONTACT_TO_EMAIL
 *   - CONTACT_FROM_EMAIL (optional; defaults to onboarding@resend.dev for initial testing)
 *
 * Never exposes secrets to the browser. Never fabricates a success response.
 */

interface IncomingRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerResponse {
  status: (code: number) => ServerResponse;
  setHeader: (name: string, value: string) => void;
  json: (payload: Record<string, unknown>) => void;
}

interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string; // honeypot
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\u0000/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseBody(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === 'object') return raw as Record<string, unknown>;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
  return null;
}

export default async function handler(req: IncomingRequest, res: ServerResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  const body = parseBody(req.body);
  if (!body) {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }

  const payload: ContactPayload = {
    name: sanitizeText(body.name, 100),
    email: sanitizeText(body.email, 160),
    subject: sanitizeText(body.subject, 160),
    message: sanitizeText(body.message, 4000),
    website: sanitizeText(body.website, 200),
  };

  // Honeypot anti-spam trap (reject silently with 400 to avoid fake success deception)
  if (payload.website && payload.website.length > 0) {
    res.status(400).json({ error: 'Submission rejected by spam protection.' });
    return;
  }

  if (payload.name.length < 2) {
    res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
    return;
  }
  if (!EMAIL_PATTERN.test(payload.email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (payload.subject.length < 3) {
    res.status(400).json({ error: 'Please provide a subject (at least 3 characters).' });
    return;
  }
  if (payload.message.length < 10) {
    res.status(400).json({ error: 'Please write a message of at least 10 characters.' });
    return;
  }

  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const apiKey = env.RESEND_API_KEY;
  const toEmail = env.CONTACT_TO_EMAIL;
  const fromEmail = env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

  if (!apiKey || !toEmail) {
    res.status(503).json({
      error:
        'Email delivery is not configured yet on this deployment. Add RESEND_API_KEY and CONTACT_TO_EMAIL in Vercel Environment Variables (or set VITE_CONTACT_ENDPOINT to a Formspree/Web3Forms endpoint).',
      code: 'NOT_CONFIGURED',
    });
    return;
  }

  try {
    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.6;">
        <h2 style="margin: 0 0 12px;">New Portfolio Contact Message</h2>
        <p style="margin: 4px 0;"><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
        <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
        <p style="margin: 4px 0;"><strong>Subject:</strong> ${escapeHtml(payload.subject)}</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
        <p style="white-space: pre-wrap; margin: 0;">${escapeHtml(payload.message)}</p>
      </div>
    `;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject: `[Portfolio] ${payload.subject}`,
        html: htmlBody,
        text: `Name: ${payload.name}\nEmail: ${payload.email}\nSubject: ${payload.subject}\n\n${payload.message}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error('Resend API rejected contact request:', response.status, errorText);
      res.status(502).json({
        error: 'The email service could not deliver your message right now. Please try again later.',
      });
      return;
    }

    res.status(200).json({ ok: true, message: 'Your message has been sent successfully.' });
  } catch (err) {
    console.error('Unexpected error sending contact email:', err);
    res.status(500).json({
      error: 'An unexpected server error occurred while sending your message. Please try again later.',
    });
  }
}
