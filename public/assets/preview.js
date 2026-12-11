// Native page interactions for the Astro preview.
const currentScript=document.currentScript;
const base=new URL(currentScript.src).pathname.replace(/\/assets\/preview\.js$/,'');
// Mark only the actual page active, including links inside the mega menu.
const activePath=location.pathname.replace(/\/+$/,'')||'/';
for(const link of document.querySelectorAll('.mm-desktop-nav a[href]')){
 const target=new URL(link.href,location.href);
 if(target.origin===location.origin&&(target.pathname.replace(/\/+$/,'')||'/')===activePath)link.setAttribute('aria-current','page');
}
for(const video of document.querySelectorAll('video')){video.muted=true;video.play().catch(()=>{});}
for(const button of document.querySelectorAll('[data-hook="accordion-item-header"]')){
 const region=document.getElementById(button.getAttribute('aria-controls'));if(!region)continue;
 const fade=region.parentElement;const fold=fade.parentElement;
 fold.dataset.originalStyle=fold.getAttribute('style')||'';fade.dataset.originalStyle=fade.getAttribute('style')||'';
 button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));region.setAttribute('aria-hidden',String(!open));
 if(open){fade.style.cssText='opacity:1;visibility:visible;height:auto;max-height:none';fold.style.cssText='height:auto;max-height:none;overflow:visible';}else{fade.setAttribute('style',fade.dataset.originalStyle);fold.setAttribute('style',fold.dataset.originalStyle);}
 });
}
const menu=document.createElement('dialog');menu.id='astro-mobile-menu';menu.setAttribute('aria-label','Main menu');menu.innerHTML='<button type="button" aria-label="Close navigation">Close</button><nav></nav>';
const mobileNav=menu.querySelector('nav');
for(const item of document.querySelector('.mm-desktop-nav').children){
 if(item.tagName==='A'){mobileNav.append(item.cloneNode(true));}
 else if(item.tagName==='DETAILS'){
  const group=document.createElement('details');group.className='mm-mobile-nav-group';
  const summary=document.createElement('summary');summary.textContent=item.querySelector('summary').textContent;
  const links=document.createElement('div');links.className='mm-mobile-subnav';
  const overview=item.querySelector('summary a');if(overview){const a=overview.cloneNode(true);a.textContent='Overview: '+overview.textContent;links.append(a);}
  for(const link of item.querySelectorAll('.mm-mega-feature-link,.mm-mega-column a')){const a=link.cloneNode(true);for(const arrow of a.querySelectorAll('.mm-mega-arrow'))arrow.remove();links.append(a);}
  group.append(summary,links);mobileNav.append(group);
 }
};document.body.append(menu);
let opener;menu.querySelector('button').onclick=()=>{menu.close();if(opener){opener.setAttribute('aria-expanded','false');opener.focus();}};
for(const b of document.querySelectorAll('button[aria-label="Menu"]'))b.addEventListener('click',()=>{opener=b;b.setAttribute('aria-expanded','true');menu.showModal();});
menu.addEventListener('close',()=>{document.documentElement.style.overflow='';if(opener)opener.setAttribute('aria-expanded','false');});
new MutationObserver(()=>{if(menu.open)document.documentElement.style.overflow='hidden';}).observe(menu,{attributes:true,attributeFilter:['open']});
for(const dropdown of document.querySelectorAll('.mm-nav-dropdown')){dropdown.addEventListener('toggle',()=>{if(dropdown.open)for(const other of document.querySelectorAll('.mm-nav-dropdown'))if(other!==dropdown)other.open=false;});}
document.addEventListener('click',event=>{if(!event.target.closest('.mm-nav-dropdown'))for(const dropdown of document.querySelectorAll('.mm-nav-dropdown'))dropdown.open=false;});
document.addEventListener('keydown',event=>{if(event.key==='Escape')for(const dropdown of document.querySelectorAll('.mm-nav-dropdown'))dropdown.open=false;});
// Mobile footer menus retain their original links and labels.
for(const button of document.querySelectorAll('[data-testid="expandablemenu-toggle"]'))button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));const li=button.closest('li');if(li)for(const ul of li.querySelectorAll('ul')){ul.style.display=open?'block':'none';ul.style.height='auto';ul.style.opacity='1';ul.style.visibility='visible';}});
// Fixed chrome must live outside the captured Wix grids, which create containing blocks.
const stickyHeader=document.querySelector('.mm-site-header,.mm-legacy-header');
if(stickyHeader){
 const spacer=document.createElement('div');spacer.className=stickyHeader.className+' mm-header-spacer';spacer.setAttribute('aria-hidden','true');
 if(stickyHeader.id){spacer.id=stickyHeader.id;stickyHeader.removeAttribute('id');}
 stickyHeader.replaceWith(spacer);document.body.prepend(stickyHeader);stickyHeader.classList.add('mm-sticky-header');
 const syncHeaderSpace=()=>{const height=stickyHeader.getBoundingClientRect().height;spacer.style.setProperty('height',height+'px','important');spacer.style.setProperty('min-height',height+'px','important');};
 syncHeaderSpace();new ResizeObserver(syncHeaderSpace).observe(stickyHeader);
 const reflectScroll=()=>stickyHeader.classList.toggle('mm-header-scrolled',window.scrollY>8);reflectScroll();window.addEventListener('scroll',reflectScroll,{passive:true});
}

