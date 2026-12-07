import { searchSSStyles } from './ss-styles.js';
import { handleTextileOrders } from './textile-orders.js';
import { handleDigitalCardsAdmin } from './digital-cards.js';
import { workshopAdmin } from './workshops.js';

const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
const accueilPhotoKeys=new Set(['home.showcase.main.image','home.showcase.products.image','home.showcase.brand.image']);
// Les textes de marque ont leurs propres clés pour préserver les anciennes versions enregistrées.
const allowedKeys=new Set([
'home.brand.showcase.title','home.brand.showcase.text','home.brand.title','home.brand.ticker','home.brand.mission.lead','home.brand.mission.text','home.brand.mission.closing','home.brand.pillars.eyebrow','home.brand.pillars.title','home.brand.pillars.intro','home.brand.pillar1.title','home.brand.pillar1.text','home.brand.pillar2.title','home.brand.pillar2.text','home.brand.pillar3.title','home.brand.pillar3.text','services.brandrefresh.hero.title','services.brandrefresh.hero.accent','services.brandrefresh.hero.intro','services.brandrefresh.identity.title','services.brandrefresh.identity.text','services.brandrefresh.textile.title','services.brandrefresh.textile.text',
'home.textile.title','home.textile.region','home.textile.ticker','home.textile.mission.lead','home.textile.mission.text','home.textile.cta.title','home.textile.cta.text',
'home.showcase.caption','home.showcase.products.title','home.showcase.products.body','home.showcase.brand.title','home.showcase.brand.body','home.showcase.banner.title','home.showcase.banner.ticker','home.showcase.main.image','home.showcase.main.alt','home.showcase.products.image','home.showcase.products.alt','home.showcase.brand.image','home.showcase.brand.alt',
'vitrine.custom1.seconds','vitrine.custom1.order','vitrine.custom2.seconds','vitrine.custom2.order','vitrine.custom3.seconds','vitrine.custom3.order','vitrine.custom4.seconds','vitrine.custom4.order','vitrine.custom5.name','vitrine.custom5.html','vitrine.custom5.enabled','vitrine.custom5.seconds','vitrine.custom5.order','vitrine.custom5.qr_enabled','vitrine.custom5.qr_url','vitrine.custom5.qr_label','vitrine.custom6.name','vitrine.custom6.html','vitrine.custom6.enabled','vitrine.custom6.seconds','vitrine.custom6.order','vitrine.custom6.qr_enabled','vitrine.custom6.qr_url','vitrine.custom6.qr_label','vitrine.custom7.name','vitrine.custom7.html','vitrine.custom7.enabled','vitrine.custom7.seconds','vitrine.custom7.order','vitrine.custom7.qr_enabled','vitrine.custom7.qr_url','vitrine.custom7.qr_label','vitrine.custom8.name','vitrine.custom8.html','vitrine.custom8.enabled','vitrine.custom8.seconds','vitrine.custom8.order','vitrine.custom8.qr_enabled','vitrine.custom8.qr_url','vitrine.custom8.qr_label','vitrine.custom9.name','vitrine.custom9.html','vitrine.custom9.enabled','vitrine.custom9.seconds','vitrine.custom9.order','vitrine.custom9.qr_enabled','vitrine.custom9.qr_url','vitrine.custom9.qr_label','vitrine.custom10.name','vitrine.custom10.html','vitrine.custom10.enabled','vitrine.custom10.seconds','vitrine.custom10.order','vitrine.custom10.qr_enabled','vitrine.custom10.qr_url','vitrine.custom10.qr_label','vitrine.custom11.name','vitrine.custom11.html','vitrine.custom11.enabled','vitrine.custom11.seconds','vitrine.custom11.order','vitrine.custom11.qr_enabled','vitrine.custom11.qr_url','vitrine.custom11.qr_label','vitrine.custom12.name','vitrine.custom12.html','vitrine.custom12.enabled','vitrine.custom12.seconds','vitrine.custom12.order','vitrine.custom12.qr_enabled','vitrine.custom12.qr_url','vitrine.custom12.qr_label',
'vitrine.trusted.noel.enabled',
'vitrine.custom1.name','vitrine.custom1.enabled','vitrine.custom1.html','vitrine.custom1.qr_enabled','vitrine.custom1.qr_url','vitrine.custom1.qr_label','vitrine.custom2.name','vitrine.custom2.enabled','vitrine.custom2.html','vitrine.custom2.qr_enabled','vitrine.custom2.qr_url','vitrine.custom2.qr_label','vitrine.custom3.name','vitrine.custom3.enabled','vitrine.custom3.html','vitrine.custom3.qr_enabled','vitrine.custom3.qr_url','vitrine.custom3.qr_label','vitrine.custom4.name','vitrine.custom4.enabled','vitrine.custom4.html','vitrine.custom4.qr_enabled','vitrine.custom4.qr_url','vitrine.custom4.qr_label',
'vitrine.page1.eyebrow','vitrine.page1.title','vitrine.page1.accent','vitrine.page1.description','vitrine.page1.tags','vitrine.page1.enabled','vitrine.page1.qr_enabled','vitrine.page1.qr_url','vitrine.page1.qr_label','vitrine.page2.eyebrow','vitrine.page2.title','vitrine.page2.accent','vitrine.page2.description','vitrine.page2.tags','vitrine.page2.enabled','vitrine.page2.qr_enabled','vitrine.page2.qr_url','vitrine.page2.qr_label','vitrine.page3.eyebrow','vitrine.page3.title','vitrine.page3.accent','vitrine.page3.description','vitrine.page3.tags','vitrine.page3.enabled','vitrine.page3.qr_enabled','vitrine.page3.qr_url','vitrine.page3.qr_label','vitrine.page4.eyebrow','vitrine.page4.title','vitrine.page4.accent','vitrine.page4.description','vitrine.page4.tags','vitrine.page4.enabled','vitrine.page4.qr_enabled','vitrine.page4.qr_url','vitrine.page4.qr_label','vitrine.page5.eyebrow','vitrine.page5.title','vitrine.page5.accent','vitrine.page5.description','vitrine.page5.tags','vitrine.page5.enabled','vitrine.page5.qr_enabled','vitrine.page5.qr_url','vitrine.page5.qr_label','vitrine.page6.eyebrow','vitrine.page6.title','vitrine.page6.accent','vitrine.page6.description','vitrine.page6.tags','vitrine.page6.enabled','vitrine.page6.qr_enabled','vitrine.page6.qr_url','vitrine.page6.qr_label','vitrine.settings.seconds_v2',
'vitrine.slide1.title','vitrine.slide1.subtitle','vitrine.slide1.image','vitrine.slide1.enabled','vitrine.slide2.title','vitrine.slide2.subtitle','vitrine.slide2.image','vitrine.slide2.enabled','vitrine.slide3.title','vitrine.slide3.subtitle','vitrine.slide3.image','vitrine.slide3.enabled','vitrine.slide4.title','vitrine.slide4.subtitle','vitrine.slide4.image','vitrine.slide4.enabled','vitrine.slide1.qr_enabled','vitrine.slide1.qr_url','vitrine.slide1.qr_label','vitrine.slide2.qr_enabled','vitrine.slide2.qr_url','vitrine.slide2.qr_label','vitrine.slide3.qr_enabled','vitrine.slide3.qr_url','vitrine.slide3.qr_label','vitrine.slide4.qr_enabled','vitrine.slide4.qr_url','vitrine.slide4.qr_label', 'vitrine.slide1.fullscreen','vitrine.slide2.fullscreen','vitrine.slide3.fullscreen','vitrine.slide4.fullscreen','vitrine.settings.seconds','vitrine.settings.qr_url','vitrine.settings.qr_label',
'bookkeeping.hero.eyebrow','bookkeeping.hero.title','bookkeeping.hero.intro','bookkeeping.hero.aside','bookkeeping.hero.aside_text','bookkeeping.services.title','bookkeeping.services.intro','bookkeeping.services.1.title','bookkeeping.services.1.text','bookkeeping.services.2.title','bookkeeping.services.2.text','bookkeeping.services.3.title','bookkeeping.services.3.text','bookkeeping.services.4.title','bookkeeping.services.4.text','bookkeeping.services.5.title','bookkeeping.services.5.text','bookkeeping.services.6.title','bookkeeping.services.6.text','bookkeeping.pricing.title','bookkeeping.pricing.intro','bookkeeping.pricing.1.text','bookkeeping.pricing.2.text','bookkeeping.pricing.3.text','bookkeeping.pricing.4.text','bookkeeping.pricing.note','bookkeeping.catchup.title','bookkeeping.catchup.text','bookkeeping.credentials.title','bookkeeping.credentials.intro','bookkeeping.steps.title','bookkeeping.steps.1.text','bookkeeping.steps.2.text','bookkeeping.steps.3.text','bookkeeping.final.title','bookkeeping.final.text',
'home.hero.eyebrow','home.hero.title_line_1','home.hero.title_line_2','home.hero.title_line_3','home.hero.text','home.hero.image',
'home.mission.eyebrow','home.mission.title_line_1','home.mission.title_line_2','home.mission.title_line_3','home.mission.lead','home.mission.body_1','home.mission.body_2','home.mission.closing',
'home.pillars.eyebrow','home.pillars.title','home.pillars.intro',
'home.pillar1.label','home.pillar1.title','home.pillar1.text','home.pillar2.label','home.pillar2.title','home.pillar2.text','home.pillar3.label','home.pillar3.title','home.pillar3.text',
'home.why.eyebrow','home.why.title','home.why1.label','home.why1.title','home.why1.text','home.why2.label','home.why2.title','home.why2.text','home.why3.label','home.why3.title','home.why3.text','home.why4.label','home.why4.title','home.why4.text',
'home.evoot.eyebrow','home.evoot.title','home.evoot.text','home.evoot.image',
'home.training.eyebrow','home.training.title','home.training.text1','home.training.text2',
'home.cta.eyebrow','home.cta.title','home.cta.text',
'services.hero.title','services.hero.intro','services.branding.title','services.branding.text','services.textile.title','services.textile.text','services.digital.title','services.digital.text','services.cta.title','services.cta.text','formations.hero.title','formations.hero.intro','formations.approach.title','formations.approach.text','formations.autonomous.title','formations.autonomous.text','formations.live.title','formations.live.text','formations.onsite.title','formations.onsite.text','formations.cta.text','etudes.intro.title','etudes.intro.text','etudes.case1.client','etudes.case1.title','etudes.case1.text','etudes.case1.image','etudes.case2.client','etudes.case2.title','etudes.case2.text','etudes.case2.image','etudes.case3.client','etudes.case3.title','etudes.case3.text','etudes.case3.image'
]);

