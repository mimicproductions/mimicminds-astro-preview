"""Import an explicitly captured live HTML reference before the Wix cutover.
This is a migration import, not the post-launch Wix CMS publishing integration.
"""
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urlparse
import json,re,hashlib,sys,copy
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]).resolve()
routes=json.loads((root/'src/data/routes.json').read_text());byroute={r['slug']:r for r in routes}
cards=json.loads((root/'src/data/blog-cards.json').read_text());bycard={c['slug']:c for c in cards}
baselines={r['slug']:r for r in json.loads((root/'src/data/seo-baseline.json').read_text())};robots={}
seo_selector='title,meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],meta[property^="twitter:"],link[rel="canonical"],script[type="application/ld+json"]'
def prepare(node):
 for x in node.select('script,style'):x.decompose()
 for a in node.select('a[href]'):
  u=urlparse(a['href'])
  if u.hostname in ['www.mimicminds.com','mimicminds.com'] or a['href'].startswith('/') and not a['href'].startswith('//'):a['href']='@@BASE@@'+(u.path or '/')+('?' + u.query if u.query else '')+('#'+u.fragment if u.fragment else '')
 for el in node.select('[data-image-info]'):
  try:
   info=json.loads(el['data-image-info']).get('imageData',{});im=el.select_one('img');uri=info.get('uri','')
   if im and uri:im['src']=uri if uri.startswith('http') else 'https://static.wixstatic.com/media/'+uri+'/v1/fit/w_1200,h_1600,q_85/'+uri;im.attrs.pop('srcset',None)
  except (ValueError,TypeError):pass
 return node
# A fresh published blog page can appear after the original route capture.
for path in sorted((source/'post').glob('*.html')):
 slug='post/'+path.stem
 if slug not in byroute:
  file=hashlib.sha256(slug.encode()).hexdigest()[:16]+'.json';r={'slug':slug,'file':file};routes.append(r);byroute[slug]=r
  template=json.loads((root/'src/data/pages'/next(r['file'] for r in routes if r['slug'].startswith('post/') and r['slug']!=slug)).read_text());template['slug']=slug
  (root/'src/data/pages'/file).write_text(json.dumps(template,ensure_ascii=False));(root/'src/data/live-typography'/file).write_text('{"styles":[],"types":{},"spacing":{}}')
