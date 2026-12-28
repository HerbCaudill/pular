"""Compare every word of the manuscript, and of the published PDF, with the content files."""
import json,re,sys,glob,collections
import xml.etree.ElementTree as E
W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
CH=str.maketrans({'å':'ɓ','Å':'Ɓ','∫':'ɓ','ð':'ɗ','Ð':'Ɗ','∂':'ɗ','ý':'ƴ','Ý':'Ƴ','ø':'ŋ','Ø':'Ŋ','\u00ad':None,'\u00a0':' ','ﬁ':'fi','ﬂ':'fl'})
toks=lambda s: re.findall(r"[^\W\d_]+",s.lower())
def docwords(f):
    out=[]; r=E.parse(f).getroot()
    for p in r.iter(W+'p'):
        t=''; depth=0
        for x in p.iter():
            k=x.tag.split('}')[1]
            if k=='t': t+=x.text or ''
            elif k in('tab','br','noBreakHyphen'): t+=' '
        out+=toks(t.translate(CH))
    return collections.Counter(out)
def strings(x,k=None):
    if isinstance(x,str):
        if k not in('type','kind','art','id','to','icon','columns','shade'): yield x
        elif k=='columns' and x not in('pular','english','prompt','answer','given','mark','match'): yield x
    elif isinstance(x,list):
        for y in x: yield from strings(y,k)
    elif isinstance(x,dict):
        for a,y in x.items(): yield from strings(y,a)
js=collections.Counter()
for f in sorted(glob.glob(sys.argv[2]+'/*.json')):
    for s in strings(json.load(open(f))): js.update(toks(re.sub(r'<br/>',' ',re.sub(r'<(?!br/)[^>]+>','',s)).replace('&amp;','&')))
doc=docwords(sys.argv[1]+'/word/document.xml')+docwords(sys.argv[1]+'/word/footnotes.xml')
print('manuscript words',sum(doc.values()),'json words',sum(js.values()))
print('ONLY/more in manuscript:',sorted(((w,n) for w,n in (doc-js).items()),key=lambda q:-q[1]))
print('more in json:',sorted(((w,n) for w,n in (js-doc).items()),key=lambda q:-q[1]))
if len(sys.argv)>3:
    pub=collections.Counter(toks(open(sys.argv[3]).read().translate(CH)))
    art=collections.Counter()
    for f in glob.glob(sys.argv[4]+'/*.svg'): art.update(toks(re.sub(r'<style.*?</style>','',re.sub(r'<[^>]+>',' ',open(f).read()),flags=re.S)))
    print('in published PDF, in neither content nor art:',sorted(((w,n) for w,n in pub.items() if w not in js and w not in art and len(w)>2),key=lambda q:-q[1]))
