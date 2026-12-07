// No analytics or third-party runtime is loaded by this static review build.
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
