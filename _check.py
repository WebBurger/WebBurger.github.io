from html.parser import HTMLParser
import re
from collections import Counter

html = open('index.html', encoding='utf-8').read()
css = open('styles.css', encoding='utf-8').read()
js = open('script.js', encoding='utf-8').read()

# basic parse
class P(HTMLParser):
    def error(self, message):
        print('HTML_PARSE_ERR', message)
p = P()
try:
    p.feed(html)
    print('HTML_PARSE_OK')
except Exception as e:
    print('HTML_PARSE_ERR', e)

ids = re.findall(r'\bid="([^"]+)"', html)
dups = {k:v for k,v in Counter(ids).items() if v>1}
print('IDS=', len(ids), 'DUPS=', dups)

# check href/src references exist
refs = re.findall(r'''(?:src|href)=["']([^"']+)["']''', html)
missing = []
for r in refs:
    if r.startswith(('http','https','mailto:','tel:','#','data:')):
        continue
    # strip query
    r2 = r.split('?')[0].split('#')[0]
    if not r2:
        continue
    import os
    if not os.path.exists(r2):
        missing.append(r)
print('MISSING_REFS=', missing)

# check css url refs
css_refs = re.findall(r'''url\(["']?([^"')]+)["']?\)''', css)
missing_css = []
for r in css_refs:
    if r.startswith(('http','https','data:')):
        continue
    import os
    if not os.path.exists(r):
        missing_css.append(r)
print('MISSING_CSS_REFS=', missing_css)

# simple JS balance checks
pairs = {'(':')','[':']','{':'}'}
stack = []
# naive but useful
for i,c in enumerate(js):
    if c in '([{': stack.append((c,i))
    elif c in ')]}':
        if not stack: 
            print('JS_EXTRA_CLOSE', c, i)
        else:
            top = stack.pop()
            if pairs[top[0]] != c:
                print('JS_MISMATCH', top, c, i)
if stack:
    print('JS_UNCLOSED', stack[-3:])
else:
    print('JS_BALANCE_OK')

# check for common issues
print('HAS_CONSOLE_ERROR=', 'console.error' in js)
print('HAS_MAILTO=', 'mailto:' in html.lower() or 'mailto:' in js.lower())
print('HAS_VIEWPORT=', 'name="viewport"' in html)
print('HAS_LANG=', 'lang="ru"' in html)
print('FORMS=', len(re.findall(r'<form\b', html)))
print('FORM_STATUS_NODES=', html.count('form__status'))
