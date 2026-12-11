// Apply measured text metrics without changing source headings or metadata.
const mmTypeKey=text=>{let hash=2166136261;for(const c of text.replace(/[\s\u200b\ufeff]+/g,'').toLowerCase())hash=Math.imul(hash^c.codePointAt(0),16777619)>>>0;return hash.toString(16)};
const mmPageType=mmLiveTypePages[document.body.dataset.pageSlug||'']||{};
const mmFallbackLabel=mmLiveTypeStyles.push([[13.44,1.3,500,'Plex','rgb(2, 18, 40)','linear-gradient(90deg,#13c2a3 0%,#4f6aff 50%,#7b5cff 100%)','normal'],[11.5013,1.3,500,'Plex','rgb(2, 18, 40)','linear-gradient(90deg,#13c2a3 0%,#4f6aff 50%,#7b5cff 100%)','normal']])-1;
const mmTypeNodes=[];
for(const node of document.querySelectorAll('[data-mm-type],.mm-eyebrow,.mm-editorial-kicker,.mm-home h1,.mm-home h2,.mm-home h3,.mm-home p,.mm-brand-page p,.mm-brand-page h1,.mm-brand-page h2,.mm-brand-page h3,.mm-brand-page h4')){
 if(node.closest('header,footer,#astro-mobile-menu,button,.mm-button,.wixui-button,[role=button],[role=tab],[data-mm-type=button],.mm-price-card,.mm-studio-enterprise-card,.mm-enterprise-price-card,.mm-billing-tabs'))continue;
 if(mmTypeNodes.some(item=>item.node.contains(node)))continue;
 const label=node.matches('.mm-eyebrow,[data-mm-type="eyebrow"],.mm-editorial-kicker')&&!node.matches('.mm-price-popular');
 const reference=mmPageType['#'+node.id]||mmPageType[mmTypeKey(node.textContent)]||(label?[mmFallbackLabel,node.textContent.trim().toUpperCase()]:null);if(!reference)continue;
 if(label&&reference[1]){const target=node.querySelector('p,h1,h2,h3,h4,h5,h6')||node;target.textContent=reference[1];const paint=document.createElement('span');paint.className='mm-live-label-text';paint.textContent=target.textContent;target.replaceChildren(paint);}
 mmTypeNodes.push({node,reference,label});
}
const mmApplyLiveType=()=>{
 const mobile=innerWidth<=750;
 for(const {node,reference,label} of mmTypeNodes){
  const style=mmLiveTypeStyles[reference[0]][mobile?1:0],size=style[0],fluid=mobile?Math.abs(size-Math.round(size))>.01:Math.abs(size-Math.round(size))>.01;
  const minimum=label?11.5:size>=28?24:size>=17?16:12;
  const fontSize=fluid?`max(${minimum}px,${size/(mobile?3.9:14.4)}vw)`:`${Math.max(minimum,size)}px`;
  for(const text of [node,...node.querySelectorAll('p,h1,h2,h3,h4,h5,h6,span')]){
   text.style.setProperty('font-family',style[3]==='Inter'?'"Mimic Inter",Inter,sans-serif':'"IBM Plex Sans",Arial,sans-serif','important');
   text.style.setProperty('font-size',fontSize,'important');text.style.setProperty('font-weight',style[2],'important');text.style.setProperty('line-height',String(style[1]),'important');text.style.setProperty('letter-spacing',style[6],'important');
   if(size<24||label)text.style.setProperty('color',style[4],'important');
   if(label){text.style.setProperty('text-transform','none','important');text.style.setProperty('background-image','none','important');text.style.setProperty('-webkit-text-fill-color','currentColor','important');}
  }
  if(label&&style[5]!=='none'){const paint=node.querySelector('.mm-live-label-text');paint.style.setProperty('background-image',style[5],'important');paint.style.setProperty('background-clip','text','important');paint.style.setProperty('-webkit-background-clip','text','important');paint.style.setProperty('-webkit-text-fill-color','transparent','important');}
 }
};
mmApplyLiveType();let mmTypeFrame;addEventListener('resize',()=>{cancelAnimationFrame(mmTypeFrame);mmTypeFrame=requestAnimationFrame(mmApplyLiveType)});
