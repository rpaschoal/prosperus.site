// POST /whatsapp with { token } from Cloudflare Turnstile. When the token is valid, replies with the
// wa.me link. The number exists only in this Worker's secrets, never in the site or the repository.

interface Env {
  WHATSAPP_NUMBER: string;
  TURNSTILE_SECRET: string;
  ALLOWED_ORIGIN: string;
  TURNSTILE_HOSTNAME: string;
}

interface SiteverifyResult {
  success: boolean;
  hostname?: string;
}

const MESSAGE = 'Olá! Vim pelo site da Prosperus e quero saber mais.';
const MAX_BODY_BYTES = 4096;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const cors: Record<string, string> = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };

    if (url.pathname !== '/whatsapp') return reply({ error: 'not_found' }, 404, cors);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply({ error: 'method_not_allowed' }, 405, cors);
    if (request.headers.get('Origin') !== env.ALLOWED_ORIGIN) return reply({ error: 'forbidden' }, 403, cors);
    if (!/^\d{10,15}$/.test(env.WHATSAPP_NUMBER ?? '')) return reply({ error: 'not_configured' }, 500, cors);

    const body = await request.text();
    if (body.length > MAX_BODY_BYTES) return reply({ error: 'too_large' }, 413, cors);

    let token: unknown;
    try {
      token = (JSON.parse(body) as { token?: unknown }).token;
    } catch {
      return reply({ error: 'bad_request' }, 400, cors);
    }
    if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
      return reply({ error: 'bad_request' }, 400, cors);
    }

    const form = new FormData();
    form.append('secret', env.TURNSTILE_SECRET);
    form.append('response', token);
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) form.append('remoteip', ip);

    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const result = (await verify.json()) as SiteverifyResult;
    const hostnameOk = !env.TURNSTILE_HOSTNAME || result.hostname === env.TURNSTILE_HOSTNAME;
    if (!result.success || !hostnameOk) return reply({ error: 'verification_failed' }, 403, cors);

    const link = `https://wa.me/${env.WHATSAPP_NUMBER}?text=${encodeURIComponent(MESSAGE)}`;
    return reply({ url: link }, 200, cors);
  },
};

function reply(data: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
