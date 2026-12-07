(()=>{const safeUrl=(value,image=false)=>{if(!value)return'';try{const u=new URL(value,location.origin);if(!['http:','https:'].includes(u.protocol)&&!( !image&&['mailto:','tel:'].includes(u.protocol)))return'';return u.href}catch{return''}};const style=document.createElement('style');style.textContent='.evopme-popup-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:99998;display:grid;place-items:center;padding:20px}.evopme-popup{position:relative;max-width:620px;width:min(100%,620px);background:#111;color:#fff;border:1px solid #333;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.45)}.evopme-popup[data-style="promo"]{border-color:#f7941d}.evopme-popup[data-style="important"]{border-width:2px}.evopme-popup img{display:block;width:100%;max-height:310px;object-fit:cover}.evopme-popup-content{padding:28px}.evopme-popup h2{margin:0 0 12px;font-size:clamp(26px,5vw,44px);line-height:.98}.evopme-popup p{margin:0 0 20px;line-height:1.55;color:#ddd}.evopme-popup a{display:inline-block;background:#f7941d;color:#111;text-decoration:none;font-weight:900;padding:13px 18px;border-radius:999px}.evopme-popup-close{position:absolute;right:12px;top:12px;width:38px;height:38px;border-radius:50%;border:1px solid #555;background:#111;color:#fff;font-size:22px;cursor:pointer;z-index:2}';document.head.appendChild(style);function showPopup(p){if(!p)return;const mobile=matchMedia('(max-width: 767px)').matches;if(p.audience==='mobile'&&!mobile)return;if(p.audience==='desktop'&&mobile)return;const key='evopme-popup-'+p.id;const days=Number(p.frequency_days)||0;if(days>0){const last=Number(localStorage.getItem(key)||0);if(last&&Date.now()-last<days*86400000)return}const back=document.createElement('div');back.className='evopme-popup-backdrop';const card=document.createElement('section');card.className='evopme-popup';card.dataset.style=p.style||'info';card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');if(p.title)card.setAttribute('aria-label',p.title);const close=()=>{back.remove();if(days>0)localStorage.setItem(key,String(Date.now()))};if(Number(p.dismissible)){const b=document.createElement('button');b.className='evopme-popup-close';b.type='button';b.setAttribute('aria-label','Fermer');b.textContent='×';b.addEventListener('click',close);card.appendChild(b);back.addEventListener('click',e=>{if(e.target===back)close()})}const imgUrl=safeUrl(p.image_url,true);if(imgUrl){const img=document.createElement('img');img.src=imgUrl;img.alt='';card.appendChild(img)}const content=document.createElement('div');content.className='evopme-popup-content';if(p.title){const h=document.createElement('h2');h.textContent=p.title;content.appendChild(h)}if(p.body){const body=document.createElement('p');body.textContent=p.body;content.appendChild(body)}const buttonUrl=safeUrl(p.button_url,false);if(p.button_label&&buttonUrl){const a=document.createElement('a');a.textContent=p.button_label;a.href=buttonUrl;content.appendChild(a)}card.appendChild(content);back.appendChild(card);document.body.appendChild(back)}function accueilPhotos(content){
 document.querySelectorAll('[data-accueil-photo]').forEach(slot=>{
  const key=slot.dataset.accueilPhoto;
  const path=content[key+'.image']?.value;
  if(typeof path==='string'&&!path.trim()){
   slot.replaceChildren();slot.setAttribute('aria-hidden','true');return;
  }
  if(typeof path!=='string'||!/^\/media\/sites\/\d+\/home\/[a-f0-9-]{36}\.(jpg|png|webp|gif|avif)$/.test(path))return;
  const current=slot.querySelector('img');
  if(current?.getAttribute('src')===path){
   if(typeof content[key+'.alt']?.value==='string')current.alt=content[key+'.alt'].value;
   slot.removeAttribute('aria-hidden');
   return;
  }
  const img=document.createElement('img'); img.alt=content[key+'.alt']?.value||'';
  img.decoding='async';
  img.loading=key==='home.showcase.main'?'eager':'lazy';
  if(key==='home.showcase.main')img.fetchPriority='high';
  img.addEventListener('load',()=>{slot.replaceChildren(img);slot.removeAttribute('aria-hidden');},{once:true});
  img.src=path;
 });
}
const accueilTrack=document.querySelector('[data-accueil-track]'),accueilPause=document.querySelector('[data-accueil-pause]');
if(accueilTrack&&accueilPause){
 accueilTrack.classList.add('accueil-animating');
 accueilPause.addEventListener('click',()=>{
  const paused=accueilTrack.classList.toggle('accueil-paused');
  accueilPause.setAttribute('aria-pressed',String(paused));
  accueilPause.textContent=paused?'Reprendre':'Pause';
 });
}
async function load(){try{const r=await fetch('/api/content',{headers:{Accept:'application/json'}});if(!r.ok)return;const d=await r.json();const content=d.content||{};document.querySelectorAll('[data-public-cms]').forEach(el=>{const item=content[el.dataset.publicCms];if(item&&typeof item.value==='string'&&item.value.trim()){if(el.dataset.publicCms==='bookkeeping.hero.title'){const lines=item.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);el.replaceChildren();lines.forEach((line,i)=>{if(i)el.appendChild(document.createElement('br'));if(i>=2){const em=document.createElement('em');em.textContent=line;el.appendChild(em)}else el.appendChild(document.createTextNode(line))})}else el.textContent=item.value}});document.querySelectorAll('[data-public-cms-image]').forEach(el=>{const item=content[el.dataset.publicCmsImage];if(item&&typeof item.value==='string'&&item.value.trim())el.src=item.value});accueilPhotos(content);if(d.popup)setTimeout(()=>showPopup(d.popup),Math.max(0,Number(d.popup.delay_seconds)||0)*1000)}catch{}}load()})();
