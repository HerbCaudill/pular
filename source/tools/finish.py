"""Tidy the raw extraction into the final content files."""
import json,re,sys,os
d=json.load(open(sys.argv[1])); OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from slug import slug
BM=d['bookmarks']; FN=d['footnotes']; problems=[]
# Word kept these cross-references as frame bookmarks the converter drops; each names a margin note.
NOTE_REFS={'gooto':('ceremonies','gooto'),'goddo':('ceremonies','goddo-goo'),'neldugol':('travel-directions','gifts-and-village-hospitality'),'desiderative':('food','yo-wata'),'tawugol':('useful-advice','tawugol')}
BM.update(NOTE_REFS)
# Wording that only holds for the printed page; the web edition says where the thing is on screen.
SIDES=[('The table to the right shows','The table <print>to the right</print><web>above</web> shows'),('The table to the right gives','The table <print>to the right</print><web>above</web> gives'),('given in the table to the right.','given in the table <print>to the right</print><web>above</web>.'),('are listed to the right.','are listed <print>to the right</print><web>above</web>.'),('(see sidebar)','(see <print>sidebar</print><web>the note</web>)')]
# Exercise items in both published PDFs and the July 2000 manuscript that this manuscript lost.
RESTORED=[('places-things','youre-the-patron','Wait.','Come in.',2),('travel-directions','fear-loathing-in-the-fuuta','I’m scared of your wife.','Don’t be afraid, we won’t have an accident.',1)]
def plain(s): return re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',s.replace('<br/>',' '))).replace('&amp;','&').strip()
def fix(s):
    s=re.sub(r'<caps>([^A-Za-zÀ-ſƁ-ɗ]*)</caps>',r'\1',s)
    def pg(m):
        b=BM.get(m[1])
        if not b: problems.append(('unresolved',m[1],m[2])); return m[2]
        return '<page to="%s"/>'%('/'.join(x for x in b[:2] if x))
    s=re.sub(r'<page to="([^"]*)" was="([^"]*)"/>',pg,s)
    s=re.sub(r'<ref to="[^"]*"/>','',s)
    s=re.sub(r'(<blank[^>]*/>|</blank>) ([.,;?!])',r'\1\2',s)
    s=re.sub(r'\t','  ',s) if '\t' in s else s
    for a,b in SIDES: s=s.replace(a,b)
    return s.strip()
def ans(a):
    if isinstance(a,dict): return {'label':a['label'],'text':ans(a['text'])}
    m=re.match(r'^<b><label>(.*?)</label></b>\s*(.*)$',a,re.S) or re.match(r'^<label>(.*?)</label>\s*(.*)$',a,re.S)
    if m: return {'label':m[1],'text':fix(re.sub(r'\s+',' ',m[2]))}
    return fix(re.sub(r'\s+',' ',a))
def deep(x):
    if isinstance(x,str): return fix(x)
    if isinstance(x,list): return [deep(y) for y in x]
    if isinstance(x,dict): return {k:([ans(z) for z in v] if k=='answers' else deep(v)) for k,v in x.items() if not k.startswith('_')}
    return x
def merge(bl):
    """A table that a margin note interrupted is one table."""
    out=[]
    for b in bl:
        if b['type'] in('grid','vocab','matching','examples') and not b.get('head'):
            for i in range(len(out)-1,-1,-1):
                if out[i]['type']=='note': continue
                p=out[i]
                if p['type']==b['type'] and p['columns']==b['columns'] and (b['type']!='examples' and i<len(out)-1 or b['type']=='grid'): p['rows']+=b['rows']; b=None
                break
        if b: out.append(b)
    return out
def captions(bl):
    """A caption belongs to the drawing before it."""
    out=[]
    for b in bl:
        a=next((x for x in reversed(out) if x['type']=='art'),None)
        if b['type']=='caption' and a is not None and 'caption' not in a: a['caption']=b['text']; continue
        out.append(b)
    return out
def marginalia(bl):
    """The key to the margin notes sat in a frame; anchor it where the book explains its own layout."""
    i=next((k for k,b in enumerate(bl) if b.get('id')=='marginalia'),None)
    if i is None: return bl
    group=bl[i+1:i+4]; assert all(b['type']=='note' for b in group); group[0]['title']=bl[i]['text']
    rest=bl[:i]+bl[i+4:]; k=next(k for k,b in enumerate(rest) if b['type']=='p' and b['text'].startswith('Each chapter includes'))
    return rest[:k]+group+rest[k:]
# Word floated these tables beside the text. `beside` counts the blocks that share their width;
# `margin` puts them in the margin. Two of them were anchored just before the heading they belong under.
LAYOUT={('greetings',None,33):{'beside':8,'wide':True},('family',None,8):{'beside':3},('places-things','Some sample plurals',12):{'beside':3},
 ('places-things','All 24 class articles',11):{'beside':4},('places-things','Three types of verbs',4):{'beside':2},('food','Stative verb endings',4):{'beside':4},
 ('food','Stative pronouns',9):{'beside':2},('food','Some intensifiers',11):{'margin':True},('ceremonies','Participle forms',5):{'margin':True},('ceremonies','Some common adjectives',14):{'beside':5}}
PULAR_HEADS=('on<br/>','ndun<br/>')
def sentence_case(t):
    """The manuscript set table headings in capitals, so how each was typed never showed."""
    if t=='FOsRM': return 'Form'      # printed FOSRM; the three sister tables say FORM
    if t.startswith(PULAR_HEADS): return t
    parts=re.split(r'(<[^>]*>)',t); done=False
    for i,p in enumerate(parts):
        if p.startswith('<') or not p: continue
        p=re.sub(r'\b(english|pular)\b',lambda m:m[1].capitalize(),p.lower())
        if not done and re.search(r'\w',p):
            if not p[0].isdigit(): p=p[:re.search(r'\w',p).start()]+p[re.search(r'\w',p).start()].upper()+p[re.search(r'\w',p).start()+1:]
            done=True
        parts[i]=p
    return ''.join(parts)
