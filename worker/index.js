// Encaminha /api/* para o backend (Render); todo o resto vem dos arquivos do site (ASSETS).
// Assim o navegador so conversa com o dominio do site: o cookie de login e "do mesmo site" e nao ha CORS.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      const target = new URL(url.pathname + url.search, env.API_ORIGIN);
      const upstream = new Request(target, request);
      upstream.headers.set('X-Forwarded-Host', url.host);
      upstream.headers.set('X-Forwarded-Proto', 'https');
      // redirect: 'manual' repassa redirecionamentos (ex.: midia no Supabase) ao navegador.
      return fetch(upstream, { redirect: 'manual' });
    }
    return env.ASSETS.fetch(request);
  },
};
