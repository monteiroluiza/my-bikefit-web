// Encaminha /api/* para o backend (Render). Assim o navegador so conversa com o dominio do site:
// o cookie de login vira "do mesmo site" e nao ha CORS. Configure API_ORIGIN nas variaveis do Pages.
export async function onRequest({ request, env }) {
  if (!env.API_ORIGIN) {
    return new Response('API_ORIGIN nao configurado.', { status: 500 });
  }
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, env.API_ORIGIN);
  const upstream = new Request(target, request);
  upstream.headers.set('X-Forwarded-Host', url.host);
  upstream.headers.set('X-Forwarded-Proto', 'https');
  // redirect: 'manual' repassa redirecionamentos (ex.: midia no Supabase) ao navegador.
  return fetch(upstream, { redirect: 'manual' });
}
