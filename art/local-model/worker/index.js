/* global FormData, Response, atob */
/** Local only: draws one picture with Workers AI. Never deployed. */
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('ok');
    const { model, prompt, width, height, seed } = await request.json();
    const form = new FormData();
    for (const [name, value] of Object.entries({ prompt, width, height, seed })) form.append(name, String(value));
    const packed = new Response(form);
    try {
      const { image } = await env.AI.run(model, { multipart: { body: packed.body, contentType: packed.headers.get('content-type') } });
      return new Response(Uint8Array.from(atob(image), (c) => c.charCodeAt(0)));
    } catch (error) {
      return new Response(String(error.message), { status: 500 });
    }
  },
};
