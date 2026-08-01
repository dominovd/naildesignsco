export function GET({ site }) {
  const origin = site?.origin ?? 'https://naildesignsco.com';
  return new Response(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /saved/',
      'Disallow: /search/',
      '',
      `Sitemap: ${origin}/sitemap-index.xml`,
      '',
    ].join('\n'),
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
}