for route in routes:
 slug=route['slug'];path=source/((slug or 'index')+'.html')
 if not path.exists():raise ValueError('Missing source '+slug)
 s=BeautifulSoup(path.read_text(),'lxml');p=root/'src/data/pages'/route['file'];page=json.loads(p.read_text());robots[slug]=[m.get('content','') for m in s.select('meta[name="robots"]')]
 head=BeautifulSoup(page['head'],'html.parser')
 for n in head.select(seo_selector):n.decompose()
 for n in s.select('head '+seo_selector.replace(',',',head ')):head.append(copy.copy(n))
 page['head']=str(head)
 baseline={'slug':slug,'url':'https://www.mimicminds.com/'+slug,'title':s.title.get_text() if s.title else '', 'description':[x.get('content') for x in s.select('meta[name="description"]')],'canonical':[x.get('href') for x in s.select('link[rel="canonical"]')], 'headings':[[x.name,x.get_text(' ',strip=True)] for x in s.select('h1,h2,h3')], 'jsonld':[json.loads(x.string or x.get_text()) for x in s.select('script[type="application/ld+json"]')], 'social':[[x.get('property') or x.get('name'),x.get('content')] for x in s.select('meta[property^="og:"],meta[name^="twitter:"],meta[property^="twitter:"]')]}
 baselines[slug]=baseline
 if slug.startswith('post/'):
  post=s.select_one('article[data-hook="post"]');assert post,slug
  title=post.select_one('h1').get_text(' ',strip=True);content=post.select_one('[data-id="content-viewer"]');assert content,slug
  categories=[{'label':a.get_text(' ',strip=True),'href':a['href'].replace('https://www.mimicminds.com','@@BASE@@')} for a in post.select('a[href*="/blog/categories/"]')]
  cover=s.select_one('meta[property="og:image"]');card={**bycard.get(slug,{}),'slug':slug,'title':title,'description':baseline['description'][0] if baseline['description'] else '', 'image':cover.get('content','') if cover else '', 'alt':bycard.get(slug,{}).get('alt') or title}
  for item in baseline['jsonld']:
   if isinstance(item,dict) and item.get('datePublished'):card['date']=item['datePublished']
  if not card.get('date'):card['date']=''
  bycard[slug]=card
  oldpath=root/'src/data/articles'/route['file'];old=json.loads(oldpath.read_text()) if oldpath.exists() else {};toc=[];count=0
  source_anchors={n['id']:[p.get('id') for p in n.parents if p.get('id')] for n in content.select('[id]')}
  prepare(content)
  for q in list(content.select('[data-hook="collapsible-list-item-title"]')):
   button=q.find_parent(attrs={'aria-controls':True});answer=content.find(id=button.get('aria-controls')) if button else None
   if not answer:continue
   outer=button.parent.parent;anchor_ids=[n['id'] for n in outer.select('[id]')];count+=1;detail=s.new_tag('details',attrs={'class':'mm-faq mm-shared-faq'});summary=s.new_tag('summary');heading=s.new_tag('p',attrs={'class':'mm-faq-question'});heading.string=q.get_text(' ',strip=True);summary.append(heading)
   for anchor_id in anchor_ids:summary.append(s.new_tag('span',attrs={'id':anchor_id}))
   detail.append(summary);region=s.new_tag('div',attrs={'class':'mm-faq-answer'});region.append(BeautifulSoup(answer.decode_contents(),'html.parser'));detail.append(region);outer.replace_with(detail)
  for i,h in enumerate(content.select('h2,h3'),1):
   if not h.get('id'):h['id']='article-section-'+str(i)
   if h.name=='h2' and h.get_text(' ',strip=True).lower() not in ['table of contents','contents']:toc.append({'id':h['id'],'text':h.get_text(' ',strip=True)})
  for n in content.find_all(True):
   keep={'href','src','srcset','alt','title','id','target','rel','colspan','rowspan','scope','width','height','datetime','controls','poster','aria-label'}
   if n.name in ['details','summary'] or n.find_parent('details'):keep|={'class','open','aria-hidden'}
   n.attrs={k:v for k,v in n.attrs.items() if k in keep}
   if n.name=='img':n['loading']='lazy';n['decoding']='async'
  retained={n['id'] for n in content.select('[id]')}
  for anchor_id,parents in source_anchors.items():
   if anchor_id in retained:continue
   anchor=s.new_tag('span',attrs={'id':anchor_id,'class':'mm-source-anchor'});parent=next((content.find(id=p) for p in parents if p in retained),None)
   if parent is not None:parent.insert(0,anchor)
   else:content.append(anchor)
  author=post.select_one('[data-hook="user-name"]');reading=post.select_one('[data-hook="time-to-read"]')
  article={**old,**card,'html':content.decode_contents(),'toc':toc,'categories':categories,'faqCount':count,'author':author.get_text(' ',strip=True) if author else old.get('author','Mimic Minds'),'readingTime':reading.get_text(' ',strip=True) if reading else old.get('readingTime','')}
  if not old.get('cover') and card['image']:article['cover']={'src':card['image'],'alt':title,'width':1440,'height':810}
  oldpath.write_text(json.dumps(article,ensure_ascii=False))
  page['body']=str(prepare(post))
 p.write_text(json.dumps(page,ensure_ascii=False))
# Preserve current category membership while refreshing the cards from source.
listings=json.loads((root/'src/data/blog-listings.json').read_text())
for slug,listing in listings.items():
 live=BeautifulSoup((source/(slug+'.html')).read_text(),'lxml');entries=[]
 for item in live.select('.gallery-item-container'):
  a=item.select_one('a[href*="/post/"]')
  if not a:continue
  path=urlparse(a['href']).path.strip('/')
  if path in bycard and path not in [c['slug'] for c in entries]:entries.append(bycard[path])
 if entries:listing['cards']=entries
cards=sorted(bycard.values(),key=lambda c:c.get('date',''),reverse=True)
article_paths={r['slug']:root/'src/data/articles'/r['file'] for r in routes if r['slug'].startswith('post/')}
article_data={slug:json.loads(path.read_text()) for slug,path in article_paths.items()}
category_sets={slug:{c['href'] for c in a.get('categories',[])} for slug,a in article_data.items()}
for slug,article in article_data.items():
 if not category_sets[slug]:continue
 related=[]
 for candidate in [*article.get('related',[]),*cards]:
  other=candidate['slug']
  if other!=slug and other not in {c['slug'] for c in related} and category_sets[slug]&category_sets.get(other,set()):related.append(bycard.get(other,candidate))
  if len(related)==3:break
 article['related']=related;article_paths[slug].write_text(json.dumps(article,ensure_ascii=False))

(root/'src/data/routes.json').write_text(json.dumps(routes,ensure_ascii=False,indent=2));(root/'src/data/seo-baseline.json').write_text(json.dumps([baselines[r['slug']] for r in routes],ensure_ascii=False,indent=2));(root/'src/data/live-robots.json').write_text(json.dumps(robots,indent=2));(root/'src/data/blog-cards.json').write_text(json.dumps(cards,ensure_ascii=False,indent=2));(root/'src/data/blog-listings.json').write_text(json.dumps(listings,ensure_ascii=False,indent=2))
print('Imported',len(routes),'pages and',len(cards),'posts from',source)
