"""Compare built pages against the captured production SEO baseline (requires beautifulsoup4)."""
from pathlib import Path
from bs4 import BeautifulSoup
import json,sys
root=Path(__file__).resolve().parents[1];baseline=json.loads((root/'src/data/seo-baseline.json').read_text());results=[]
for old in baseline:
 file=root/'dist'/old['slug']/'index.html';errors=[]
 if not file.exists():results.append({'slug':old['slug'],'errors':['missing route']});continue
 s=BeautifulSoup(file.read_text(),'lxml')
 now={'title':s.title.get_text() if s.title else '', 'description':[x.get('content') for x in s.select('meta[name="description"]')], 'canonical':[x.get('href') for x in s.select('link[rel="canonical"]')], 'headings':[[x.name,x.get_text(' ',strip=True)] for x in s.select('h1,h2,h3')], 'jsonld':[json.loads(x.string or x.get_text()) for x in s.select('script[type="application/ld+json"]')], 'social':[[x.get('property') or x.get('name'),x.get('content')] for x in s.select('meta[property^="og:"],meta[name^="twitter:"],meta[property^="twitter:"]')]}
 for key in ['title','description','canonical','jsonld','social']:
  if old[key]!=now[key]:errors.append(key+' differs')
 for heading in old['headings']:
  if heading not in now['headings']:errors.append('missing heading: '+heading[1])
 robots=s.select_one('meta[name="robots"]')
 if not robots or 'noindex' not in robots.get('content',''):errors.append('preview noindex missing')
 scripts=[x.get('src') for x in s.select('script[src]')]
 if any(not x.endswith('/assets/preview.js') for x in scripts):errors.append('unexpected executable script')
 results.append({'slug':old['slug'] or '/','errors':errors})
report={'pages':len(results),'passed':sum(not x['errors'] for x in results),'failed':[x for x in results if x['errors']], 'checks':['route','title','description','canonical','structured data','social metadata','original headings','preview noindex','executable scripts']}
(root/'seo-check-results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2));sys.exit(bool(report['failed']))
