// Public values only. The WhatsApp number and the Turnstile secret live in the Worker's secrets.

// Cloudflare Turnstile site key of the prosperus.cloud widget. Set it when the widget is created.
const productionSiteKey = '0x4AAAAAAGfuA-tejPbvK0hU';

// Cloudflare's test key always passes, so local development needs no account.
const testSiteKey = '1x00000000000000000000AA';

export const contact = {
  turnstileSiteKey: import.meta.env.DEV ? testSiteKey : productionSiteKey,
  whatsappEndpoint: import.meta.env.DEV ? 'http://127.0.0.1:8787/whatsapp' : 'https://contato.prosperus.cloud/whatsapp',
};
