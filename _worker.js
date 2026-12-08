import { getDigitalCard, validSlug } from './functions/api/digital-cards.js';
import { onRequestPost, onRequest } from './functions/api/forms.js';
import { handleCms, getPublicCmsContent, getPublicHeyzineCatalogues, getCmsMedia } from './functions/api/cms.js';
import { handlePayments } from './functions/api/payments.js';
import { handleWorkshop } from './functions/api/workshops.js';
import { onRequestGet as getVitrine } from './functions/api/vitrine.js';
import { handleLogoAnalyse, handleLogoImage } from './functions/api/logo.js';

const retiredServicePage = `<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Page retirée | Évolution PME</title><link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/studio.css?v=20261207-orange2">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 64x64">
<link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96">
<link rel="icon" type="image/svg+xml" href="/favicon.svg" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
</head><body class="evopme-studio"><header><a class="brand brand-logo" href="/"><img src="/assets/signature%20courriel1.PNG" width="500" height="125" alt="Évolution PME — Créateur de marques"></a><nav aria-label="Navigation principale"><a href="/services">Création de marque</a><a href="/vetements-corporatifs">Vêtements sans minimum</a><a class="pill" href="/soumission">Demander une soumission</a></nav></header><main><section><p class="eyebrow">PAGE RETIRÉE</p><h1>Cette page n’est plus proposée.</h1><p>Retrouvez nos services de création de marque et nos vêtements corporatifs personnalisés sans minimum.</p><p><a class="button" href="/services">Découvrir nos services</a></p><p><a href="/vetements-corporatifs">Vêtements corporatifs sans minimum</a> · <a href="/">Retour à l’accueil</a></p></section></main><footer class="site-footer"><span>Évolution PME — Créateur de marques.</span></footer><script src="/assets/navigation.js?v=20261207-studio" defer></script></body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Ces anciens services sont retirés : indiquer leur disparition aux moteurs et aux visiteurs.
    if (/^\/(?:tenue-de-livres|evoot)(?:\.html)?\/?$/i.test(url.pathname)) {
      return new Response(request.method === 'HEAD' ? null : retiredServicePage, {
        status: 410,
        headers: {'content-type':'text/html; charset=utf-8','x-robots-tag':'noindex, follow','cache-control':'public, max-age=300'}
      });
    }
    if (['hubert-cartes-numeriques-evopme.dadou195.workers.dev','hubert-archetype-couleurs-evopme.dadou195.workers.dev'].includes(url.hostname)){
      if (url.pathname==='/api/cms/digital-cards') return Response.json({error:'Enregistre le brouillon de test dans ton navigateur.'},{status:401,headers:{'cache-control':'no-store'}});
      if (url.pathname.startsWith('/api/cartes/')||url.pathname.startsWith('/carte/')) return new Response('Les cartes de test ne sont pas publiées.',{status:404,headers:{'cache-control':'no-store'}});
    }
    if (url.pathname.startsWith('/api/cartes/')) return getDigitalCard(request,env,url.pathname.slice(12));
    const contact = /^\/carte\/([^/]+)\/contact\.vcf$/.exec(url.pathname);
    if (contact) return getDigitalCard(request,env,contact[1],{vcard:true});
    if (url.pathname.startsWith('/carte/') && (request.method==='GET'||request.method==='HEAD')) {
      const slug=url.pathname.slice(7).replace(/\/$/,'');
      if (!validSlug(slug)) return new Response('Carte introuvable.',{status:404});
      const page=await env.ASSETS.fetch(new Request(new URL('/carte',url),request));
      const headers=new Headers(page.headers);
      headers.set('x-robots-tag','noindex, nofollow');
      headers.set('referrer-policy','no-referrer');
      return new Response(page.body,{status:page.status,headers});
    }
    if (url.pathname === '/api/forms') {
      if (request.method === 'POST') return onRequestPost({ request, env });
      return onRequest();
    }
    if (url.pathname === '/api/catalogues' && request.method === 'GET') return getPublicHeyzineCatalogues(env,url.hostname);
    if (url.pathname === '/api/content' && request.method === 'GET') return getPublicCmsContent(env,url.hostname);
    if (url.pathname === '/api/vitrine' && request.method === 'GET') return getVitrine({request,env});
    if (url.pathname === '/api/logo/analyser') return handleLogoAnalyse(request, env);
    if (url.pathname === '/api/logo/image') return handleLogoImage(request, env);
    if (url.pathname.startsWith('/api/workshops/')) return handleWorkshop(request, env);
    if (url.pathname.startsWith('/api/payments/')) return handlePayments(request, env);
    if (url.pathname.startsWith('/api/cms/')) return handleCms(request, env);
    if (url.pathname.startsWith('/media/') && request.method === 'GET') return getCmsMedia(request, env);
    return env.ASSETS.fetch(request);
  }
};