// Captured Wix pricing tabs need native pointer and keyboard behavior.
for (const list of document.querySelectorAll('[role="tablist"]')) {
 const tabs=[...list.querySelectorAll('[role="tab"]')];
 const select=(tab)=>{for(const t of tabs){const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;t.classList.toggle('mm-active-tab',active);const panel=document.querySelector(`[role="tabpanel"][aria-labelledby="${t.id}"]`);if(panel){panel.hidden=!active;panel.classList.toggle('mm-active-panel',active);}}};
 for(const tab of tabs){tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(tab)}if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const i=tabs.indexOf(tab);const next=e.key==='Home'?tabs[0]:e.key==='End'?tabs.at(-1):tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];select(next);next.focus();}})}
 if(tabs.length)select(tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs[0]);
}

// Keep article image expansion accessible without the Wix viewer runtime.
for(const opener of document.querySelectorAll('.mm-image-zoom')){
 opener.addEventListener('click',()=>{
  const source=opener.closest('.mm-article-image')?.querySelector('img');if(!source)return;
  const dialog=document.createElement('dialog');dialog.className='mm-image-dialog';dialog.setAttribute('aria-label','Image preview');
  const close=document.createElement('button');close.type='button';close.textContent='Close';close.setAttribute('aria-label','Close image preview');
  const image=document.createElement('img');image.src=source.currentSrc||source.src;image.alt=source.alt;
  dialog.append(close,image);document.body.append(dialog);const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  close.onclick=()=>dialog.close();dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;dialog.remove();opener.focus()},{once:true});dialog.showModal();
 });
}

// Accessible, continuous client-logo strip. Pause when hovered or focused.
for(const carousel of document.querySelectorAll('.mm-partner-carousel')){
 const viewport=carousel.querySelector('.mm-partner-viewport'),group=carousel.querySelector('.mm-partner-group');
 if(!viewport||!group)continue;
 let paused=false;
 carousel.addEventListener('mouseenter',()=>paused=true);
 carousel.addEventListener('mouseleave',()=>paused=carousel.contains(document.activeElement));
 carousel.addEventListener('focusin',()=>paused=true);
 carousel.addEventListener('focusout',event=>paused=carousel.contains(event.relatedTarget));
 for(const [selector,direction]of[['.mm-carousel-prev',-1],['.mm-carousel-next',1]])carousel.querySelector(selector)?.addEventListener('click',()=>{
  const tile=group.querySelector('.mm-partner-tile');
  if(direction<0&&viewport.scrollLeft<1)viewport.scrollLeft=group.getBoundingClientRect().width;
  viewport.scrollBy({left:direction*((tile?.getBoundingClientRect().width||174)+parseFloat(getComputedStyle(group).gap)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{
  if(paused||document.hidden||!carousel.isConnected)return;
  const span=group.getBoundingClientRect().width;
  if(viewport.scrollLeft>=span)viewport.scrollLeft-=span;
  viewport.scrollLeft+=1;
 },40);
}

// Preserve the Careers department filters with native, accessible controls.
for(const board of document.querySelectorAll('.mm-job-board')){
 const buttons=[...board.querySelectorAll('[data-job-filter]')],cards=[...board.querySelectorAll('.mm-job-card')];
 for(const button of buttons)button.addEventListener('click',()=>{
  const filter=button.dataset.jobFilter;
  for(const item of buttons)item.setAttribute('aria-pressed',String(item===button));
  for(const card of cards)card.hidden=filter!=='All Departments'&&card.dataset.department!==filter;
  const empty=board.querySelector('.mm-job-empty');if(empty)empty.hidden=cards.some(card=>!card.hidden);
 });
}

// Section labels use Title Case while preserving familiar brand abbreviations.
const labelAbbreviations=new Map(['AI','3D','2D','XR','AR','VR','VFX','API','LLM','TTS','STT','SEO','SDK','B2B'].map(word=>[word.toLowerCase(),word]));
labelAbbreviations.set('faqs','FAQs');labelAbbreviations.set('faq','FAQ');
for(const label of document.querySelectorAll('.mm-eyebrow,[data-mm-type="eyebrow"],.mm-editorial-kicker')){
 const nodes=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);let node;while(node=nodes.nextNode()){node.textContent=node.textContent.replace(/[a-z0-9]+/gi,word=>labelAbbreviations.get(word.toLowerCase())||word[0].toUpperCase()+word.slice(1).toLowerCase());}
}
