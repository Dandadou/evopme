import {applyPageAppearance,renderProfile} from './digital-card-profile.js?v=20261205-contact';
import {renderCard} from './digital-card.js';
const name=document.querySelector('#card-name');
const company=document.querySelector('#card-company');
try{
  const match=/^\/carte\/([a-z0-9-]{1,64})\/?$/.exec(location.pathname);
  if(!match) throw new Error('invalid');
  const res=await fetch('/api/cartes/'+match[1],{cache:'no-store'});
  if(res.status===404) throw new Error('invalid');
  if(!res.ok) throw new Error('offline');
  const {card}=await res.json();
  if(!card?.published) throw new Error('invalid');
  applyPageAppearance(document.body,card.pageBackground);
  name.textContent=card.name;
  company.textContent=[card.title,card.company].filter(Boolean).join(' · ');
  company.hidden=card.hideHeading||!company.textContent;
  name.classList.toggle('dc__sr-only',card.hideHeading===true);
  document.querySelector('.dc__kicker').hidden=card.hideHeading===true;
  document.title=card.name+' | Carte numérique';
  const root=document.querySelector('#public-card');
  renderCard(root,card,{contact:false});
  const contact = document.createElement('a');
  contact.className='dc__button dc__button--primary dc__public-contact';
  const vcfUrl='/carte/'+match[1]+'/contact.vcf';
  const android=/Android/i.test(navigator.userAgent);
  if(android){
    // Chrome sur Android peut ouvrir directement l'éditeur natif de contacts.
    // Certains navigateurs intégrés refusent les intents; ne jamais télécharger un fichier en silence.
    const details=card.hideActions?{...card,phone:'',email:'',website:''}:card;
    const extras=[['name',details.name],['phone',details.phone],['email',details.email],['company',details.company],['job_title',details.title]]
      .filter(([,value])=>value).map(([key,value])=>'S.'+key+'='+encodeURIComponent(value));
    contact.href='intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/contact;'+extras.join(';')+';S.browser_fallback_url='+encodeURIComponent(location.origin+location.pathname+'#contact-non-disponible')+';end';
    contact.textContent='Ajouter aux contacts';
    root.prepend(contact);
  }else{
    contact.href=vcfUrl;
    contact.textContent='Ajouter aux contacts';
    root.prepend(contact);
  }
  renderProfile(root,card,{showContactDownload:false});
  const status=document.createElement('p');
  status.className='dc__contact-note';
  status.setAttribute('role','status');
  status.hidden=location.hash!=='#contact-non-disponible';
  status.textContent='Ce navigateur ne peut pas ouvrir directement Contacts. Ouvrez cette carte dans Chrome sur Android, puis réessayez.';
  contact.insertAdjacentElement('afterend',status);
  addEventListener('hashchange',()=>{status.hidden=location.hash!=='#contact-non-disponible';});
}catch(error){
  name.textContent=error.message==='invalid'?'Cette carte n’est pas disponible.':'Impossible de charger la carte.';
}
