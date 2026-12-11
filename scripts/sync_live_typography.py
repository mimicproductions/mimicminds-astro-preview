"""Build a compact typography reference from the protected desktop/mobile audit."""
import json,re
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
 size=float(a['size'].replace('px',''))
 line=round(float(a['line'].replace('px',''))/size,5) if a['line']!='normal' else 1.3
 return [size,line,weight,'Inter' if 'inter' in font else 'Plex',a['color'],a['bg'] if size<24 else 'none',a['spacing']]
desktop={r['slug']:r['labels'] for r in json.loads((reports/'live-type-full.json').read_text())}
mobile={r['slug']:{key(a['text']):a for a in r['labels']} for r in json.loads((reports/'live-type-mobile-full.json').read_text())}
# Split unchanged rich-text paragraphs so native cards/copy can match the same reference.
source_cache=root.parents[1]/'work/source-brand-current'
for slug,records in desktop.items():
 source=source_cache/(slug+'.html' if slug else 'index.html')
 if not source.exists():continue
 soup=BeautifulSoup(source.read_text(),'html.parser')
 aliases=[]
 for record in records:
  element=soup.find(id=record.get('id'))
  if not element or normalize(element.get_text(' ',strip=True))!=normalize(record['text']):continue
  mobile_record=mobile[slug].get(key(record['text']),record)
  for paragraph in element.select('p,h1,h2,h3,h4,h5,h6'):
   text=paragraph.get_text(' ',strip=True)
   if not text or normalize(text)==normalize(record['text']):continue
   alias=dict(record,text=text,id='');aliases.append(alias)
   mobile[slug].setdefault(key(text),dict(mobile_record,text=text,id=''))
 records.extend(aliases)
styles=[];lookup={};data={};matched=0;missing=[]
for route in json.loads((root/'src/data/routes.json').read_text()):
 slug=route['slug'];soup=BeautifulSoup((root/'dist'/slug/'index.html').read_text(),'html.parser')
 candidates=soup.select('[data-mm-type],.mm-eyebrow,.mm-editorial-kicker,.mm-home h1,.mm-home h2,.mm-home h3,.mm-home p,.mm-brand-page p,.mm-brand-page h1,.mm-brand-page h2,.mm-brand-page h3,.mm-brand-page h4')
 hashes={key(e.get_text(' ',strip=True)) for e in candidates if not e.find_parent(['header','footer'])}
 mapping={}
 ids={e.get("id") for e in candidates if e.get("id")}
 for a in desktop[slug]:
  k=key(a['text'])
  if k not in hashes:continue
  pair=[style(a),style(mobile[slug].get(k,a))];sig=json.dumps(pair)
  if sig not in lookup:lookup[sig]=len(styles);styles.append(pair)
  entry=[lookup[sig],a['text'] if len(a['text'])<100 else None]
  if k not in mapping:mapping[k]=entry
  if a.get('id') in ids:mapping['#'+a['id']]=entry
  matched+=1
 data[slug]=mapping
p=root/'public/assets/preview.js';s=p.read_text();mark='// Measured live typography reference'
if mark in s:s=s[:s.index(mark)]
s+='\n'+mark+' (203 routes, desktop and mobile).\n'
s+='const mmLiveTypeStyles='+json.dumps(styles,separators=(',',':'))+';\nconst mmLiveTypePages='+json.dumps(data,separators=(',',':'))+';\n'
s+=(root/'scripts/live-typography-runtime.js').read_text()
p.write_text(s)
print(json.dumps({'pages':len(data),'matchedTextBlocks':matched,'uniqueStyles':len(styles),'referenceBytes':len(json.dumps(data))}))
