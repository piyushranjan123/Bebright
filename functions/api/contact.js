/**
 * Cloudflare Pages Function: handles POST /api/contact
 *
 * Cloudflare runs this file automatically because it lives in /functions.
 * No build step is needed.
 *
 * It emails each form submission to you using Resend (https://resend.com, free tier).
 * Set these in Cloudflare: Pages project > Settings > Variables and Secrets
 *   RESEND_API_KEY    your Resend API key (add it as a "Secret")
 *   CONTACT_TO_EMAIL  where messages should go, e.g. hello@yourcompany.com
 *   CONTACT_FROM_EMAIL  sender on a domain you verified in Resend,
 *                       e.g. "Website <website@yourcompany.com>"
 *                       (optional: defaults to Resend's test sender, which only
 *                        delivers to the email you signed up to Resend with)
 */

const MAX = { name: 100, email: 200, company: 150, service: 60, message: 5000 };

export async function onRequestPost({ request, env }) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');

  const reply = (ok, error, status = 200) => {
    if (wantsJson) {
      return Response.json(ok ? { ok: true } : { ok: false, error }, { status });
    }
    // Plain HTML form post (JavaScript off): send the visitor to a page
    if (ok) return Response.redirect(new URL('/thanks.html', request.url), 303);
    return new Response(`Your message was not sent: ${error}. Go back and try again.`, {
      status,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  };

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(false, 'the form data could not be read', 400);
  }

  // Bots fill in the hidden "website" field. Pretend success and drop it.
  if (form.get('website')) return reply(true);

  const data = {};
  for (const key of Object.keys(MAX)) {
    data[key] = String(form.get(key) || '').trim().slice(0, MAX[key]);
  }

  if (!data.name || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return reply(false, 'name, a valid email and a message are required', 400);
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL) {
    return reply(false, 'the contact form is not set up yet (missing settings)', 500);
  }

  const text = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Company: ${data.company || '-'}`,
    `Service: ${data.service || '-'}`,
    '',
    data.message,
  ].join('\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL || 'Website <onboarding@resend.dev>',
      to: [env.CONTACT_TO_EMAIL],
      reply_to: data.email,
      subject: `New enquiry from ${data.name}${data.company ? ' (' + data.company + ')' : ''}`,
      text,
    }),
  });

  if (!res.ok) {
    console.log('Resend error', res.status, await res.text());
    return reply(false, 'the email service returned an error', 502);
  }
  return reply(true);
}

// Anything other than POST gets a clear answer
export function onRequest() {
  return new Response('Use POST to send the contact form.', { status: 405, headers: { Allow: 'POST' } });
}
