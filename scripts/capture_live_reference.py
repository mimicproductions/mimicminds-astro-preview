"""Read-only pre-cutover capture. No browser, JavaScript or analytics requests."""
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET
import json,sys
root=Path(__file__).resolve().parents[1]
if len(sys.argv)!=2:raise SystemExit('Usage: python3 scripts/capture_live_reference.py OUTPUT_DIRECTORY')
output=Path(sys.argv[1]).resolve();output.mkdir(parents=True,exist_ok=True)
site='https://www.mimicminds.com'
def read(path):
 with urlopen(Request(site+'/'+path,headers={'User-Agent':'MimicMigrationSourceCheck/1.0'}),timeout=60) as response:
  if urlparse(response.url).hostname not in ['www.mimicminds.com','mimicminds.com']:raise ValueError('Unexpected off-site response')
  return response.read()
paths={r['slug'] for r in json.loads((root/'src/data/routes.json').read_text())};sitemaps=['sitemap.xml'];seen=set()
while sitemaps:
 path=sitemaps.pop()
 if path in seen:continue
 seen.add(path);data=read(path);(output/path).write_bytes(data);document=ET.fromstring(data)
 for node in document.findall('.//{*}loc'):
  url=urlparse(node.text or '')
  if url.hostname not in ['www.mimicminds.com','mimicminds.com']:raise ValueError('Unexpected sitemap domain')
  value=url.path.strip('/')
  if document.tag.endswith('sitemapindex'):sitemaps.append(value)
  else:paths.add(value)
def capture(path):
 data=read(path);name=path or 'index';target=output/(name if '.' in name.split('/')[-1] else name+'.html');target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data);return path
with ThreadPoolExecutor(max_workers=8) as pool:captured=list(pool.map(capture,sorted(paths|{'robots.txt','llms.txt','favicon.ico','blog-feed.xml'})))
print(json.dumps({'captured':len(captured),'directory':str(output)}))
