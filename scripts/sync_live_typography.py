"""Build a compact typography reference from the protected desktop/mobile audit."""
import json,re,bisect,statistics
from pathlib import Path
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
reports=root.parent
normalize=lambda s:re.sub(r'[\s\u200b\ufeff]+','',s).lower()
def key(s):
 h=2166136261
 for c in normalize(s):h=((h^ord(c))*16777619)&0xffffffff
 return format(h,'x')
def style(a):
 font=a['font'].lower();weight=int(a['weight'])
 if 'semibold' in font:weight=600
 elif 'bold' in font:weight=700
 elif 'medium' in font:weight=500
 elif 'light' in font:weight=300
 size=float(str(a['size']).replace('px',''))
 line=round(float(str(a['line']).replace('px',''))/size,5) if a.get('line') not in ['normal',None] else 'normal'
 family='Inter' if 'inter' in font else 'Plex' if 'plex' in font else 'Madefor' if 'madefor' in font else 'Arial'
 return [size,line,weight,family,a['color'],a['bg'] if size<24 else 'none',a['spacing']]
fresh=reports/'recheck-visible-text.json'
if fresh.exists():
 rows=json.loads(fresh.read_text())
 assert len(rows)==406 and not any(r.get('error') for r in rows),'Complete the desktop/mobile audit before generating references'
 desktop={r['slug']:r['live'] for r in rows if r['width']==1440}
 mobile_rows={r['slug']:r['live'] for r in rows if r['width']==390}
else:
 desktop={r['slug']:r['labels'] for r in json.loads((reports/'live-type-full.json').read_text())}
 mobile_rows={r['slug']:r['labels'] for r in json.loads((reports/'live-type-mobile-full.json').read_text())}
title_file=reports/'recheck-article-titles.json'
if title_file.exists():
 for row in json.loads(title_file.read_text()):
  if row.get('title'):(desktop if row['width']==1440 else mobile_rows)[row['slug']].append(row['title'])