let accessKeysCache={expires:0,keys:null};

function decodeBase64Url(value){
 const normalized=value.replace(/-/g,'+').replace(/_/g,'/');
 const padded=normalized+'='.repeat((4-normalized.length%4)%4);
 const binary=atob(padded);
 return Uint8Array.from(binary,c=>c.charCodeAt(0));
}
function decodeJsonPart(value){
 return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}
async function getAccessKeys(teamDomain){
 const now=Date.now();
 if(accessKeysCache.keys&&accessKeysCache.expires>now)return accessKeysCache.keys;
 const response=await fetch(`${teamDomain}/cdn-cgi/access/certs`,{headers:{accept:'application/json'}});
 if(!response.ok)throw new Error('Impossible de récupérer les clés Cloudflare Access.');
 const jwks=await response.json();
 if(!Array.isArray(jwks.keys))throw new Error('Réponse JWKS Cloudflare Access invalide.');
 accessKeysCache={keys:jwks.keys,expires:now+5*60*1000};
 return jwks.keys;
}
async function verifyAccessJwt(request,env){
 if(!env.TEAM_DOMAIN||!env.POLICY_AUD)throw new Error('Configuration Cloudflare Access incomplète.');
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token)throw new Error('Jeton Cloudflare Access manquant.');
 const parts=token.split('.');
 if(parts.length!==3)throw new Error('Jeton Cloudflare Access invalide.');
 const [encodedHeader,encodedPayload,encodedSignature]=parts;
 const header=decodeJsonPart(encodedHeader);
 const payload=decodeJsonPart(encodedPayload);
 if(header.alg!=='RS256'||!header.kid)throw new Error('Algorithme ou clé JWT invalide.');
 const keys=await getAccessKeys(env.TEAM_DOMAIN);
 const jwk=keys.find(key=>key.kid===header.kid);
 if(!jwk)throw new Error('Clé de signature Cloudflare Access introuvable.');
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 const valid=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decodeBase64Url(encodedSignature),new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`));
 if(!valid)throw new Error('Signature Cloudflare Access invalide.');
 const now=Math.floor(Date.now()/1000);
 if(typeof payload.exp!=='number'||payload.exp<=now)throw new Error('Jeton Cloudflare Access expiré.');
 if(typeof payload.nbf==='number'&&payload.nbf>now+60)throw new Error('Jeton Cloudflare Access pas encore valide.');
 if(payload.iss!==env.TEAM_DOMAIN)throw new Error('Émetteur Cloudflare Access invalide.');
 const audiences=Array.isArray(payload.aud)?payload.aud:[payload.aud];
 if(!audiences.includes(env.POLICY_AUD))throw new Error('Audience Cloudflare Access invalide.');
 if(typeof payload.email!=='string'||!payload.email.trim())throw new Error('Identité Cloudflare Access sans courriel.');
 return payload;
}

async function currentUser(request,env){
 let identity;
 try{identity=await verifyAccessJwt(request,env)}catch{return null}
 const email=identity.email.trim().toLowerCase();
 const user=await env.CMS_DB.prepare(`
  SELECT u.id,u.email,u.display_name,u.status,o.id organization_id,o.slug organization_slug,o.name organization_name,r.slug role
  FROM users u
  JOIN memberships m ON m.user_id=u.id
  JOIN organizations o ON o.id=m.organization_id
  JOIN roles r ON r.id=m.role_id
  WHERE lower(u.email)=? AND u.status='active' AND o.status='active'
  ORDER BY CASE WHEN r.slug='super_admin' THEN 0 ELSE 1 END,m.id
  LIMIT 1`).bind(email).first();
 if(!user)return null;
 const {results=[]}=await env.CMS_DB.prepare(`
  SELECT p.slug FROM permissions p
  JOIN role_permissions rp ON rp.permission_id=p.id
  JOIN roles r ON r.id=rp.role_id
  WHERE r.slug=? ORDER BY p.slug`).bind(user.role).all();
 user.permissions=results.map(x=>x.slug);
 return user;
}
const can=(user,permission)=>!!user&&(user.role==='super_admin'||user.permissions.includes(permission));
async function requireUser(request,env,permission){
 const user=await currentUser(request,env);
 if(!user)return {response:json({error:'Authentification Cloudflare Access requise ou invalide.'},401)};
 if(permission&&!can(user,permission))return {response:json({error:'Permission insuffisante.'},403)};
 return {user};
}


export async function getPublicHeyzineCatalogues(env,hostname='evolutionpme.ca'){
 if(!env.CMS_DB)return json({ok:true,catalogues:[]});
 try{
  const {results=[]}=await env.CMS_DB.prepare(`
   SELECT h.flipbook_id AS id,h.title,h.url,h.thumbnail,h.category
   FROM heyzine_catalogue_selection h
   JOIN sites s ON s.organization_id=h.organization_id
   WHERE (s.hostname=? OR s.slug='evolution-pme') AND h.published=1
   ORDER BY CASE h.category WHEN 'Vêtements' THEN 0 ELSE 1 END,h.title COLLATE NOCASE
  `).bind(hostname).all();
  return json({ok:true,catalogues:results.filter(c=>['Vêtements','Produits promotionnels'].includes(c.category))});
 }catch(error){
  return json({ok:false,error:'Impossible de charger les catalogues pour le moment.',catalogues:[]},503);
 }
}

export async function getPublicCmsContent(env,hostname='evolutionpme.ca'){
 if(!env.CMS_DB)return json({ok:true,content:{},popup:null});
 // Les scènes de la vitrine sont servies séparément par /api/vitrine.
 const {results=[]}=await env.CMS_DB.prepare("SELECT key,value,type,updated_at FROM cms_content WHERE key NOT LIKE 'vitrine.%' ORDER BY key").all();
 let popup=null;
 try{
  const site=await env.CMS_DB.prepare('SELECT id FROM sites WHERE hostname=? OR slug=? ORDER BY CASE WHEN hostname=? THEN 0 ELSE 1 END LIMIT 1').bind(hostname,'evolution-pme',hostname).first();
  if(site){popup=await env.CMS_DB.prepare("SELECT id,name,title,body,image_url,button_label,button_url,style,dismissible,delay_seconds,frequency_days,starts_at,ends_at,audience FROM site_popups WHERE site_id=? AND enabled=1 AND (starts_at IS NULL OR starts_at='' OR starts_at<=CURRENT_TIMESTAMP) AND (ends_at IS NULL OR ends_at='' OR ends_at>=CURRENT_TIMESTAMP) ORDER BY id DESC LIMIT 1").bind(site.id).first();}
 }catch{}
 return json({ok:true,content:Object.fromEntries(results.map(r=>[r.key,r])),popup});
}


export async function getCmsMedia(request,env){
 if(!env.CMS_MEDIA)return new Response('Média introuvable.',{status:404});
 const url=new URL(request.url);
 const raw=url.pathname.slice('/media/'.length);
 let key='';
 try{key=raw.split('/').filter(Boolean).map(decodeURIComponent).join('/')}catch{return new Response('Chemin invalide.',{status:400})}
 if(!key||key.includes('..'))return new Response('Chemin invalide.',{status:400});
 const object=await env.CMS_MEDIA.get(key);
 if(!object)return new Response('Média introuvable.',{status:404});
 const headers=new Headers();
 object.writeHttpMetadata(headers);
 headers.set('etag',object.httpEtag);
 headers.set('cache-control',headers.get('cache-control')||'public, max-age=31536000, immutable');
 headers.set('x-content-type-options','nosniff');
 return new Response(object.body,{headers});
}

export async function handleCms(request,env){
 if(!env.CMS_DB)return json({error:'La base D1 du CMS n’est pas encore liée au Worker.'},503);
 const url=new URL(request.url);

 if(url.pathname==='/api/cms/textile-orders'||url.pathname.startsWith('/api/cms/textile-orders/')){
  const auth=await requireUser(request,env,request.method==='GET'?'cms.content.view':'cms.content.edit');
  if(auth.response)return auth.response;
  try{
   return await handleTextileOrders(request,env.CMS_DB,auth.user.organization_id);
  }catch(error){
   console.error('Textile orders D1 error',error);
   return json({error:'Les commandes textiles sont temporairement indisponibles.'},503);
  }
 }

 if(url.pathname==='/api/cms/digital-cards'){
  const auth=await requireUser(request,env,'cms.content.edit');
  if(auth.response)return auth.response;
  return handleDigitalCardsAdmin(request,env,auth.user.organization_id);
 }

 // ---------------------------------------------------------------------------
 // Créateur de logo — garder un lead dans le CMS, SEULEMENT avec consentement.
 // Règle Loi 25 (Daniel, 13 nov. 2026) : pas de liste de diffusion (Évolution
 // PME n'en a pas). Si le visiteur coche la case « garder mes infos », on
 // conserve le MINIMUM dans la table cms_submissions (déjà lue par l'Admin,
 // GET /api/cms/submissions, Cloudflare Access + permission submissions.view) :
 // entreprise, courriel, archétype principal, date, et la mention
 // « Consentement : oui, le [date], source : Créateur de logo ».
 // Si la case n'est pas cochée, le client n'appelle JAMAIS cette route.
 // Route publique (pas d'authentification, comme /api/forms) : validation
 // stricte côté serveur, consentement obligatoire, taille plafonnée.
 // Les 9 réponses ouvertes ne sont JAMAIS envoyées ici.
 // ---------------------------------------------------------------------------
 if(request.method==='POST'&&url.pathname==='/api/cms/logo-lead'){
  let body;try{body=await request.json()}catch{return json({error:'Données invalides.'},400)}
  if(body?.consentement!==true&&body?.consentement!=='oui')return json({error:'Consentement requis pour garder le lead dans le CMS.'},403);
  const entreprise=String(body?.entreprise||'').trim().slice(0,160);
  const courriel=String(body?.courriel||'').trim().toLowerCase().slice(0,320);
  const archetype=String(body?.archetype||'').trim().slice(0,60);
  const archetypeSecondaire=String(body?.archetypeSecondaire||'').trim().slice(0,60);
  const secteur=String(body?.secteur||'').trim().slice(0,120);
  const clientele=String(body?.clientele||'').trim().slice(0,60);
  const dateConsentement=/^\d{4}-\d{2}-\d{2}$/.test(String(body?.dateConsentement||''))?String(body.dateConsentement):new Date().toISOString().slice(0,10);
  const ARCHETYPES=['innocent','sage','explorateur','rebelle','magicien','heros','amoureux','bouffon','homme-ordinaire','protecteur','souverain','createur'];
  if(!entreprise)return json({error:'Le nom de l’entreprise est requis.'},400);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(courriel))return json({error:'Adresse courriel invalide.'},400);
  if(!ARCHETYPES.includes(archetype))return json({error:'Archétype invalide.'},400);
  if(archetypeSecondaire&&!ARCHETYPES.includes(archetypeSecondaire))return json({error:'Archétype secondaire invalide.'},400);
  const message='Archétype principal : '+archetype+(archetypeSecondaire?' (secondaire : '+archetypeSecondaire+')':'')+'. Consentement : oui, le '+dateConsentement+', source : Créateur de logo. À recontacter au cas où.';
  const payload=JSON.stringify({consentement:'oui',date:dateConsentement,source:'createur-logo',entreprise,courriel,archetype,archetypeSecondaire,secteur,clientele});
  if(payload.length>4000)return json({error:'Données trop volumineuses.'},413);
  let result;
  try{
   result=await env.CMS_DB.prepare('INSERT INTO cms_submissions (form_type,name,email,company,phone,service,message,payload) VALUES (?,?,?,?,?,?,?,?)')
    .bind('createur-logo',entreprise,courriel,entreprise,'','Créateur de logo',message,payload).run();
  }catch{return json({error:'La table des soumissions n’est pas initialisée dans D1 (cms/schema.sql).',migration_required:true},503)}
  return json({ok:true,id:result.meta?.last_row_id});
 }

 if(url.pathname==='/api/cms/workshops'&&['GET','PATCH','POST'].includes(request.method)){
  const auth=await requireUser(request,env,request.method==='GET'?'cms.content.view':'cms.content.edit');
  if(auth.response)return auth.response;
  return workshopAdmin(request,env);
 }

 // Configuration des catalogues Heyzine (par organisation, publication opt-in).
 if(url.pathname==='/api/cms/heyzine-selection'&&['GET','POST'].includes(request.method)){
  const auth=await requireUser(request,env,request.method==='GET'?'cms.content.view':'cms.content.edit');
  if(auth.response)return auth.response;
  await env.CMS_DB.prepare(`CREATE TABLE IF NOT EXISTS heyzine_catalogue_selection (
    organization_id INTEGER NOT NULL, flipbook_id TEXT NOT NULL,
    title TEXT NOT NULL, url TEXT NOT NULL, thumbnail TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (organization_id,flipbook_id)
  )`).run();
  if(request.method==='GET'){
   const {results=[]}=await env.CMS_DB.prepare('SELECT flipbook_id,title,url,thumbnail,category,published FROM heyzine_catalogue_selection WHERE organization_id=? ORDER BY title').bind(auth.user.organization_id).all();
   return json({ok:true,selections:results});
  }
  let body;try{body=await request.json()}catch{return json({error:'Données JSON invalides.'},400)}
  const books=body?.catalogues;
  if(!Array.isArray(books)||books.length>500)return json({error:'Liste de catalogues invalide.'},400);
  const categories=new Set(['Vêtements','Produits promotionnels']);
  const seen=new Set(),queries=[];
  for(const book of books){
   const id=String(book.id||'').trim().slice(0,120);
   const category=String(book.category||'');
   const title=String(book.title||'').trim().slice(0,250);
   const urlValue=String(book.url||'').trim().slice(0,1500);
   const thumbnail=String(book.thumbnail||'').trim().slice(0,1500);
   if(!id||seen.has(id)||!categories.has(category)||!title)return json({error:'Catalogue ou catégorie invalide.'},400);
   seen.add(id);
   let uri;try{uri=new URL(urlValue)}catch{return json({error:'URL de catalogue invalide.'},400)}
   if(uri.protocol!=='https:'||!uri.hostname.endsWith('heyzine.com'))return json({error:'Les catalogues doivent pointer vers Heyzine.'},400);
   queries.push(env.CMS_DB.prepare(`INSERT INTO heyzine_catalogue_selection
    (organization_id,flipbook_id,title,url,thumbnail,category,published,updated_at)
    VALUES (?,?,?,?,?,?,1,CURRENT_TIMESTAMP)
    ON CONFLICT(organization_id,flipbook_id) DO UPDATE SET title=excluded.title,url=excluded.url,
    thumbnail=excluded.thumbnail,category=excluded.category,published=1,updated_at=CURRENT_TIMESTAMP`)
    .bind(auth.user.organization_id,id,title,urlValue,thumbnail,category));
  }
  // Une seule transaction : les catalogues absents de la sélection deviennent non publiés.
  await env.CMS_DB.batch([env.CMS_DB.prepare('UPDATE heyzine_catalogue_selection SET published=0,updated_at=CURRENT_TIMESTAMP WHERE organization_id=?').bind(auth.user.organization_id),...queries]);
  return json({ok:true,saved:books.length});
 }

 // Lecture sécurisée des flipbooks Heyzine; aucune publication automatique.
 if(url.pathname==='/api/cms/heyzine-flipbooks'&&request.method==='GET'){
  const auth=await requireUser(request,env,'cms.content.view');
  if(auth.response)return auth.response;
  if(!env.HEYZINE_API_KEY)return json({configured:false,error:'Ajoute HEYZINE_API_KEY aux secrets Cloudflare.'},503);
  try{
   const upstream=await fetch('https://heyzine.com/api1/flipbook-list',{headers:{Authorization:'Bearer '+env.HEYZINE_API_KEY,Accept:'application/json'},signal:AbortSignal.timeout(20000)});
   if(!upstream.ok)return json({configured:true,error:upstream.status===401||upstream.status===403?'Heyzine refuse la clé API.':'Heyzine retourne HTTP '+upstream.status},502);
   const books=await upstream.json();
   if(!Array.isArray(books))return json({configured:true,error:'Format de réponse Heyzine inattendu.'},502);
   return json({configured:true,flipbooks:books.slice(0,500).map(b=>({id:String(b.id||''),title:String(b.title||'Sans titre'),description:String(b.description||''),date:b.date||null,pages:Number(b.pages)||0,url:b.links?.custom||b.links?.base||'',thumbnail:b.links?.thumbnail||''})).filter(b=>/^https:\/\//.test(b.url))});
  }catch{return json({configured:true,error:'Impossible de joindre Heyzine pour le moment.'},502)}
 }

 if(url.pathname==='/api/cms/ss-styles'&&request.method==='GET'){
  const auth=await requireUser(request,env,'cms.content.view');if(auth.response)return auth.response;
  return searchSSStyles(request,env);
 }

 // Consultation S&S depuis le backend. Les clés restent dans les secrets Cloudflare.
 if(url.pathname==='/api/cms/ss-catalogue'&&request.method==='GET'){
  const auth=await requireUser(request,env,'cms.content.view');if(auth.response)return auth.response;
  const account=env.SS_ACCOUNT_NUMBER,apiKey=env.SS_API_KEY;
  if(!account||!apiKey)return json({configured:false,error:'Configure SS_ACCOUNT_NUMBER et SS_API_KEY dans les secrets du Worker evopme.'},503);
  const query=String(url.searchParams.get('q')||'').trim().toLowerCase();
  const styleId=Number(url.searchParams.get('styleId')||0);
  if((!Number.isSafeInteger(styleId)||styleId<1)&&query.length<2)return json({configured:true,products:[],hint:'Saisis au moins deux caractères pour rechercher.'});
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),25000);
  try{
   const response=await fetch('https://api-ca.ssactivewear.com/v2/products/',{headers:{authorization:'Basic '+btoa(account+':'+apiKey),accept:'application/json'},signal:controller.signal});
   if(!response.ok)return json({error:response.status===401||response.status===403?'Identifiants S&S refusés.':'Réponse S&S '+response.status},502);
   const raw=await response.json();
   if(!Array.isArray(raw))return json({error:'Réponse produits S&S invalide.'},502);
   const matches=raw.filter(p=>styleId>0?Number(p.styleID)===styleId:[p.sku,p.styleName,p.brandName,p.colorName,p.sizeName].some(v=>String(v||'').toLowerCase().includes(query)));
   const items=matches.slice(0,styleId>0?1500:250).map(p=>({
     sku:String(p.sku||''),styleId:Number(p.styleID)||0,name:[p.brandName,p.styleName].filter(Boolean).join(' '),color:String(p.colorName||''),size:String(p.sizeName||''),cost:Number(p.customerPrice)||0,retail:Number(p.retailPrice)||0
   }));
   return json({configured:true,products:items,matchLimit:styleId>0?1500:250,matchCount:matches.length,source:'S&S Canada',totalSource:raw.length});
  }catch(error){return json({error:'Connexion à S&S impossible. Vérifie les secrets et la disponibilité de l’API.'},502)}
  finally{clearTimeout(timeout)}
 }

 // Listes de prix internes : coûts et marges accessibles uniquement via Cloudflare Access.
 if(url.pathname==='/api/cms/pricing'&&['GET','POST','DELETE'].includes(request.method)){
  const auth=await requireUser(request,env,request.method==='GET'?'cms.content.view':'cms.content.edit');
  if(auth.response)return auth.response;
  await env.CMS_DB.prepare("CREATE TABLE IF NOT EXISTS internal_pricing_rules (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL, category TEXT NOT NULL, name TEXT NOT NULL, unit TEXT NOT NULL DEFAULT 'unité', min_qty INTEGER NOT NULL DEFAULT 1, cost_cents INTEGER NOT NULL DEFAULT 0, margin_percent REAL NOT NULL DEFAULT 30, price_cents INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
  const org=auth.user.organization_id;
  if(request.method==='GET'){
   const {results=[]}=await env.CMS_DB.prepare('SELECT id,category,name,unit,min_qty,cost_cents,margin_percent,price_cents,updated_at FROM internal_pricing_rules WHERE organization_id=? ORDER BY category,name,min_qty LIMIT 5000').bind(org).all();
   return json({ok:true,rules:results});
  }
  let body;try{body=await request.json()}catch{return json({error:'Données JSON invalides.'},400)}
  if(request.method==='DELETE'){
   const id=Number(body?.id);
   if(!Number.isSafeInteger(id)||id<1)return json({error:'Identifiant invalide.'},400);
   await env.CMS_DB.prepare('DELETE FROM internal_pricing_rules WHERE id=? AND organization_id=?').bind(id,org).run();
   return json({ok:true});
  }
  const p=body?.rule||{},id=Number(p.id||0);
  const category=String(p.category||'').trim().slice(0,80),name=String(p.name||'').trim().slice(0,180),unit=String(p.unit||'unité').trim().slice(0,30);
  const minQty=Number(p.min_qty),cost=Number(p.cost_cents),margin=Number(p.margin_percent);
  if(!category||!name||!unit||!Number.isSafeInteger(minQty)||minQty<1||minQty>1000000||!Number.isSafeInteger(cost)||cost<0||cost>100000000||!Number.isFinite(margin)||margin<0||margin>=100)return json({error:'Champs invalides. La marge doit être entre 0 et moins de 100 %.'},400);
  const fixed= p.fixed_price_cents===undefined||p.fixed_price_cents===null ? null : Number(p.fixed_price_cents);
  if(fixed!==null&&(!Number.isSafeInteger(fixed)||fixed<cost||fixed>1000000000))return json({error:'Prix fixe invalide : il doit couvrir le coût.'},400);
  const price=fixed===null?Math.ceil(cost/(1-margin/100)):fixed;
  const actualMargin=price?Math.round((price-cost)/price*100000)/1000:0;
  if(!Number.isSafeInteger(price)||price>1000000000)return json({error:'Prix trop élevé.'},400);
  if(id){
   if(!Number.isSafeInteger(id)||id<1)return json({error:'Identifiant invalide.'},400);
   const result=await env.CMS_DB.prepare('UPDATE internal_pricing_rules SET category=?,name=?,unit=?,min_qty=?,cost_cents=?,margin_percent=?,price_cents=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND organization_id=?').bind(category,name,unit,minQty,cost,actualMargin,price,id,org).run();
   if(!result.meta?.changes)return json({error:'Tarif introuvable.'},404);
   return json({ok:true,id,price_cents:price});
  }
  const result=await env.CMS_DB.prepare('INSERT INTO internal_pricing_rules (organization_id,category,name,unit,min_qty,cost_cents,margin_percent,price_cents) VALUES (?,?,?,?,?,?,?,?)').bind(org,category,name,unit,minQty,cost,actualMargin,price).run();
  return json({ok:true,id:result.meta?.last_row_id,price_cents:price});
 }

 // Tableau design — suivi des commandes clients (Kanban) : Soumission,
 // projet, Non débuté, En impression, En conception, En livraison. Remplace
 // le papier : chaque carte est une commande client (nom, courriel,
 // téléphone, description, date). Une commande commence en « Soumission »,
 // puis avance d'étape en étape jusqu'à « En livraison ».
 // Table design_board_cards créée par cms/schema.sql (migrations manuelles,
 // voir migrations/20261116-design-board-cards.sql puis
 // migrations/20261117-design-board-soumission.sql pour la colonne
 // « Soumission »). Si la table n'existe pas encore,
 // on renvoie 503 migration_required : le panneau affiche un message clair au
 // lieu de casser. Pas d'auto-création ici : la migration reste la source de
 // vérité (leçon ÉVOOT : ne jamais dépendre d'une table non migrée).
 if(url.pathname==='/api/cms/design-board'&&['GET','POST','DELETE'].includes(request.method)){
  const auth=await requireUser(request,env,request.method==='GET'?'cms.content.view':'cms.content.edit');
  if(auth.response)return auth.response;
  const org=auth.user.organization_id;
  const STATUSES=['Soumission','projet','Non débuté','En impression','En conception','En livraison'];
  const missingTable=e=>/no such table/i.test(String(e?.message||e));
  const missingColumn=e=>/no such column/i.test(String(e?.message||e));
  const migrationError=()=>json({error:'La table du tableau design n’est pas encore créée dans D1 (cms/schema.sql).',migration_required:true},503);
  const notesMigrationError=()=>json({error:'Le tableau design n’est pas encore à jour dans D1. Applique migrations/20261116-design-board-notes-images.sql avec wrangler, puis recharge la page.',migration_required:true},503);
  if(request.method==='GET'){
   let results;
   try{
    ({results=[]}=await env.CMS_DB.prepare("SELECT id,client,email,phone,description,order_date,status,position,image_url,created_at FROM design_board_cards WHERE organization_id=? ORDER BY CASE status WHEN 'Soumission' THEN 0 WHEN 'projet' THEN 1 WHEN 'Non débuté' THEN 2 WHEN 'En impression' THEN 3 WHEN 'En conception' THEN 4 WHEN 'En livraison' THEN 5 ELSE 6 END, position, id").bind(org).all());
   }catch(e){if(missingTable(e))return migrationError();if(missingColumn(e))return notesMigrationError();throw e}
   // Notes : table absente = migration des notes non appliquée, on renvoie
   // les cartes sans notes plutôt que de casser le tableau.
   let notes=[];
   try{
    ({results:notes}=await env.CMS_DB.prepare('SELECT id,card_id,note,created_at FROM design_board_notes WHERE organization_id=? ORDER BY card_id,created_at,id').bind(org).all());
   }catch(e){if(!missingTable(e))throw e}
   const byCard=new Map();
   for(const n of notes){if(!byCard.has(n.card_id))byCard.set(n.card_id,[]);byCard.get(n.card_id).push({id:n.id,note:n.note,created_at:n.created_at})}
   return json({ok:true,cards:results.map(c=>({...c,notes:byCard.get(c.id)||[]}))});
  }
  let body;try{body=await request.json()}catch{return json({error:'Données JSON invalides.'},400)}
  if(request.method==='DELETE'){
   const id=Number(body?.id);
   if(!Number.isSafeInteger(id)||id<1)return json({error:'Identifiant invalide.'},400);
   try{
    await env.CMS_DB.prepare('DELETE FROM design_board_cards WHERE id=? AND organization_id=?').bind(id,org).run();
    // Les notes partent avec la carte (cascade explicite ; la FK en base
    // est un filet de plus, D1 n'active pas toujours foreign_keys).
    try{await env.CMS_DB.prepare('DELETE FROM design_board_notes WHERE card_id=? AND organization_id=?').bind(id,org).run()}catch(e){if(!missingTable(e))throw e}
   }catch(e){if(missingTable(e))return migrationError();throw e}
   return json({ok:true});
  }
  const c=body?.card||{},id=Number(c.id||0);
  const client=String(c.client||'').trim().slice(0,160);
  const email=String(c.email||'').trim().toLowerCase().slice(0,320);
  const phone=String(c.phone||'').trim().slice(0,35);
  const description=String(c.description||'').trim().slice(0,2000);
  const orderDate=/^\d{4}-\d{2}-\d{2}$/.test(String(c.order_date||''))?String(c.order_date):new Date().toISOString().slice(0,10);
  const status=String(c.status||'Soumission');
  // Image : vide accepté, sinon lien /media/ (R2) ou URL http(s) complète.
  const rawImage=String(c.image_url||'').trim().slice(0,1000);
  const imageUrl=!rawImage?'':(rawImage.startsWith('/media/')||/^https?:\/\/[^\s]+$/.test(rawImage))?rawImage:null;
  if(!client||!description||!STATUSES.includes(status))return json({error:'Nom du client, description et colonne valides requis.'},400);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return json({error:'Adresse courriel invalide.'},400);
  if(imageUrl===null)return json({error:'Lien d’image invalide.'},400);
  try{
   let position=0;
   if(id){
    if(!Number.isSafeInteger(id)||id<1)return json({error:'Identifiant invalide.'},400);
    const current=await env.CMS_DB.prepare('SELECT status,position FROM design_board_cards WHERE id=? AND organization_id=?').bind(id,org).first();
    if(!current)return json({error:'Commande introuvable.'},404);
    position=current.position;
    if(current.status!==status){
     const next=await env.CMS_DB.prepare('SELECT COALESCE(MAX(position),-1)+1 AS next FROM design_board_cards WHERE organization_id=? AND status=?').bind(org,status).first();
     position=next?.next??0;
    }
    const result=await env.CMS_DB.prepare('UPDATE design_board_cards SET client=?,email=?,phone=?,description=?,order_date=?,status=?,position=?,image_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND organization_id=?').bind(client,email,phone,description,orderDate,status,position,imageUrl,id,org).run();
    if(!result.meta?.changes)return json({error:'Commande introuvable.'},404);
    return json({ok:true,id});
   }
   const next=await env.CMS_DB.prepare('SELECT COALESCE(MAX(position),-1)+1 AS next FROM design_board_cards WHERE organization_id=? AND status=?').bind(org,status).first();
   position=next?.next??0;
   const result=await env.CMS_DB.prepare('INSERT INTO design_board_cards (organization_id,client,email,phone,description,order_date,status,position,image_url) VALUES (?,?,?,?,?,?,?,?,?)').bind(org,client,email,phone,description,orderDate,status,position,imageUrl).run();
   return json({ok:true,id:result.meta?.last_row_id});
  }catch(e){if(missingTable(e))return migrationError();if(missingColumn(e))return notesMigrationError();throw e}
 }

 // Notes du tableau design : plusieurs notes horodatées par carte.
 // Table design_board_notes (voir migrations/20261116-design-board-notes-images.sql).
 if(url.pathname==='/api/cms/design-board-notes'&&['POST','DELETE'].includes(request.method)){
  const auth=await requireUser(request,env,'cms.content.edit');
  if(auth.response)return auth.response;
  const org=auth.user.organization_id;
  const missingTable=e=>/no such table/i.test(String(e?.message||e));
  const migrationError=()=>json({error:'La table des notes du tableau design n’est pas encore créée dans D1. Applique migrations/20261116-design-board-notes-images.sql avec wrangler, puis recharge la page.',migration_required:true},503);
  let body;try{body=await request.json()}catch{return json({error:'Données JSON invalides.'},400)}
  if(request.method==='DELETE'){
   const id=Number(body?.id);
   if(!Number.isSafeInteger(id)||id<1)return json({error:'Identifiant invalide.'},400);
   try{
    const row=await env.CMS_DB.prepare('SELECT id FROM design_board_notes WHERE id=? AND organization_id=?').bind(id,org).first();
    if(!row)return json({error:'Note introuvable.'},404);
    await env.CMS_DB.prepare('DELETE FROM design_board_notes WHERE id=?').bind(id).run();
   }catch(e){if(missingTable(e))return migrationError();throw e}
   return json({ok:true});
  }
  const cardId=Number(body?.card_id||0);
  const note=String(body?.note||'').trim().slice(0,1000);
  if(!Number.isSafeInteger(cardId)||cardId<1)return json({error:'Commande introuvable.'},400);
  if(!note)return json({error:'La note est vide.'},400);
  try{
   const card=await env.CMS_DB.prepare('SELECT id FROM design_board_cards WHERE id=? AND organization_id=?').bind(cardId,org).first();
   if(!card)return json({error:'Commande introuvable.'},404);
   const result=await env.CMS_DB.prepare('INSERT INTO design_board_notes (card_id,organization_id,note) VALUES (?,?,?)').bind(cardId,org,note).run();
   const row=await env.CMS_DB.prepare('SELECT id,note,created_at FROM design_board_notes WHERE id=?').bind(result.meta?.last_row_id).first();
   return json({ok:true,id:result.meta?.last_row_id,note:row?.note||note,created_at:row?.created_at||null});
  }catch(e){if(missingTable(e))return migrationError();throw e}
 }

 // Image d'une carte du tableau design (téléversement R2). Réutilise le même
 // stockage que /api/cms/media (bucket CMS_MEDIA, servi en /media/...),
 // mais sans site : clé design-board/{organisation}/{uuid}.{ext}, permission
 // cms.content.edit comme le reste du tableau. Si R2 n'est pas lié au Worker,
 // 503 clair ; le champ URL reste utilisable dans ce cas.
 if(request.method==='POST'&&url.pathname==='/api/cms/design-board-image'){
  const auth=await requireUser(request,env,'cms.content.edit');
  if(auth.response)return auth.response;
  const org=auth.user.organization_id;
  const missingTable=e=>/no such table/i.test(String(e?.message||e));
  const missingColumn=e=>/no such column/i.test(String(e?.message||e));
  const migrationError=()=>json({error:'La colonne image du tableau design n’existe pas encore dans D1. Applique migrations/20261116-design-board-notes-images.sql avec wrangler, puis recharge la page.',migration_required:true},503);
  if(!env.CMS_MEDIA)return json({error:'Le stockage d’images R2 n’est pas encore lié au Worker.'},503);
  let data;try{data=await request.formData()}catch{return json({error:'Téléversement invalide.'},400)}
  const cardId=Number(data.get('card_id')||0);
  if(!Number.isSafeInteger(cardId)||cardId<1)return json({error:'Commande introuvable.'},400);
  const file=data.get('file');
  if(!(file instanceof File)||!file.size)return json({error:'Choisis une image à téléverser.'},400);
  const allowed={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/avif':'avif'};
  const ext=allowed[file.type];
  if(!ext)return json({error:'Format non accepté. Utilise JPG, PNG, WebP, GIF ou AVIF.'},400);
  if(file.size>8*1024*1024)return json({error:'Image trop lourde. Maximum 8 Mo.'},413);
  try{
   // On lit image_url ici pour que l'erreur « colonne manquante » sorte
   // avant le téléversement (pas d'objet orphelin dans R2).
   const card=await env.CMS_DB.prepare('SELECT id,image_url FROM design_board_cards WHERE id=? AND organization_id=?').bind(cardId,org).first();
   if(!card)return json({error:'Commande introuvable.'},404);
   const key=`design-board/${org}/${crypto.randomUUID()}.${ext}`;
   await env.CMS_MEDIA.put(key,file.stream(),{httpMetadata:{contentType:file.type,cacheControl:'public, max-age=31536000, immutable'},customMetadata:{originalName:file.name||'image',organizationId:String(org)}});
   const publicPath='/media/'+key.split('/').map(encodeURIComponent).join('/');
   await env.CMS_DB.prepare('UPDATE design_board_cards SET image_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND organization_id=?').bind(publicPath,cardId,org).run();
   return json({ok:true,url:publicPath});
  }catch(e){if(missingTable(e))return migrationError();if(missingColumn(e))return migrationError();throw e}
 }

 // Catalogue interne indépendant de S&S. Protégé par Cloudflare Access et les permissions CMS.
 // Paliers de prix propres à chaque produit, sans données fournisseur présumées.
 if(url.pathname==='/api/cms/catalogue-prices'&&['GET','PUT'].includes(request.method)){
  const auth=await requireUser(request,env,request.method==='GET'?'cms.content.view':'cms.content.edit');
  if(auth.response)return auth.response;
  await env.CMS_DB.prepare("CREATE TABLE IF NOT EXISTS internal_catalogue_price_tiers (organization_id INTEGER NOT NULL, product_id INTEGER NOT NULL, min_qty INTEGER NOT NULL, price_cents INTEGER NOT NULL, PRIMARY KEY (organization_id,product_id,min_qty))").run();
  const org=auth.user.organization_id;
  if(request.method==='GET'){
   const productId=Number(url.searchParams.get('product_id'));
   if(!Number.isSafeInteger(productId)||productId<1)return json({error:'Produit invalide.'},400);
   const product=await env.CMS_DB.prepare('SELECT id FROM internal_catalogue WHERE id=? AND organization_id=?').bind(productId,org).first();
   if(!product)return json({error:'Produit introuvable.'},404);
   const {results=[]}=await env.CMS_DB.prepare('SELECT min_qty,price_cents FROM internal_catalogue_price_tiers WHERE organization_id=? AND product_id=? ORDER BY min_qty').bind(org,productId).all();
   return json({ok:true,tiers:results});
  }
  let body;try{body=await request.json()}catch{return json({error:'Données invalides.'},400)}
  const productId=Number(body.product_id),tiers=body.tiers;
  if(!Number.isSafeInteger(productId)||productId<1||!Array.isArray(tiers)||tiers.length>20)return json({error:'Paliers invalides.'},400);
  const product=await env.CMS_DB.prepare('SELECT id FROM internal_catalogue WHERE id=? AND organization_id=?').bind(productId,org).first();
  if(!product)return json({error:'Produit introuvable.'},404);
  const seen=new Set();
  for(const t of tiers){
   if(!Number.isSafeInteger(t.min_qty)||t.min_qty<1||t.min_qty>100000000||!Number.isSafeInteger(t.price_cents)||t.price_cents<0||t.price_cents>1000000000||seen.has(t.min_qty))return json({error:'Quantités ou prix invalides.'},400);
   seen.add(t.min_qty);
  }
  const statements=[env.CMS_DB.prepare('DELETE FROM internal_catalogue_price_tiers WHERE organization_id=? AND product_id=?').bind(org,productId),...tiers.map(t=>env.CMS_DB.prepare('INSERT INTO internal_catalogue_price_tiers (organization_id,product_id,min_qty,price_cents) VALUES (?,?,?,?)').bind(org,productId,t.min_qty,t.price_cents))];
  await env.CMS_DB.batch(statements);
  return json({ok:true});
 }
 if(url.pathname==='/api/cms/catalogue'&&['GET','POST','DELETE'].includes(request.method)){
  const auth=await requireUser(request,env,request.method==='GET'?'cms.content.view':'cms.content.edit');
  if(auth.response)return auth.response;
  await env.CMS_DB.prepare("CREATE TABLE IF NOT EXISTS internal_catalogue (id INTEGER PRIMARY KEY AUTOINCREMENT, organization_id INTEGER NOT NULL, sku TEXT NOT NULL DEFAULT '', name TEXT NOT NULL, category TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', image_url TEXT NOT NULL DEFAULT '', cost_cents INTEGER NOT NULL DEFAULT 0, price_cents INTEGER NOT NULL DEFAULT 0, stock INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
  const org=auth.user.organization_id;
  if(request.method==='GET'){
   const {results=[]}=await env.CMS_DB.prepare('SELECT id,sku,name,category,description,image_url,cost_cents,price_cents,stock,active,updated_at FROM internal_catalogue WHERE organization_id=? ORDER BY name COLLATE NOCASE,id DESC LIMIT 1000').bind(org).all();
   return json({ok:true,products:results});
  }
  let body;try{body=await request.json()}catch{return json({error:'Données invalides.'},400)}
  if(request.method==='DELETE'){
   const id=Number(body?.id);if(!Number.isSafeInteger(id)||id<1)return json({error:'Identifiant invalide.'},400);
   await env.CMS_DB.prepare('DELETE FROM internal_catalogue WHERE id=? AND organization_id=?').bind(id,org).run();
   return json({ok:true});
  }
  const p=body?.product||{},id=Number(p.id||0),name=String(p.name||'').trim().slice(0,180);
  if(!name)return json({error:'Le nom du produit est requis.'},400);
  const cents=value=>{const n=Number(value);return Number.isFinite(n)&&n>=0&&n<=10000000&&Number.isInteger(n)?n:null};
  const cost=cents(p.cost_cents??0),price=cents(p.price_cents??0),stock=Number(p.stock??0);
  if(cost===null||price===null||!Number.isSafeInteger(stock)||stock<0||stock>100000000)return json({error:'Prix ou quantité invalide.'},400);
  const fields=[String(p.sku||'').trim().slice(0,100),name,String(p.category||'').trim().slice(0,120),String(p.description||'').trim().slice(0,3000),String(p.image_url||'').trim().slice(0,1000),cost,price,stock,p.active===false?0:1];
  if(id){
   if(!Number.isSafeInteger(id)||id<1)return json({error:'Identifiant invalide.'},400);
   const result=await env.CMS_DB.prepare('UPDATE internal_catalogue SET sku=?,name=?,category=?,description=?,image_url=?,cost_cents=?,price_cents=?,stock=?,active=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND organization_id=?').bind(...fields,id,org).run();
   if(!result.meta?.changes)return json({error:'Produit introuvable.'},404);
   return json({ok:true,id});
  }
  const result=await env.CMS_DB.prepare('INSERT INTO internal_catalogue (sku,name,category,description,image_url,cost_cents,price_cents,stock,active,organization_id) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(...fields,org).run();
  return json({ok:true,id:result.meta?.last_row_id});
 }

 if(request.method==='GET'&&url.pathname==='/api/cms/me'){
  const auth=await requireUser(request,env); if(auth.response)return auth.response;
  return json({ok:true,user:auth.user});
 }
 if(request.method==='GET'&&url.pathname==='/api/cms/content'){
  const auth=await requireUser(request,env,'cms.content.view'); if(auth.response)return auth.response;
  const {results=[]}=await env.CMS_DB.prepare('SELECT key,value,type,updated_at FROM cms_content ORDER BY key').all();
  return json({ok:true,user:auth.user,content:Object.fromEntries(results.map(r=>[r.key,r]))});
 }
 if(request.method==='PUT'&&url.pathname==='/api/cms/content'){
  const auth=await requireUser(request,env,'cms.content.edit'); if(auth.response)return auth.response;
  let body;try{body=await request.json()}catch{return json({error:'Données invalides.'},400)}
  const entries=Object.entries(body?.content||{}).filter(([key])=>allowedKeys.has(key));
  if(!entries.length)return json({error:'Aucun champ CMS autorisé à enregistrer.'},400);
  const readValue=item=>String(typeof item==='object'&&item!==null?item.value:item??'').trim();
  if(entries.some(([key,item])=>{
   if(!accueilPhotoKeys.has(key))return false;
   const value=readValue(item);
   return value&&!/^\/media\/sites\/\d+\/home\/[a-f0-9-]{36}\.(jpg|png|webp|gif|avif)$/.test(value);
  }))return json({error:'Une photo de l’accueil doit être téléversée depuis cette page.'},400);
  const statements=entries.map(([key,item])=>{
   const value=String(typeof item==='object'&&item!==null?item.value:item??'').trim();
   const type=String(typeof item==='object'&&item!==null?item.type:'text');
   return env.CMS_DB.prepare("INSERT INTO cms_content (key,value,type,updated_at) VALUES (?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,type=excluded.type,updated_at=CURRENT_TIMESTAMP").bind(key,value,type);
  });
  await env.CMS_DB.batch(statements); return json({ok:true,saved:statements.length});
 }
 if(request.method==='GET'&&url.pathname==='/api/cms/sites'){
  const auth=await requireUser(request,env,'cms.content.view'); if(auth.response)return auth.response;
  let results=[];
  if(auth.user.role==='super_admin'){
   ({results=[]}=await env.CMS_DB.prepare('SELECT s.id,s.organization_id,o.name organization_name,s.slug,s.name,s.hostname,s.theme_key,s.status,s.settings,s.created_at,s.updated_at FROM sites s JOIN organizations o ON o.id=s.organization_id ORDER BY o.name,s.id').all());
  }else{
   ({results=[]}=await env.CMS_DB.prepare('SELECT s.id,s.organization_id,o.name organization_name,s.slug,s.name,s.hostname,s.theme_key,s.status,s.settings,s.created_at,s.updated_at FROM sites s JOIN organizations o ON o.id=s.organization_id WHERE s.organization_id=? ORDER BY s.id').bind(auth.user.organization_id).all());
  }
  return json({ok:true,sites:results});
 }
 async function managedSite(auth,requestedId){
  const id=Number(requestedId||0);
  if(auth.user.role==='super_admin'&&id)return env.CMS_DB.prepare('SELECT id,organization_id,name,hostname,theme_key FROM sites WHERE id=?').bind(id).first();
  if(id)return env.CMS_DB.prepare('SELECT id,organization_id,name,hostname,theme_key FROM sites WHERE id=? AND organization_id=?').bind(id,auth.user.organization_id).first();
  return env.CMS_DB.prepare('SELECT id,organization_id,name,hostname,theme_key FROM sites WHERE organization_id=? ORDER BY id LIMIT 1').bind(auth.user.organization_id).first();
 }
 if(request.method==='GET'&&url.pathname==='/api/cms/popups'){
  const auth=await requireUser(request,env,'cms.content.view'); if(auth.response)return auth.response;
  const site=await managedSite(auth,url.searchParams.get('site_id'));
  if(!site)return json({ok:true,popups:[]});
  const {results=[]}=await env.CMS_DB.prepare('SELECT * FROM site_popups WHERE site_id=? ORDER BY id DESC').bind(site.id).all();
  return json({ok:true,site,popups:results});
 }
 if(request.method==='PUT'&&url.pathname==='/api/cms/popups'){
  const auth=await requireUser(request,env,'cms.content.edit'); if(auth.response)return auth.response;
  let body;try{body=await request.json()}catch{return json({error:'Données invalides.'},400)}
  const p=body?.popup||{};
  const site=await managedSite(auth,p.site_id);
  if(!site)return json({error:'Site introuvable ou non autorisé.'},404);
  const id=Number(p.id||0);
  const style=['info','promo','important'].includes(p.style)?p.style:'info';
  const vals=[String(p.name||'Pop-up').trim(),String(p.title||'').trim(),String(p.body||'').trim(),String(p.image_url||'').trim(),String(p.button_label||'').trim(),String(p.button_url||'').trim(),style,p.enabled?1:0,p.dismissible===false?0:1,Math.max(0,Number(p.delay_seconds)||0),Math.max(0,Number(p.frequency_days)||0),p.starts_at||null,p.ends_at||null,['all','desktop','mobile'].includes(p.audience)?p.audience:'all'];
  if(id){
   const owned=await env.CMS_DB.prepare('SELECT id FROM site_popups WHERE id=? AND site_id=?').bind(id,site.id).first();
   if(!owned)return json({error:'Pop-up introuvable.'},404);
   await env.CMS_DB.prepare('UPDATE site_popups SET name=?,title=?,body=?,image_url=?,button_label=?,button_url=?,style=?,enabled=?,dismissible=?,delay_seconds=?,frequency_days=?,starts_at=?,ends_at=?,audience=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(...vals,id).run();
   return json({ok:true,id});
  }
  const result=await env.CMS_DB.prepare('INSERT INTO site_popups (site_id,name,title,body,image_url,button_label,button_url,style,enabled,dismissible,delay_seconds,frequency_days,starts_at,ends_at,audience) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(site.id,...vals).run();
  return json({ok:true,id:result.meta?.last_row_id});
 }
 if(request.method==='DELETE'&&url.pathname==='/api/cms/popups'){
  const auth=await requireUser(request,env,'cms.content.edit'); if(auth.response)return auth.response;
  let body;try{body=await request.json()}catch{return json({error:'Données invalides.'},400)}
  const id=Number(body?.id||0); if(!id)return json({error:'Identifiant du pop-up manquant.'},400);
  const popup=await env.CMS_DB.prepare('SELECT p.id,p.site_id,s.organization_id FROM site_popups p JOIN sites s ON s.id=p.site_id WHERE p.id=?').bind(id).first();
  if(!popup)return json({error:'Pop-up introuvable.'},404);
  if(auth.user.role!=='super_admin'&&popup.organization_id!==auth.user.organization_id)return json({error:'Permission insuffisante.'},403);
  await env.CMS_DB.prepare('DELETE FROM site_popups WHERE id=?').bind(id).run();
  return json({ok:true});
 }
 if(request.method==='POST'&&url.pathname==='/api/cms/media'){
  const auth=await requireUser(request,env,'cms.media.upload'); if(auth.response)return auth.response;
  if(!env.CMS_MEDIA)return json({error:'Le stockage d’images R2 n’est pas encore lié au Worker.'},503);
  let data;try{data=await request.formData()}catch{return json({error:'Téléversement invalide.'},400)}
  const site=await managedSite(auth,data.get('site_id'));
  if(!site)return json({error:'Site introuvable ou non autorisé.'},404);
  const file=data.get('file');
  if(!(file instanceof File)||!file.size)return json({error:'Choisis une image à téléverser.'},400);
  const allowed={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/avif':'avif'};
  const ext=allowed[file.type];
  if(!ext)return json({error:'Format non accepté. Utilise JPG, PNG, WebP, GIF ou AVIF.'},400);
  if(file.size>8*1024*1024)return json({error:'Image trop lourde. Maximum 8 Mo.'},413);
  const folder=data.get('purpose')==='home'?'home':'popups';
  const key=`sites/${site.id}/${folder}/${crypto.randomUUID()}.${ext}`;
  await env.CMS_MEDIA.put(key,file.stream(),{httpMetadata:{contentType:file.type,cacheControl:'public, max-age=31536000, immutable'},customMetadata:{originalName:file.name||'image',siteId:String(site.id)}});
  const publicPath='/media/'+key.split('/').map(encodeURIComponent).join('/');
  return json({ok:true,url:publicPath,key});
 }
 if(request.method==='GET'&&url.pathname==='/api/cms/invoice-payments'){
  const auth=await requireUser(request,env,'payments.manage'); if(auth.response)return auth.response;
  const site=await managedSite(auth,url.searchParams.get('site_id'));
  if(!site)return json({ok:true,payments:[]});
  let results=[];
  try{
   ({results=[]}=await env.CMS_DB.prepare('SELECT id,site_id,invoice_number,client_name,client_email,amount_cents,currency,description,due_date,status,token,stripe_checkout_session_id,stripe_payment_intent_id,paid_at,created_at,updated_at FROM invoice_payment_requests WHERE site_id=? ORDER BY id DESC LIMIT 200').bind(site.id).all());
  }catch{return json({ok:true,site,payments:[],migration_required:true})}
  return json({ok:true,site,payments:results});
 }
 if(request.method==='POST'&&url.pathname==='/api/cms/invoice-payments'){
  const auth=await requireUser(request,env,'payments.manage'); if(auth.response)return auth.response;
  let body;try{body=await request.json()}catch{return json({error:'Données invalides.'},400)}
  const p=body?.payment||{};
  const site=await managedSite(auth,p.site_id);
  if(!site)return json({error:'Site introuvable ou non autorisé.'},404);
  const invoiceNumber=String(p.invoice_number||'').trim().slice(0,100);
  const clientName=String(p.client_name||'').trim().slice(0,160);
  const clientEmail=String(p.client_email||'').trim().toLowerCase().slice(0,320);
  const amountCents=Number(p.amount_cents||0);
  const description=String(p.description||'').trim().slice(0,500);
  const dueDate=/^\d{4}-\d{2}-\d{2}$/.test(String(p.due_date||''))?String(p.due_date):null;
  if(!invoiceNumber)return json({error:'Le numéro de facture est requis.'},400);
  if(!Number.isInteger(amountCents)||amountCents<=0||amountCents>999999999)return json({error:'Montant invalide.'},400);
  if(clientEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail))return json({error:'Adresse courriel invalide.'},400);
  const token=(crypto.randomUUID()+crypto.randomUUID()).replaceAll('-','');
  let result;
  try{
   result=await env.CMS_DB.prepare("INSERT INTO invoice_payment_requests (site_id,invoice_number,client_name,client_email,amount_cents,currency,description,due_date,token,status) VALUES (?,?,?,?,?,'cad',?,?,?,'pending')").bind(site.id,invoiceNumber,clientName,clientEmail,amountCents,description,dueDate,token).run();
  }catch{return json({error:'Le module Paiements doit d’abord être initialisé dans D1.'},503)}
  const host=site.hostname?('https://'+site.hostname):new URL(request.url).origin;
  return json({ok:true,id:result.meta?.last_row_id,token,payment_url:`${host}/paiement.html?token=${token}`});
 }
 if(request.method==='DELETE'&&url.pathname==='/api/cms/invoice-payments'){
  const auth=await requireUser(request,env,'payments.manage'); if(auth.response)return auth.response;
  let body;try{body=await request.json()}catch{return json({error:'Données invalides.'},400)}
  const id=Number(body?.id||0); if(!id)return json({error:'Identifiant manquant.'},400);
  const row=await env.CMS_DB.prepare('SELECT ip.id,ip.status,s.organization_id FROM invoice_payment_requests ip JOIN sites s ON s.id=ip.site_id WHERE ip.id=?').bind(id).first();
  if(!row)return json({error:'Demande de paiement introuvable.'},404);
  if(auth.user.role!=='super_admin'&&row.organization_id!==auth.user.organization_id)return json({error:'Permission insuffisante.'},403);
  if(row.status==='paid')return json({error:'Un paiement confirmé ne peut pas être désactivé.'},409);
  await env.CMS_DB.prepare("UPDATE invoice_payment_requests SET status='cancelled',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
  return json({ok:true});
 }
 if(request.method==='GET'&&url.pathname==='/api/cms/submissions'){
  const auth=await requireUser(request,env,'submissions.view'); if(auth.response)return auth.response;
  const {results=[]}=await env.CMS_DB.prepare('SELECT id,form_type,name,email,company,phone,service,message,created_at FROM cms_submissions ORDER BY id DESC LIMIT 100').all();
  return json({ok:true,submissions:results});
 }
 return json({error:'Méthode non permise.'},405);
}

export async function saveSubmission(env,data){
 if(!env.CMS_DB)return;
 const get=k=>String(data.get(k)||'').trim();
 const payload={}; for(const [k,v] of data.entries()){if(!(v instanceof File))payload[k]=String(v)}
 await env.CMS_DB.prepare('INSERT INTO cms_submissions (form_type,name,email,company,phone,service,message,payload) VALUES (?,?,?,?,?,?,?,?)')
 .bind(get('form_type')||'contact',get('nom'),get('courriel'),get('entreprise'),get('telephone'),get('service'),get('message'),JSON.stringify(payload)).run();
}
