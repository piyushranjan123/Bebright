// Cloudflare Worker entry point (used with `npx wrangler deploy`).
// Website files are served automatically from the assets folder;
// this code only runs for requests that don't match a file, such as /api/contact.
// The contact-form logic is shared with the Cloudflare Pages version.
import { onRequestPost } from './functions/api/contact.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/contact') {
      if (request.method === 'POST') return onRequestPost({ request, env });
      return new Response('Use POST to send the contact form.', { status: 405, headers: { Allow: 'POST' } });
    }

    return new Response('Not found', { status: 404 });
  },
};