mobile={slug:{key(a['text']):a for a in rows} for slug,rows in mobile_rows.items()}
mobile_ids={slug:{(a.get('id',''),key(a['text'])):a for a in rows if a.get('id')} for slug,rows in mobile_rows.items()}
mobile_tags={slug:{(key(a['text']),a.get('tag','')):a for a in rows} for slug,rows in mobile_rows.items()}
styles=[];lookup={};data={};matched=0;spacing_pages={}
for route in json.loads((root/'src/data/routes.json').read_text()):
 slug=route['slug'];soup=BeautifulSoup((root/'dist'/slug/'index.html').read_text(),'html.parser')
 candidates=soup.select('[data-mm-type],.mm-eyebrow,.mm-editorial-kicker,.mm-home h1,.mm-home h2,.mm-home h3,.mm-home p,.mm-brand-page p,.mm-brand-page h1,.mm-brand-page h2,.mm-brand-page h3,.mm-brand-page h4,.mm-editorial-site h1,.mm-editorial-site h2,.mm-editorial-site h3,.mm-editorial-site h4,.mm-editorial-site p,.mm-included-list li,.mm-shared-faq h2,.mm-shared-faq h3,.mm-shared-faq p,.mm-gallery-caption h2')
 hashes={key(e.get_text(' ',strip=True)) for e in candidates if not e.find_parent('footer') and not any('mm-site-header' in parent.get('class',[]) or 'mm-legacy-header' in parent.get('class',[]) for parent in e.parents if hasattr(parent,'get'))}
 label_keys={key(e.get_text(' ',strip=True)) for e in soup.select('.mm-eyebrow,[data-mm-type=eyebrow],.mm-editorial-kicker')}
 mapping={}
 ids={e.get("id") for e in candidates if e.get("id")}
 desktop_keys={key(d['text']) for d in desktop[slug]}
 records=desktop[slug]+[a for a in mobile_rows[slug] if key(a['text']) not in desktop_keys]
 for a in records:
  k=key(a['text'])
  if k not in hashes and a.get('role')!='article-title':continue
  mobile_style=mobile_ids[slug].get((a.get('id',''),k)) or mobile_tags[slug].get((k,a.get('tag',''))) or mobile[slug].get(k,a)
  pair=[style(a),style(mobile_style)];sig=json.dumps(pair)
  if sig not in lookup:lookup[sig]=len(styles);styles.append(pair)
  entry=[lookup[sig],a['text'] if k in label_keys else None,k,a.get('tag','')]
  if k in mapping and mapping[k][0]!=entry[0]:
   mapping.setdefault(k+'|'+mapping[k][3],mapping[k]);mapping[k+'|'+entry[3]]=entry
  if k not in mapping:mapping[k]=entry
  if a.get('role')=='article-title':mapping['@article-title']=entry
  if a.get('id') in ids:mapping.setdefault('#'+a['id']+'|'+k,entry)
  matched+=1
 data[slug]=mapping
 spacing_pages[slug]={}
 for width,records in [(1440,desktop[slug]),(390,mobile_rows[slug])]:
  def plain_text_box(a):
   r=a.get('rect');size=float(str(a.get('size',0)).replace('px',''))
   if not r or not normalize(a['text']) or not size:return False
   line=a.get('line')
   if not line or line=='normal':line=r['h'] if 1<=r['h']/size<=1.8 else 0
   if not line:return False
   ratio=r['h']/float(line)
   estimate=max(1,len(a['text'])*size*.6/max(1,r['w']))
   return abs(ratio-round(ratio))<.12 and ratio<=estimate*2+2
  visible=[a for a in records if plain_text_box(a) and key(a['text']) in hashes]
  visible.sort(key=lambda a:a['rect']['y']);tops=[a['rect']['y'] for a in visible];pairs={}
  def spacing_key(a):
   k=key(a['text'])
   return '#'+a['id']+'|'+k if a.get('id') in ids else k+'|'+a.get('tag','')
  for a in visible:
   ar=a['rect'];start=bisect.bisect_left(tops,ar['y']+ar['h']-.5)
   for b in visible[start:]:
    br=b['rect'];gap=br['y']-ar['y']-ar['h']
    if gap>80:break
    if key(a['text'])==key(b['text']):continue
    overlap=min(ar['x']+ar['w'],br['x']+br['w'])-max(ar['x'],br['x'])
    if overlap<min(ar['w'],br['w'])*.6:continue
    if gap>=-.5:pairs.setdefault((spacing_key(a),spacing_key(b)),[]).append(max(0,gap))
    break
  spacing_pages[slug][str(width)]=[[a,b,round(statistics.median(gaps),4)] for (a,b),gaps in pairs.items()]

output=root/'src/data/live-typography';output.mkdir(exist_ok=True)
for route in json.loads((root/'src/data/routes.json').read_text()):
 slug=route['slug'];mapping=data[slug];used=sorted({entry[0] for entry in mapping.values()});indices={old:new for new,old in enumerate(used)}
 payload={'styles':[styles[index] for index in used],'types':{k:[indices[entry[0]],*entry[1:]] for k,entry in mapping.items()},'spacing':spacing_pages[slug]}
 (output/route['file']).write_text(json.dumps(payload,separators=(',',':')))
p=root/'public/assets/preview.js';s=p.read_text();mark='// Measured live typography reference'
if mark in s:s=s[:s.index(mark)]
s+='\n'+mark+' (one page reference is embedded by Astro).\n'
s+='const mmLiveTypeData=JSON.parse(document.getElementById("mm-live-typography")?.textContent||"{}");\n'
s+='const mmLiveTypeStyles=mmLiveTypeData.styles||[];\nconst mmLiveTypePages={[document.body.dataset.pageSlug||""]:mmLiveTypeData.types||{}};\nconst mmLiveSpacingPages={[document.body.dataset.pageSlug||""]:mmLiveTypeData.spacing||{}};\n'
s+=(root/'scripts/live-typography-runtime.js').read_text();p.write_text(s)
print(json.dumps({'pages':len(data),'matchedTextBlocks':matched,'uniqueStyles':len(styles),'spacingPairs':sum(len(pairs) for page in spacing_pages.values() for pairs in page.values())}))
