import robots from '../data/live-robots.json';
export const productionSEO=process.env.SITE_ENV==='production';
export function renderSEOHead(head:string,slug:string){
 const clean=head.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/gi,'');
 const values=productionSEO?(robots as Record<string,string[]>)[slug]:['noindex, nofollow'];
 if(productionSEO&&!values)throw new Error(`Missing live robots reference for ${slug}`);
 return clean+(values||[]).map(value=>`<meta name="robots" content="${value.replaceAll('&','&amp;').replaceAll('"','&quot;')}">`).join('');
}
