// Native page interactions. The original enquiry form loads separately inside its iframe.
const currentScript=document.currentScript;
const base=new URL(currentScript.src).pathname.replace(/\/assets\/preview\.js$/,'');
for(const video of document.querySelectorAll('video')){video.muted=true;video.play().catch(()=>{});}
for(const button of document.querySelectorAll('[data-hook="accordion-item-header"]')){
 const region=document.getElementById(button.getAttribute('aria-controls'));if(!region)continue;
 const fade=region.parentElement;const fold=fade.parentElement;
 fold.dataset.originalStyle=fold.getAttribute('style')||'';fade.dataset.originalStyle=fade.getAttribute('style')||'';
 button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));region.setAttribute('aria-hidden',String(!open));
 if(open){fade.style.cssText='opacity:1;visibility:visible;height:auto;max-height:none';fold.style.cssText='height:auto;max-height:none;overflow:visible';}else{fade.setAttribute('style',fade.dataset.originalStyle);fold.setAttribute('style',fold.dataset.originalStyle);}
 });
}
const menu=document.createElement('dialog');menu.id='astro-mobile-menu';menu.setAttribute('aria-label','Main menu');menu.innerHTML='<button type="button" aria-label="Close navigation">Close</button><nav>'+[['Mimic AI Studio','mimic-ai-studio'],['Personas','personas'],['Enterprise','enterprise'],['Mimicverse','mimicverse'],['About','about'],['Blog','blog'],['Get started','contact-us']].map(([label,path])=>`<a href="${base}/${path}">${label}</a>`).join('')+'</nav>';document.body.append(menu);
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
