(()=>{
 const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
 const status=q('[data-cms-status]'),form=q('[data-cms-form]'),fields=qa('[data-cms-key]');
 const sectionForms=qa('[data-section-form]');
 const sectionFields=qa('[data-section-key]');
 const popupForm=q('[data-popup-form]'),popupStatus=q('[data-popup-status]'),popupFields=qa('[data-popup-field]');
 const uploadInput=q('[data-popup-upload]'),imagePreview=q('[data-popup-image-preview]');
 let sites=[],popups=[];
 const say=(m,ok=true)=>{if(status){status.textContent=m;status.dataset.state=ok?'ok':'error'}};
 const sayPopup=(m,ok=true)=>{if(popupStatus){popupStatus.textContent=m;popupStatus.dataset.state=ok?'ok':'error'}};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=s=>{if(!s)return'';const d=new Date(String(s).replace(' ','T')+'Z');return Number.isNaN(d.valueOf())?s:d.toLocaleString('fr-CA',{dateStyle:'medium',timeStyle:'short'})};
 const toLocalInput=s=>{if(!s)return'';const d=new Date(String(s).replace(' ','T')+'Z');if(Number.isNaN(d.valueOf()))return String(s).replace(' ','T').slice(0,16);const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`};
 const toSqlUtc=s=>{if(!s)return null;const d=new Date(s);if(Number.isNaN(d.valueOf()))return null;return d.toISOString().slice(0,19).replace('T',' ')};
 async function request(url,options={}){
  const isForm=typeof FormData!=='undefined'&&options.body instanceof FormData;
  const headers={Accept:'application/json',...(!isForm&&options.body?{'content-type':'application/json'}:{}),...(options.headers||{})};
  const r=await fetch(url,{...options,headers});
  let d={};try{d=await r.json()}catch{}
  if(!r.ok)throw new Error(d.error||'CMS indisponible');
  return d;
 }
 const accueilUploads=qa('[data-accueil-upload]');
 const accueilSubmit=form?.querySelectorAll('[type="submit"]');
 let accueilReady=false,accueilPending=0,accueilSaving=false,accueilSite=null;
 const accueilPath=/^\/media\/sites\/\d+\/home\/[a-f0-9-]{36}\.(jpg|png|webp|gif|avif)$/;
 function syncAccueil(){
  if(!accueilUploads.length)return;
  accueilSubmit.forEach(button=>{button.disabled=!accueilReady||accueilPending>0||accueilSaving;});
  for(const box of accueilUploads){
   const exists=accueilPath.test(box.querySelector('[data-accueil-url]').value);
   const preview=box.querySelector('[data-accueil-image-preview]');
   if(exists){preview.src=box.querySelector('[data-accueil-url]').value;preview.hidden=false;}
   else{preview.removeAttribute('src');preview.hidden=true;}
   const remove=box.querySelector('[data-accueil-remove]');
   remove.hidden=!exists;remove.disabled=!accueilReady||accueilPending>0||accueilSaving;
   box.querySelector('[data-accueil-file]').disabled=!accueilReady||!accueilSite||accueilPending>0||accueilSaving;
  }
 }
 for(const box of accueilUploads){
  const fileInput=box.querySelector('[data-accueil-file]');
  const result=box.querySelector('[data-accueil-upload-status]');
  const urlField=box.querySelector('[data-accueil-url]');
  box.querySelector('[data-accueil-remove]').addEventListener('click',()=>{
   urlField.value='';fileInput.value='';syncAccueil();
   result.textContent='Photo retirée de l’aperçu. Enregistre dans le CMS pour appliquer le changement.';
  });
  fileInput.addEventListener('change',async()=>{
   const file=fileInput.files?.[0];if(!file||!accueilSite||accueilPending||accueilSaving)return;
   if(!file.size||file.size>8*1024*1024){result.textContent='Choisis une image de 8 Mo ou moins.';fileInput.value='';return;}
   const data=new FormData();data.append('site_id',String(accueilSite.id));data.append('purpose','home');data.append('file',file);
   accueilPending++;syncAccueil();result.textContent='Téléversement…';
   try{
    const d=await request('/api/cms/media',{method:'POST',body:data});
    if(!accueilPath.test(d.url||''))throw Error('Le chemin de l’image reçue est invalide.');
    urlField.value=d.url;result.textContent='Photo téléversée. Enregistre dans le CMS pour l’afficher sur le site.';
   }catch(error){result.textContent=error.message;}
   finally{fileInput.value='';accueilPending--;syncAccueil();}
  });
 }
 syncAccueil();
 function renderSubmissions(items,target,limit){if(!target)return;const list=items.slice(0,limit||items.length);if(!list.length){target.innerHTML='<p>Aucune demande enregistrée pour le moment.</p>';return}target.innerHTML=list.map(x=>`<article style="padding:16px 0;border-bottom:1px solid #333"><strong>${esc(x.name||'Sans nom')}</strong> · ${esc(x.form_type||'contact')}<br><small>${esc(x.company||'')} ${x.email?'· '+esc(x.email):''} · ${esc(fmt(x.created_at))}</small>${x.message?`<p style="margin:8px 0 0">${esc(x.message)}</p>`:''}</article>`).join('')}
 function renderSites(){const box=q('[data-sites-list]');if(box){box.innerHTML=sites.length?sites.map(s=>`<article class="cms-site-card"><strong>${esc(s.name)}</strong><br><small>${esc(s.hostname||'Domaine à définir')} · thème: ${esc(s.theme_key||'custom')} · ${esc(s.status)}</small>${s.organization_name?`<p style="margin:8px 0 0">Organisation : ${esc(s.organization_name)}</p>`:''}</article>`).join(''):'<p>Aucun site enregistré.</p>'}const sel=q('[data-popup-field="site_id"]');if(sel){const current=sel.value;sel.innerHTML=sites.map(s=>`<option value="${s.id}">${esc(s.name)} — ${esc(s.hostname||s.slug)}</option>`).join('');if(current&&sites.some(s=>String(s.id)===current))sel.value=current}}
 function renderPopups(){const box=q('[data-popups-list]');if(!box)return;if(!popups.length){box.innerHTML='<p>Aucun pop-up créé pour ce site. Remplis le formulaire ci-dessous ou utilise APERÇU pour le voir avant de l’activer.</p>';return}box.innerHTML=popups.map(p=>`<article class="cms-popup-item"><strong>${esc(p.name||'Pop-up')}</strong> ${p.enabled?'· ACTIF':'· inactif'}<br><small>${esc(p.title||'Sans titre')} · ${esc(p.audience||'all')} · délai ${Number(p.delay_seconds)||0}s</small><br><button class="pill" type="button" data-edit-popup="${p.id}">MODIFIER</button></article>`).join('');qa('[data-edit-popup]').forEach(b=>b.addEventListener('click',()=>fillPopup(popups.find(p=>String(p.id)===b.dataset.editPopup))))}
 function updateImagePreview(){if(!imagePreview)return;const value=q('[data-popup-field="image_url"]')?.value.trim()||'';imagePreview.src=value||''}
 function fillPopup(p){const data=p||{id:'',site_id:q('[data-popup-field="site_id"]')?.value||sites[0]?.id||'',name:'',title:'',body:'',image_url:'',button_label:'',button_url:'',style:'info',enabled:0,dismissible:1,delay_seconds:0,frequency_days:0,starts_at:'',ends_at:'',audience:'all'};popupFields.forEach(el=>{const k=el.dataset.popupField;let v=data[k];if(k==='starts_at'||k==='ends_at')v=toLocalInput(v);if(el.type==='checkbox')el.checked=!!Number(v);else el.value=v??''});if(uploadInput)uploadInput.value='';updateImagePreview();const del=q('[data-popup-delete]');if(del)del.hidden=!data.id;sayPopup(data.id?'Pop-up chargé.':'Nouveau pop-up.')}
 function readPopupForm(){const popup={};popupFields.forEach(el=>{const k=el.dataset.popupField;popup[k]=el.type==='checkbox'?el.checked:el.value});popup.site_id=Number(popup.site_id||0);popup.id=Number(popup.id||0);popup.delay_seconds=Number(popup.delay_seconds||0);popup.frequency_days=Number(popup.frequency_days||0);return popup}
 function previewPopup(){const p=readPopupForm();const old=q('.cms-preview-backdrop');old?.remove();const back=document.createElement('div');back.className='cms-preview-backdrop';const card=document.createElement('section');card.className='cms-preview-popup';card.dataset.style=p.style||'info';const close=document.createElement('button');close.className='cms-preview-close';close.type='button';close.textContent='×';close.addEventListener('click',()=>back.remove());card.appendChild(close);if(p.image_url){const img=document.createElement('img');img.src=p.image_url;img.alt='';card.appendChild(img)}const content=document.createElement('div');content.className='cms-preview-content';if(p.title){const h=document.createElement('h2');h.textContent=p.title;content.appendChild(h)}if(p.body){const body=document.createElement('p');body.textContent=p.body;content.appendChild(body)}if(p.button_label){const a=document.createElement('span');a.className='cms-save';a.style.display='inline-block';a.textContent=p.button_label;content.appendChild(a)}if(!p.title&&!p.body&&!p.image_url){const empty=document.createElement('p');empty.textContent='Ton pop-up est vide pour le moment.';content.appendChild(empty)}card.appendChild(content);back.appendChild(card);back.addEventListener('click',e=>{if(e.target===back)back.remove()});document.body.appendChild(back)}
 async function loadPopups(siteId){if(!siteId){popups=[];renderPopups();return}try{const d=await request('/api/cms/popups?site_id='+encodeURIComponent(siteId));popups=d.popups||[];renderPopups()}catch(e){sayPopup(e.message,false)}}
 async function load(){try{const [content,me,subs,siteData]=await Promise.all([request('/api/cms/content'),request('/api/cms/me'),request('/api/cms/submissions'),request('/api/cms/sites')]);fields.forEach(el=>{const x=content.content?.[el.dataset.cmsKey];if(x)el.value=x.value});sectionFields.forEach(el=>{const x=content.content?.[el.dataset.sectionKey];if(x)el.value=x.value});sectionForms.forEach(f=>{const status=q('[data-section-status="'+f.dataset.sectionForm+'"]');if(status)status.textContent='Données chargées. Prêt à modifier.'});const u=me.user||{};q('[data-user-name]')&&(q('[data-user-name]').textContent=u.display_name||u.email||'Administrateur');q('[data-user-badge]')&&(q('[data-user-badge]').textContent=(u.organization_name||'CMS')+' · '+(u.role||'utilisateur'));q('[data-stat-content]')&&(q('[data-stat-content]').textContent=Object.keys(content.content||{}).length);q('[data-stat-submissions]')&&(q('[data-stat-submissions]').textContent=(subs.submissions||[]).length);q('[data-stat-role]')&&(q('[data-stat-role]').textContent=u.role==='super_admin'?'SUPER':'ACTIF');renderSubmissions(subs.submissions||[],q('[data-submissions-preview]'),3);renderSubmissions(subs.submissions||[],q('[data-submissions-list]'));sites=siteData.sites||[];
 accueilSite=sites.find(site=>String(site.hostname).toLowerCase()==='evolutionpme.ca')||sites.find(site=>site.slug==='evolution-pme')||null;
 accueilReady=true;syncAccueil();
 if(!accueilSite)for(const box of accueilUploads)box.querySelector('[data-accueil-upload-status]').textContent='Le site Évolution PME est introuvable pour ce compte.';
 renderSites();const firstSite=sites.find(s=>s.organization_id===u.organization_id)||sites[0];if(firstSite){q('[data-popup-field="site_id"]').value=String(firstSite.id);await loadPopups(firstSite.id)}fillPopup(null);say('Contenu chargé. Le design reste verrouillé.')}catch(e){say(e.message,false);q('[data-submissions-preview]')&&(q('[data-submissions-preview]').textContent=e.message);q('[data-submissions-list]')&&(q('[data-submissions-list]').textContent=e.message)}}
 form?.addEventListener('submit',async e=>{e.preventDefault();if(accueilUploads.length&&(!accueilReady||accueilPending||accueilSaving))return;accueilSaving=true;syncAccueil();const content={};fields.forEach(el=>content[el.dataset.cmsKey]={value:el.value,type:el.dataset.cmsType||'text'});say('Enregistrement…');try{const d=await request('/api/cms/content',{method:'PUT',body:JSON.stringify({content})});say(d.saved+' champs enregistrés.')}catch(e){say(e.message,false)}finally{accueilSaving=false;syncAccueil()}});
 sectionForms.forEach(sectionForm=>sectionForm.addEventListener('submit',async e=>{e.preventDefault();const section=sectionForm.dataset.sectionForm;const status=q('[data-section-status="'+section+'"]');const content={};sectionForm.querySelectorAll('[data-section-key]').forEach(el=>content[el.dataset.sectionKey]={value:el.value,type:'text'});if(status){status.textContent='Enregistrement…';status.dataset.state=''}try{const d=await request('/api/cms/content',{method:'PUT',body:JSON.stringify({content})});if(status){status.textContent=d.saved+' champs enregistrés dans le CMS.';status.dataset.state='ok'}}catch(err){if(status){status.textContent=err.message;status.dataset.state='error'}}}));
 q('[data-popup-field="site_id"]')?.addEventListener('change',async e=>{await loadPopups(e.target.value);fillPopup(null)});
 q('[data-popup-field="image_url"]')?.addEventListener('input',updateImagePreview);
 q('[data-popup-new]')?.addEventListener('click',()=>fillPopup(null));
 q('[data-popup-preview]')?.addEventListener('click',previewPopup);
 qa('[data-date-picker]').forEach(el=>el.addEventListener('click',()=>{try{el.showPicker?.()}catch{}}));
 q('[data-popup-upload-button]')?.addEventListener('click',()=>uploadInput?.click());
 uploadInput?.addEventListener('change',async()=>{const file=uploadInput.files?.[0];if(!file)return;const siteId=q('[data-popup-field="site_id"]')?.value;if(!siteId){sayPopup('Choisis d’abord un site.',false);return}sayPopup('Téléversement de l’image…');const fd=new FormData();fd.append('site_id',siteId);fd.append('file',file);try{const d=await request('/api/cms/media',{method:'POST',body:fd});q('[data-popup-field="image_url"]').value=d.url;updateImagePreview();sayPopup('Image téléversée.')}catch(e){sayPopup(e.message,false)}});
 popupForm?.addEventListener('submit',async e=>{e.preventDefault();const popup=readPopupForm();popup.starts_at=toSqlUtc(popup.starts_at);popup.ends_at=toSqlUtc(popup.ends_at);sayPopup('Enregistrement…');try{const d=await request('/api/cms/popups',{method:'PUT',body:JSON.stringify({popup})});await loadPopups(popup.site_id);const saved=popups.find(p=>Number(p.id)===Number(d.id));fillPopup(saved||{...popup,id:d.id});sayPopup('Pop-up enregistré. Utilise APERÇU pour le vérifier immédiatement.')}catch(e){sayPopup(e.message,false)}});
 q('[data-popup-delete]')?.addEventListener('click',async()=>{const id=Number(q('[data-popup-field="id"]')?.value||0);if(!id)return;if(!confirm('Supprimer ce pop-up?'))return;try{await request('/api/cms/popups',{method:'DELETE',body:JSON.stringify({id})});const siteId=q('[data-popup-field="site_id"]').value;await loadPopups(siteId);fillPopup(null);sayPopup('Pop-up supprimé.')}catch(e){sayPopup(e.message,false)}});
 load();
})();