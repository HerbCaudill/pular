"""Make a heading's link id."""
import re,unicodedata
def slug(s):
    s=re.sub(r'<fn[^>]*>|<page[^>]*>','',s.replace('<br/>',' ')); s=re.sub(r'<[^>]+>','',s)
    for a,b in(('&amp;','&'),('&lt;','<'),('&gt;','>'),('ɓ','b'),('Ɓ','b'),('ɗ','d'),('Ɗ','d'),('ƴ','y'),('Ƴ','y'),('ŋ','n')): s=s.replace(a,b)
    s=unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
