"""Compare built pages against the captured production SEO baseline (requires beautifulsoup4)."""
from pathlib import Path
from bs4 import BeautifulSoup
import json,sys,re,os
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1];baseline=json.loads((root/'src/data/seo-baseline.json').read_text());results=[]
for old in baseline:
 file=(root/'dist'/old['slug']/'index.html') if os.environ.get('SITE_ENV')!='production' or not old['slug'] else root/'dist'/(old['slug']+'.html');errors=[]
 if not file.exists():results.append({'slug':old['slug'],'errors':['missing route']});continue
 s=BeautifulSoup(file.read_text(),'lxml')
 now={'title':s.title.get_text() if s.title else '', 'description':[x.get('content') for x in s.select('meta[name="description"]')], 'canonical':[x.get('href') for x in s.select('link[rel="canonical"]')], 'headings':[[x.name,x.get_text(' ',strip=True)] for x in s.select('h1,h2,h3')], 'jsonld':[json.loads(x.string or x.get_text()) for x in s.select('script[type="application/ld+json"]')], 'social':[[x.get('property') or x.get('name'),x.get('content')] for x in s.select('meta[property^="og:"],meta[name^="twitter:"],meta[property^="twitter:"]')]}
 for key in ['title','description','canonical','jsonld','social']:
  if old[key]!=now[key]:errors.append(key+' differs')
 for heading in old['headings']:
  if heading not in now['headings']:errors.append('missing heading: '+heading[1])
 robots=s.select_one('meta[name="robots"]')
 if os.environ.get('SITE_ENV')=='production':
  expected=json.loads((root/'src/data/live-robots.json').read_text())[old['slug']]
  if [r.get('content','') for r in s.select('meta[name=robots]')]!=expected:errors.append('production robots differs from live')
 elif not robots or 'noindex' not in robots.get('content',''):errors.append('preview noindex missing')
 scripts=[x.get('src') for x in s.select('script[src]')]
 for script in s.select('script[src]'):
  src=script['src'];url=urlparse(src)
  native_form_module=(not url.netloc and script.get('type')=='module' and re.fullmatch(r'/(?:mimicminds-astro-preview/)?_astro/(?:EnquiryForm|_\.\.\.slug_)\.astro_astro_type_script_index_0_lang\.[\w-]+\.js',url.path))
  if not (not url.netloc and url.path.endswith('/assets/preview.js')) and not native_form_module:errors.append('unexpected executable script')
 results.append({'slug':old['slug'] or '/','errors':errors})
report={'pages':len(results),'passed':sum(not x['errors'] for x in results),'failed':[x for x in results if x['errors']], 'checks':['route','title','description','canonical','structured data','social metadata','original headings','environment-specific robots','executable scripts']}
(root/'seo-check-results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2));sys.exit(bool(report['failed']))