def tables(cid,bl):
    for b in bl:
        if b['type']=='exercise': tables(cid,b['blocks'])
        if b['type'] in('grid','vocab') and 'head' in b: b['head']=[sentence_case(h) for h in b['head']]
        if b['type']!='table': continue
        if all(len(r)==2 and [x['kind'] for x in r]==['word','english'] for r in b['rows']):   # a word list with stray merged cells
            b.update(type='vocab',columns=['pular','english'],rows=[[x['text'] for x in r] for r in b['rows']]); continue
        if 'title' in b: b['title']=sentence_case(b['title'])
        for r in b['rows']:
            for x in r:
                if x['kind'] in('head','head2','vert'): x['text']=sentence_case(x['text'])
                # an example's translation is the lines with no highlighted ending
                if x['kind']=='example': x['text']='<br/>'.join(l if '<b>' in l or '<en>' in l or not re.search(r'\w',l) else '<i>%s</i>'%l for l in x['text'].split('<br/>'))
        b.update(LAYOUT.get((cid,b.get('title'),len(b['rows'])),{}))
    out=[]
    for b in bl:
        if b['type']=='heading' and out and out[-1]['type']=='table' and ('beside' in out[-1] or 'margin' in out[-1]): t=out.pop(); out+=[b,t]
        else: out.append(b)
    for b in out:
        if b['type'] in('heading',): b['text']=re.sub(r'\s*<br/>\s*',' ',b['text'])
    if cid=='reference-tables':
        for b in out:
            if b['type']!='heading': continue
            if 'continued' in b['text']: b['only']='print'
            if ';' in b['text']: b['level']=4
    return out
chapters=[]
for c in d['chapters']:
    if c['id']=='overview': continue
    for s in c['sections']:
        bl=[]; ex=None
        for b in s['blocks']:
            if b['type']=='exercise': ex=b; bl.append(b); continue
            if b['type']=='heading': ex=None
            if ex is not None:
                if b['type']=='instructions' and all(x['type']=='note' for x in ex['blocks']) and 'instructions' not in ex: ex['instructions']=b['text']
                else: ex['blocks'].append(b)
            else: bl.append(b)
        for b in bl:
            if b['type']=='exercise':
                # margin notes sit beside the page, so they belong to the section, not the exercise
                b['blocks']=merge(b['blocks'])
        s['blocks']=tables(c['id'],marginalia(captions(merge(bl))))
    c['sections']=[s for s in c['sections'] if s['blocks']]
    # margin-note headings are link targets too
    blocks=[b for s in c['sections'] for b in s['blocks']]; blocks+=[x for b in blocks if b['type']=='exercise' for x in b['blocks']]
    ids={b['id'] for b in blocks if 'id' in b}; heads={plain(b['text']):b['id'] for b in blocks if b['type']=='heading'}
    for b in blocks:
        if b['type']!='note': continue
        for h in b['blocks']:
            if h['type']!='heading': continue
            if b['icon']!='key': h['text']=h['text'].replace('<br/>',' ')
            i=k=slug(h['text']); n=2
            while i in ids: i='%s-%d'%(k,n); n+=1
            ids.add(i); h['id']=i
            for t in [h['text'],*h['text'].split('<br/>'),h['text'].replace('<br/>',' – ')]: heads.setdefault(plain(t),i)
    for cid,eid,after,prompt,answers in RESTORED:
        if cid!=c['id']: continue
        ex=next(b for b in blocks if b.get('id')==eid); its=next(b for b in ex['blocks'] if b['type']=='items')['items']
        k=next(i for i,x in enumerate(its) if x['prompt']==after); its.insert(k+1,{'prompt':prompt,'answers':['']*answers})
    for h in c.get('contents',[]):
        for it in h['items']:
            it['text']=re.sub(r'\s*<br/>\s*',' ',it['text'])
            r=it.pop('ref',None)
            if r and r in BM: it['to']=BM[r][1]
            else: it['to']=heads.get(plain(it['text']))
            if not it['to']: problems.append(('contents',c['id'],it['text']))
        h['items']=[{'text':i['text'],**({'to':i['to']} if i.get('to') else {})} for i in h['items']]
    c=deep(c)
    # footnotes travel with their chapter, numbered from 1
    ids=[]
    txt=json.dumps(c,ensure_ascii=False)
    for i in re.findall(r'<fn id=\\"(\d+)\\"/>',txt): 
        if i not in ids: ids.append(i)
    for n,i in enumerate(ids,1): txt=txt.replace('<fn id=\\"%s\\"/>'%i,'<fn@%d/>'%n)
    txt=re.sub(r'<fn@(\d+)/>',r'<fn id=\\"\1\\"/>',txt)
    c=json.loads(txt)
    if ids: c['footnotes']=[fix(FN[i]) for i in ids]
    for k in('title','english','topic'):
        if k in c: c[k]=plain(c[k])
    chapters.append(c)
order=[]
for i,c in enumerate(chapters):
    f='%02d-%s.json'%(i,c['id']); order.append(f)
    json.dump(c,open(os.path.join(OUT,f),'w'),ensure_ascii=False,indent=1)
json.dump({'chapters':chapters},open('final.json','w'),ensure_ascii=False)
print(order); print(problems)
for c in chapters:
    for m in re.finditer(r'.{60}<page to=\\"([^"]*)\\"/>.{0,25}',json.dumps(c,ensure_ascii=False)): print(c['id'],'|',m[0])
