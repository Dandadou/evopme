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
    // Un navigateur intégré peut refuser l'intent : le fichier vCard reste disponible.
    const details=card.hideActions?{...card,phone:'',email:'',website:''}:card;
    const extras=[['name',details.name],['phone',details.phone],['email',details.email],['company',details.company],['job_title',details.title]]
      .filter(([,value])=>value).map(([key,value])=>'S.'+key+'='+encodeURIComponent(value));
    contact.href='intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/contact;'+extras.join(';')+';S.browser_fallback_url='+encodeURIComponent(new URL(vcfUrl,location.href).href)+';end';
    contact.textContent='Ouvrir la fiche de contact';
    const fallback=document.createElement('a');
    fallback.className='dc__button dc__public-contact-fallback';
    fallback.href=vcfUrl;
    fallback.textContent='Télécharger la fiche (.vcf)';
    const note=document.createElement('p');
    note.className='dc__contact-note';
    note.textContent='Si la fiche ne s’ouvre pas, utilisez le fichier .vcf et ouvrez-le avec Contacts. Vous confirmez toujours l’enregistrement.';
    root.prepend(contact,fallback,note);
  }else{
    contact.href=vcfUrl;
    contact.textContent='Ajouter aux contacts';
    root.prepend(contact);
  }
  renderProfile(root,card,{showContactDownload:false});
}catch(error){
  name.textContent=error.message==='invalid'?'Cette carte n’est pas disponible.':'Impossible de charger la carte.';
}
