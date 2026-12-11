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
 const select=(tab)=>{for(const t of tabs){const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;t.classList.toggle('mm-active-tab',active);const panel=document.querySelector(`[role="tabpanel"][aria-labelledby="${t.id}"]`);if(panel){panel.hidden=!active;panel.classList.toggle('mm-active-panel',active);}}requestAnimationFrame(()=>{if(typeof mmApplyLiveText==='function')mmApplyLiveText()});};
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













// Measured live typography reference (one page reference is embedded by Astro).
const mmLiveTypeData=JSON.parse(document.getElementById("mm-live-typography")?.textContent||"{}");
const mmLiveTypeStyles=mmLiveTypeData.styles||[];
const mmLiveTypePages={[document.body.dataset.pageSlug||""]:mmLiveTypeData.types||{}};
const mmLiveSpacingPages={[document.body.dataset.pageSlug||""]:mmLiveTypeData.spacing||{}};
// Apply measured text metrics without changing source headings or metadata.
const mmTypeKey=text=>{let hash=2166136261;for(const c of text.replace(/[\s\u200b\ufeff]+/g,'').toLowerCase())hash=Math.imul(hash^c.codePointAt(0),16777619)>>>0;return hash.toString(16)};
const mmPageType=mmLiveTypePages[document.body.dataset.pageSlug||'']||{};
const mmFallbackLabel=mmLiveTypeStyles.push([[13.44,1.3,500,'Plex','rgb(2, 18, 40)','linear-gradient(90deg,#13c2a3 0%,#4f6aff 50%,#7b5cff 100%)','normal'],[11.5013,1.3,500,'Plex','rgb(2, 18, 40)','linear-gradient(90deg,#13c2a3 0%,#4f6aff 50%,#7b5cff 100%)','normal']])-1;
const mmTypeNodes=[];
for(const node of document.querySelectorAll('[data-mm-type],.mm-eyebrow,.mm-editorial-kicker,.mm-home h1,.mm-home h2,.mm-home h3,.mm-home p,.mm-brand-page p,.mm-brand-page h1,.mm-brand-page h2,.mm-brand-page h3,.mm-brand-page h4,.mm-editorial-site h1,.mm-editorial-site h2,.mm-editorial-site h3,.mm-editorial-site h4,.mm-editorial-site p,.mm-included-list li,.mm-shared-faq h2,.mm-shared-faq h3,.mm-shared-faq p,.mm-gallery-caption h2')){
 if(node.closest('.mm-site-header,.mm-legacy-header,.mm-header-wrap,#SITE_HEADER,footer,#astro-mobile-menu,[data-mm-type=button],.mm-billing-tabs'))continue;
 if(mmTypeNodes.some(item=>item.node.contains(node)&&(item.label||mmTypeKey(item.node.textContent)===mmTypeKey(node.textContent))))continue;
 const label=node.matches('.mm-eyebrow,[data-mm-type="eyebrow"],.mm-editorial-kicker')&&!node.matches('.mm-price-popular');
 const textKey=mmTypeKey(node.textContent),semanticTag=(node.querySelector('h1,h2,h3,h4,h5,h6,p')||node).tagName,idReference=mmPageType['#'+node.id+'|'+textKey];
 const reference=(node.matches('.mm-journal-intro p')?mmPageType[textKey]:null)||(idReference?.[2]===textKey?idReference:null)||mmPageType[textKey+'|'+semanticTag]||mmPageType[textKey]||(node.matches('.mm-price-card [data-mm-type=price]')?mmPageType[mmTypeKey('0.00')]:null)||(node.matches('.mm-price-card [data-mm-type=period]')?mmPageType[mmTypeKey('/mo')]:null)||(node.matches('.mm-article-header h1')?mmPageType['@article-title']:null)||(label?[mmFallbackLabel,node.textContent.trim().toUpperCase()]:null);if(!reference)continue;
 if(label&&reference[1]){const target=node.querySelector('p,h1,h2,h3,h4,h5,h6')||node;target.textContent=reference[1];const paint=document.createElement('span');paint.className='mm-live-label-text';paint.textContent=target.textContent;target.replaceChildren(paint);}
 mmTypeNodes.push({node,reference,label});
}
const mmApplyLiveType=()=>{
 const mobile=innerWidth<=750;
 for(const {node,reference,label} of mmTypeNodes){
  if(document.body.dataset.pageSlug==='pricing'&&node.closest('.mm-price-card')&&!node.closest('.mm-price-popular'))for(const text of [node,...node.querySelectorAll('p,h1,h2,h3,h4,h5,h6,span')])text.style.setProperty('text-align','left','important');
  const buttonText=!!node.closest('button,.mm-button,.wixui-button,[role=button],[role=tab]');
  // The live address is 10px Arial; use the contact text scale requested for this block.
  const style=node.id==='comp-mp5fipb5'?[13.44,1.6,300,'Plex','rgb(2, 18, 40)','none','normal']:mmLiveTypeStyles[reference[0]][mobile?1:0],size=style[0],fluid=mobile?Math.abs(size-Math.round(size))>.01:Math.abs(size-Math.round(size))>.01;
  const readableMinimum=label?11.5:size>=28?24:size>=17?16:12;
  const minimum=mobile?readableMinimum:Math.min(size,readableMinimum);
  const fontSize=fluid?`max(${minimum}px,${size/(mobile?3.9:14.4)}vw)`:`${Math.max(minimum,size)}px`;
  for(const text of [node,...node.querySelectorAll('p,h1,h2,h3,h4,h5,h6,span,a')]){
   text.style.setProperty('font-family',({Inter:'"Mimic Inter Text",Inter,sans-serif',Plex:'"IBM Plex Sans",Arial,sans-serif',Arial:'Arial,Helvetica,sans-serif',Madefor:'"Mimic Madefor",Arial,sans-serif'})[style[3]]||style[3],'important');
   text.style.setProperty('font-size',fontSize,'important');if(!text.closest('strong,b'))text.style.setProperty('font-weight',style[2],'important');text.style.setProperty('line-height',String(style[1]),'important');text.style.setProperty('letter-spacing',style[6],'important');
   if(!buttonText&&!text.matches('a')&&(label||(size<24&&!node.matches('h1,h2,h3,h4,h5,h6,[data-mm-type=page-title],[data-mm-type=section-title],[data-mm-type=card-title]'))))text.style.setProperty('color',style[4],'important');
   if(label){text.style.setProperty('text-transform','none','important');text.style.setProperty('background-image','none','important');text.style.setProperty('-webkit-text-fill-color','currentColor','important');}
  }
  if(label&&style[5]!=='none'){const paint=node.querySelector('.mm-live-label-text');paint.style.setProperty('background-image',style[5],'important');paint.style.setProperty('background-clip','text','important');paint.style.setProperty('-webkit-background-clip','text','important');paint.style.setProperty('-webkit-text-fill-color','transparent','important');}
 }
};
// Match measured gaps only between adjacent text blocks in the same flow.
const mmSpacingPage=(typeof mmLiveSpacingPages==='undefined'?{}:mmLiveSpacingPages)[document.body.dataset.pageSlug||'']||{};
const mmSpacingMargins=new Map();
const mmApplyLiveSpacing=()=>{
 for(const [element,properties] of mmSpacingMargins)for(const [property,original] of Object.entries(properties))original.value?element.style.setProperty(property,original.value,original.priority):element.style.removeProperty(property);
 const mobile=innerWidth<=750,pairs=mmSpacingPage[mobile?'390':'1440']||[],byKey=new Map();
 for(const element of document.querySelectorAll('[data-mm-type],h1,h2,h3,h4,h5,h6,p,li')){
  const rect=element.getBoundingClientRect();if(rect.height<=3||rect.width<=3||element.closest('.mm-site-header,.mm-legacy-header,.mm-header-wrap,#SITE_HEADER,footer,[hidden],[aria-hidden=true],.mm-billing-tabs,button,.mm-button,.wixui-button'))continue;
  const textKey=mmTypeKey(element.textContent),semanticTag=(element.querySelector('h1,h2,h3,h4,h5,h6,p')||element).tagName;byKey.set(textKey,element);byKey.set(textKey+'|'+semanticTag,element);const price=element.closest('.mm-price-card [data-mm-type=price]'),period=element.closest('.mm-price-card [data-mm-type=period]');if(price){const title=price.closest('.mm-price-card').querySelector('[data-mm-type=card-title]').textContent;const alias=mmTypeKey(/Explorer/.test(title)?'9.99':/Enthusiast/.test(title)?'29.99':'0.00');byKey.set(alias,element);byKey.set(alias+'|P',element)}if(period){const alias=mmTypeKey('/mo');byKey.set(alias,element);byKey.set(alias+'|P',element)}if(element.id){byKey.set('#'+element.id,element);byKey.set('#'+element.id+'|'+textKey,element);}
 }
 const save=(element,property)=>{let properties=mmSpacingMargins.get(element);if(!properties){properties={};mmSpacingMargins.set(element,properties)}if(!properties[property])properties[property]={value:element.style.getPropertyValue(property),priority:element.style.getPropertyPriority(property)}};
 const resolve=key=>byKey.get(key)||byKey.get(key.startsWith('#')?key.slice(key.lastIndexOf('|')+1):key.split('|')[0]);
 const scoped=(key,card)=>{const target=key.startsWith('#')?key.slice(key.lastIndexOf('|')+1):key.split('|')[0];return [...card.querySelectorAll('[data-mm-type],p,h4,h6')].reverse().find(e=>mmTypeKey(e.textContent)===target)};
 const contentRect=element=>{const r=element.getBoundingClientRect(),s=getComputedStyle(element);return{top:r.top+(parseFloat(s.paddingTop)||0)+(parseFloat(s.borderTopWidth)||0),bottom:r.bottom-(parseFloat(s.paddingBottom)||0)-(parseFloat(s.borderBottomWidth)||0),left:r.left,right:r.right,width:r.width}};
 const ordered=pairs.map(([from,to,gap])=>{let a=resolve(from),b=resolve(to),ac=a?.closest('.mm-price-card'),bc=b?.closest('.mm-price-card');if(ac&&bc&&ac!==bc){const otherB=scoped(to,ac),otherA=scoped(from,bc);if(otherB)b=otherB;else if(otherA)a=otherA;}return{a,b,gap}}).filter(pair=>pair.a&&pair.b).sort((x,y)=>x.a.getBoundingClientRect().top-y.a.getBoundingClientRect().top);
 for(const {a,b,gap} of ordered){
  if(a.contains(b)||b.contains(a)||a.closest('.mm-price-card')||b.closest('.mm-price-card'))continue;
  let common=a.parentElement;while(common&&!common.contains(b))common=common.parentElement;if(!common)continue;
  let first=a,second=b;while(first.parentElement!==common)first=first.parentElement;while(second.parentElement!==common)second=second.parentElement;
  if(first.matches('section,article')||second.matches('section,article')||first.querySelector('img,video,iframe,button,.mm-button,.wixui-button')||second.querySelector('img,video,iframe,button,.mm-button,.wixui-button'))continue;
  let next=first.nextElementSibling;while(next&&next.getBoundingClientRect().height<=1)next=next.nextElementSibling;if(next!==second)continue;
  const ar=contentRect(a),br=contentRect(b);if(br.top<ar.bottom-1||Math.min(ar.right,br.right)-Math.max(ar.left,br.left)<Math.min(ar.width,br.width)*.6)continue;
  const target=Math.abs(gap-Math.round(gap))>.1?gap*innerWidth/(mobile?390:1440):Math.round(gap);
  if(Math.abs(br.top-ar.bottom-target)<=1)continue;
  save(first,'margin-bottom');save(second,'margin-top');first.style.setProperty('margin-bottom','0px','important');second.style.setProperty('margin-top','0px','important');
  const actual=contentRect(b).top-contentRect(a).bottom;
  second.style.setProperty('margin-top',`${target-actual}px`,'important');
 }
};
const mmApplyLiveText=()=>{mmApplyLiveType();mmApplyLiveSpacing()};
mmApplyLiveText();document.fonts?.ready.then(mmApplyLiveText);
let mmTypeFrame;addEventListener('resize',()=>{cancelAnimationFrame(mmTypeFrame);mmTypeFrame=requestAnimationFrame(mmApplyLiveText)});
