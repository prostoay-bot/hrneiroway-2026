"""Update sitemap dates from first-parent history of significant HTML changes."""
import datetime as dt
import re
import subprocess
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

def git(*args):
    return subprocess.check_output(['git', *args]).decode('utf-8')

class Content(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.skip:
            return
        if tag in ('style', 'noscript', 'template') or (
                tag == 'script' and a.get('type') != 'application/ld+json'):
            self.skip = tag
        elif tag == 'meta' and a.get('name') == 'description':
            self.parts.append(a.get('content') or '')
        elif tag in ('img', 'a'):
            self.parts.extend(a.get(k) or '' for k in ('href', 'src', 'alt'))

    def handle_endtag(self, tag):
        if tag == self.skip:
            self.skip = None

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)

def fingerprint(html):
    parser = Content()
    parser.feed(html)
    parser.close()
    return ' '.join(' '.join(parser.parts).split())

def update(match):
    block = match[0]
    url = re.search(r'<loc>(.*?)</loc>', block)[1]
    parsed = urlsplit(url)
    if parsed.netloc != 'hrneiroway.ru':
        return block
    path = parsed.path[1:] + ('index.html' if parsed.path.endswith('/') else '')
    old = re.search(r'<lastmod>(.*?)</lastmod>', block)
    if not old or not Path(path).is_file():
        return block
    history = git('log', '--first-parent', '--format=%H %ct', '--', path)
    for row in history.splitlines():
        sha, stamp = row.split()
        day = dt.datetime.fromtimestamp(int(stamp), dt.timezone(dt.timedelta(hours=3))).date().isoformat()
        if day <= old[1]:
            break
        before = sha + '^:' + path
        if git('rev-list', '--parents', '-1', sha).count(' ') and git('ls-tree', '--name-only', sha + '^', '--', path).strip():
            if fingerprint(git('show', before)) == fingerprint(git('show', sha + ':' + path)):
                continue
        print(path, old[1], '->', day)
        return block[:old.start(1)] + day + block[old.end(1):]
    return block

if __name__ == '__main__':
    file = Path('sitemap.xml')
    source = file.read_text(encoding='utf8')
    ET.fromstring(source)
    result = re.sub(r'<url>.*?</url>', update, source, flags=re.S)
    ET.fromstring(result)
    if result != source:
        file.write_text(result, encoding='utf8')
