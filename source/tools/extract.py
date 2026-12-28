"""Turn the Word manuscript into structured JSON chapters."""
import json,re,sys,os,unicodedata,collections
import xml.etree.ElementTree as E
SRC=sys.argv[1]; OUT=sys.argv[2]; ART=json.load(open(sys.argv[3]))
W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
R='{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
CH=str.maketrans({'å':'ɓ','Å':'Ɓ','∫':'ɓ','ð':'ɗ','Ð':'Ɗ','∂':'ɗ','ý':'ƴ','Ý':'Ƴ','ø':'ŋ','Ø':'Ŋ','\u00ad':None,'\u00a0':' '})
SYM={'F08C':'❶','F08D':'❷','F08E':'❸','F08F':'❹','F090':'❺','F091':'❻','F092':'❼','F093':'❽','F094':'❾','F0E0':'→','F096':'–','F0D3':'✖'}
warn=collections.Counter()
def g(e,k): return e.get(W+k) if e is not None else None
def tag(e): return e.tag.split('}')[1]
sroot=E.parse(SRC+'/word/styles.xml').getroot()
ST={s.get(W+'styleId'):s for s in sroot.iter(W+'style')}
def sname(i): return ST[i].find(W+'name').get(W+'val') if i in ST else i
def on(e): return e.get(W+'val') not in('0','false','none')
def props(rpr):
    d={}
    if rpr is None: return d
    for k in('b','i','caps','vanish'):
        x=rpr.find(W+k)
        if x is not None: d[k]=on(x)
    x=rpr.find(W+'u')
    if x is not None: d['u']=on(x)
    x=rpr.find(W+'rFonts')
    if g(x,'ascii'): d['font']=g(x,'ascii')
    x=rpr.find(W+'vertAlign')
    if x is not None: d['va']=g(x,'val')
    return d
cache={}
def styleprops(i):
    if i in cache: return cache[i]
    s=ST.get(i); d={}
    if s is not None:
        b=s.find(W+'basedOn')
        if b is not None: d=dict(styleprops(g(b,'val')))
        d.update(props(s.find(W+'rPr')))
    cache[i]=d; return d
defstyle=next(i for i,s in ST.items() if s.get(W+'type')=='paragraph' and s.get(W+'default')=='1')
def pid(p):
    x=p.find(W+'pPr/'+W+'pStyle'); return g(x,'val') if x is not None else defstyle
def ps(p): return sname(pid(p))
REL={r.get('Id'):r.get('Target') for r in E.parse(SRC+'/word/_rels/document.xml.rels').getroot()}
def artof(x):
    for y in x.iter():
        if tag(y)=='OLEObject':
            t=REL.get(y.get(R+'id'),''); m=re.search(r'oleObject(\d+)',t)
            if m: return ART['names'][ART['same']['oleObject'+m[1]]]
    return None
class Item: pass
def runs(p):
    """Flatten a paragraph into (text, props) atoms, resolving fields."""
    base=styleprops(pid(p)); out=[]; fld=[]
    def add(t,d): out.append((t,d))
    for r in p.iter(W+'r'):
        rp=r.find(W+'rPr'); d=dict(base); cs=None
        if rp is not None:
            s=rp.find(W+'rStyle')
            if s is not None:
                cs=sname(g(s,'val')); sp=styleprops(g(s,'val'))
                for k,v in sp.items(): d[k]=(d.get(k,False)!=v) if k in('b','i','caps') and v else v if k not in('b','i','caps') else d.get(k,False)
            d.update(props(rp))
        d['cs']=cs
        if d.get('vanish'): continue
        for x in r:
            k=tag(x)
            if k=='fldChar':
                t=g(x,'fldCharType')
                if t=='begin': fld.append({'i':'','res':False})
                elif t=='separate' and fld: fld[-1]['res']=True; add(('fs',fld[-1]['i']),d)
                elif t=='end':
                    if fld: f=fld.pop(); add(('fe',f['i']),d)
            elif k=='instrText': 
                if fld: fld[-1]['i']+=x.text or ''
            elif k=='t': add((x.text or '').translate(CH),d)
            elif k=='tab': add('\t',d)
            elif k=='br':
                if g(x,'type')!='page': add('\n',d)
            elif k=='noBreakHyphen': add('-',d)
            elif k=='sym':
                c=g(x,'char'); 
                if c in SYM: add(SYM[c],d)
                else: warn[('sym',g(x,'font'),c)]+=1; add('⟨%s⟩'%c,d)
            elif k=='footnoteReference': add(('fn',g(x,'id')),d)
            elif k in('object','pict','drawing'):
                a=artof(x)
                if a: add(('art',a),d)
                else: warn['no art']+=1
    return base,out
def esc(s): return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
def fonttype(f):
    if not f: return 'serif'
    if 'Yamberen' in f: return 'hand'
    return 'sans' if f.startswith(('Sigon Sans','Fougoumba','Arial','Helvetica')) else 'serif'
CSMAP={'Normal Pular (Inline)':'term','Defined':'def','e English':'en','T Text English (inline)':'en','e Solution English':'en','Normal French (inline)':'fr','Vocab Comment':None}
BM={}   # bookmark -> (chapter,id,title)
REFS=[]
def markup(p,role=None):
    """Inline markup, relative to the paragraph style's own weight and slant."""
    base,atoms=runs(p); seg=[]; arts=[]; skip=0
    i=0
    while i<len(atoms):
        t,d=atoms[i]
        if isinstance(t,tuple):
            if t[0]=='art': arts.append(t[1])
            elif t[0]=='fn': seg.append(('raw','<fn id="%s"/>'%t[1],d))
            elif t[0]=='fs':
                m=re.search(r'(PAGEREF|REF)\s+(\S+)',t[1])
                if m:
                    j=i+1;res=''
                    while j<len(atoms) and not(isinstance(atoms[j][0],tuple) and atoms[j][0][0]=='fe'):
                        if isinstance(atoms[j][0],str): res+=atoms[j][0]
                        j+=1
                    if m[1]=='PAGEREF': seg.append(('raw','<page to="%s" was="%s"/>'%(m[2],res),d)); i=j
                    else: seg.append(('raw','<ref to="%s"/>'%m[2],d))
            i+=1; continue
        tags=[]; cs=d.get('cs'); sem=CSMAP.get(cs)
        if sem: tags.append(sem)
        b,bb=d.get('b',False),base.get('b',False); it,bi=d.get('i',False),base.get('i',False)
        if sem=='term':
            if not b: tags.append('n')
            if it and not bi: tags.append('i')
        elif sem in('en','fr'): 
            if b and not bb: tags.append('b')
        else:
            if b and not bb: tags.append('b')
            if bb and not b: tags.append('n')
            if it and not bi: tags.append('i')
            if bi and not it: tags.append('r')
        if d.get('va') in('superscript','subscript') : tags.append('sup' if d['va']=='superscript' else 'sub')
        if d.get('u') and sem!='def': tags.append('u')
        if fonttype(d.get('font'))=='hand' and fonttype(base.get('font'))!='hand' and 'u' not in tags: tags.append('hand')
        if fonttype(base.get('font'))=='hand' and fonttype(d.get('font'))!='hand': tags.append('label')
        if d.get('caps') and not base.get('caps'): t=t if t==t.upper() else t; tags.append('caps')
        seg.append((tuple(tags),t,d)); i+=1
    # whitespace never needs styling, except underlined blanks
    out=[]
    for tg,t,d in seg:
        if tg=='raw': out.append([tg,t]); continue
        if not t.strip() and 'u' not in tg and out and out[-1][0]!='raw': out[-1][1]+=esc(t); continue
        if out and out[-1][0]==tg: out[-1][1]+=esc(t)
        else: out.append([tg,esc(t)])
    s=''
    for tg,t in out:
        if tg=='raw': s+=t; continue
        t=re.sub(r' {2,}',' ',t) if 'u' not in tg else t
        if 'u' in tg and re.search(r'^ {2,}| {2,}$',t):
            s+='<blank w="%d">%s</blank>'%(len(t),t.strip()) if t.strip() else '<blank w="%d"/>'%len(t); continue
        if 'u' in tg and not t.strip(): s+='<blank w="%d"/>'%max(len(t),6) if len(t)>1 else t; continue
        if not tg: s+=t; continue
        lead=re.match(r'\s*',t)[0]; core=t.strip(); trail=t[len(t.rstrip()):] if core else ''
        if not core: s+=t; continue
        s+=lead+''.join('<%s>'%x for x in tg)+core+''.join('</%s>'%x for x in reversed(tg))+trail
    s=s.replace('\n','<br/>')
    s=re.sub(r'[ \t]*<br/>[ \t]*','<br/>',s)
    s=re.sub(r'(<br/>)+$','',s); s=re.sub(r'^(<br/>)+','',s)
    return re.sub(r' {2,}',' ',s).strip(' '),arts
def plain(s): 
    s=re.sub(r'<br/>',' ',s); s=re.sub(r'<fn[^>]*>|<page[^>]*>','',s); s=re.sub(r'<[^>]+>','',s)
    return re.sub(r'\s+',' ',s.replace('&amp;','&').replace('&lt;','<').replace('&gt;','>')).strip()
def slug(s):
    s=plain(s).replace('ɓ','b').replace('Ɓ','b').replace('ɗ','d').replace('Ɗ','d').replace('ƴ','y').replace('Ƴ','y').replace('ŋ','n')
    s=unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
def bookmarks(e): return [b.get(W+'name') for b in e.iter(W+'bookmarkStart') if b.get(W+'name')]
# ---------------------------------------------------------------- walk
chapters=[]; cur=None; sec=None; note=None; pend=[]; usedids=set(); num=collections.Counter()
def emit(b): 
    global note
    sec['blocks'].append(b); return b
def last(): return sec['blocks'][-1] if sec['blocks'] else None
def newid(t):
    s=slug(t) or 'section'; k=s; n=2
    while k in usedids: k=f'{s}-{n}'; n+=1
    usedids.add(k); return k
ICON={'icon-cow':'wisdom','icon-key':'key','icon-hut':'culture','icon-lightbulb':'note'}
def cells(tr):
    r=[]
    for tc in tr.findall(W+'tc'):
        pr=tc.find(W+'tcPr'); c={}
        if pr is not None:
            x=pr.find(W+'gridSpan'); 
            if x is not None and int(g(x,'val'))>1: c['cs']=int(g(x,'val'))
            x=pr.find(W+'vMerge')
            if x is not None: c['vm']=g(x,'val') or 'continue'
            x=pr.find(W+'shd')
            if x is not None:
                f=g(x,'fill'); v=g(x,'val')
                if (f and f not in('auto','FFFFFF')) or (v and v.startswith('pct')) : c['shade']=True
                if v and ('Stripe' in v or 'Cross' in v): c['shade']='hatch'
        c['ps']=[(ps(p),)+markup(p) for p in tc.findall(W+'p')]
        c['bm']=bookmarks(tc)
        r.append(c)
    return r
KIND={'Vocab Pular':'pular','Vocab English':'english','Example Pular':'pular','Example':'english','T Head Caps':'head','Head Caps':'head','T Head Ext':'head2','T Head Vert':'vert','T Head Thin':'thin','T Heading Top':'thin','T Text Bold':'form','T Text Plain':'text','T Text Large':'text','T Text Large Bold':'strong','T Ex Pular':'example','T Title':'title','Normal':'text','Body Text 1':'text','m Note':'text','e Text':'prompt','e Solution':'answer','e Match English':'match','tc Pular':'text','tc Text Thin':'list','tc Theme':'head','tc English':'english','Dialogue A':'dialogue','Draft':'draft','Cartoon':'art'}
def cell(c):
    st=c['ps'][0][0]
    for s in c['ps']:
        if s[1]: st=s[0];break
    lines=[s[1] for s in c['ps']]
    return st,lines
def closenote():
    global note
    note=None
def do_table(t):
    global note,sec
    rows=[cells(tr) for tr in t.findall(W+'tr')]
    first=[c['ps'][0][0] for c in rows[0]]
    if first[0]=='m graphic':
        a=rows[0][0]['ps'][0][2]; k=ICON[a[0]]
        note=emit({'type':'note','icon':k,'blocks':[]}); return
    closenote()
    buf=[]
    def flush():
        if buf: table_block(buf[:]); buf.clear()
    for r in rows:
        if r[0]['ps'][0][0]=='heading 2': flush(); section(r[0]['ps'][0][1],r[0]['bm']); continue
        buf.append(r)
    flush()
def split_title(t):
    m=re.match(r'^(.*?)\s*<n>\s*\((.*)\)\s*</n>$',t)
    return {'pular':m[1],'english':m[2]} if m else {'pular':t}
def table_block(rows):
    sts=[[cell(c)[0] for c in r] for r in rows]; txt=[[cell(c)[1] for c in r] for r in rows]; arts=[[sum((s[2] for s in c['ps']),[]) for c in r] for r in rows]
    allst=set(sum(sts,[]))
    ex=cur.get('_ex')
    j=lambda l:'<br/>'.join(l).strip()
    clean=lambda l:re.sub(r'^(<br/>)+|(<br/>)+$','',j(l))
    simple=all('vm' not in c and 'cs' not in c for r in rows for c in r)
    # drawings with writing lines or dialogue beside them
    if any(any(a) for a in arts):
        for r,q,tx,ar in zip(rows,sts,txt,arts):
            if q[0]=='Cartoon Head':
                emit({'type':'cartoon-title','parts':[split_title(clean(x)) for x in tx]}); continue
            a=[x for y in ar for x in y]; other=[[x for x in l if x.strip()] for l,y in zip(tx,ar) if not y]
            blank=max([len(l) for l,y in zip(tx,ar) if not y] or [0])
            if not other: [emit({'type':'art','art':x}) for x in a]
            elif any(other):
                d={'type':'dialogue','art':a[0],'lines':other[0]}
                if len(other)>1: d['right']=other[1]
                emit(d)
            else: emit({'type':'art-lines','art':a[0],'lines':blank})
        return
    if ex is not None and (allst & {'e Solution','e Text','e Match English','Draft'} or allst=={'Body Text 1'}): return ex_table(rows,sts,txt)
    if allst<={'Vocab Pular','Vocab English','Head Caps','T Head Caps'} and allst&{'Vocab Pular'} and not any('cs' in c for r in rows for c in r) and 'T Title' not in sts[0]:
        head=None; body=[]
        for r,s,x in zip(rows,sts,txt):
            if s[0]=='Head Caps': head=[clean(q) for q in x]
            elif any(clean(q) for q in x): body.append(([clean(q) for q in x],s))
        cols=['pular' if q=='Vocab Pular' else 'english' for q in (body[0][1])]
        pv=last()
        if pv and pv['type']=='vocab' and head is None and pv['columns']==cols and pv.get('_open'): pv['rows']+= [b[0] for b in body]; return
        b={'type':'vocab','columns':cols}
        if head and any(head): b['head']=head
        b['rows']=[x for x,_ in body]; b['_open']=True; emit(b); return
    if allst<={'Example Pular','Example'} and simple:
        cols=['pular' if q=='Example Pular' else 'english' for q in sts[0]]
        emit({'type':'examples','columns':cols,'rows':[[clean(x) for x in r] for r in txt if any(clean(x) for x in r)]}); return
    if allst<={'Dialogue A','Dialogue B'}:
        emit({'type':'panels','panels':[[{'text':s[1],**({'reply':True} if s[0]=='Dialogue B' else {})} for s in c['ps'] if s[1].strip()] for r in rows for c in r]}); return
    generic(rows,sts,txt,clean)
def generic(rows,sts,txt,clean):
    title=None
    if sts[0][0]=='T Title': title=clean(txt[0][0]); rows,sts,txt=rows[1:],sts[1:],txt[1:]
    out=[]; open_={}
    for r,s,x in zip(rows,sts,txt):
        o=[];col=0
        for c,q,l in zip(r,s,x):
            n=c.get('cs',1)
            if c.get('vm')=='continue' and col in open_:
                open_[col]['rowspan']=open_[col].get('rowspan',1)+1
                extra=clean(l)
                if extra: open_[col]['text']=(open_[col]['text']+'<br/>'+extra).strip('<br/>') if open_[col]['text'] else extra
                col+=n; continue
            k=KIND.get(q)
            if k is None: warn[('cell',q)]+=1;k='text'
            y={'text':clean(l),'kind':k}
            if n>1: y['colspan']=n
            if c.get('shade'): y['shade']=c['shade'] if c['shade']=='hatch' else True
            if c.get('vm'): open_[col]=y
            else: open_.pop(col,None)
            o.append(y); col+=n
        out.append(o)
    b={'type':'table'}
    if title: b['title']=title
    b['rows']=out; emit(b)
def ex_table(rows,sts,txt):
    head=None
    if sts[0][0]=='T Head Caps': head=[plain('<br/>'.join(x)) for x in txt[0]]; rows,sts,txt=rows[1:],sts[1:],txt[1:]
    st=sts[0]
    if set(sum(sts,[]))=={'e Match English'}: emit({'type':'word-bank','words':[l[0] for r in txt for l in r if l and l[0]]}); return
    if 'e Match English' in st:
        cols=['mark' if i==0 else 'prompt' if s=='e Text' else 'answer' if s=='e Solution' else 'gap' if s=='Body Text 1' else 'match' for i,s in enumerate(st)]
        emit({'type':'matching','columns':[c for c in cols if c!='gap'],'rows':[[l[0].strip() for l,c in zip(r,cols) if c!='gap'] for r in txt if any(l[0].strip() for l in r)]}); return
    if 'Draft' in sum(sts,[]):
        emit({'type':'draw-panels','captions':[l[0] for l in txt[-1]]}); return
    if st==['Body Text 1']: emit({'type':'draw-box'}); return
    if set(st)=={'e Text'} and len(rows)==1:   # two prompts side by side, with room to write
        emit({'type':'columns','columns':[{'prompt':l[0],'lines':len(l)-1} for l in txt[0]]}); return
    ck={'e Text':'prompt','e Solution':'answer','Body Text 1':'given'}
    cols=[ck[s] for s in st]
    # a numbering-only first column carries no text
    dropped=all(not r[0][0].strip() for r in txt) and cols[0]=='prompt' and len(cols)>2
    body=[]
    for r,s in zip(txt,sts):
        o=[]
        for i,l in enumerate(r):
            if dropped and i==0: continue
            l=[x.strip().lstrip('\t').strip() for x in l]
            if cols[i]=='answer' and len(l)>1: o.append(l)
            elif len(l)>1 and cols[i]!='answer': o.append([l[0]]+l[1:])
            else: o.append(l[0])
        body.append(o)
    cols=cols[1:] if dropped else cols
    b={'type':'grid','columns':cols}
    if head: b['head']=head[-len(cols):]
    b['rows']=body
    pv=last()
    if pv and pv['type']=='grid' and pv['columns']==cols and not head: pv['rows']+=body
    else: emit(b)
def section(text,bms):
    global sec
    closenote(); cur.pop('_ex',None)
    k=plain(text).lower()
    sec={'kind':k,'blocks':[]}; cur['sections'].append(sec)
def heading(text,level,p):
    closenote(); cur.pop('_ex',None)
    if not plain(text): return
    b=emit({'type':'heading','level':level,'id':newid(text),'text':text})
    for m in bookmarks(p): BM[m]=(cur['id'],b['id'],plain(text))
def start(kind,topic,n=None):
    global cur,sec,usedids,pend
    cur={'id':slug(topic),'kind':kind}
    if n: cur['number']=n
    cur['topic']=topic; cur['sections']=[]; chapters.append(cur); usedids=set(); sec={'kind':'opening','blocks':[]}; cur['sections'].append(sec); closenote()
MARGIN={'m Note','m Heading','Key Ex Pular','Key Ex English','m Proverb Pular','m Proverb English','m Cartoon Head','m Note#','m Bullet'}
import types
state=types.SimpleNamespace(toc=None,drop=None,items=None)
def para(p):
    global note,sec
    s=ps(p); t,arts=markup(p); bms=bookmarks(p); txt=plain(t)
    if s in('toc 1','toc 2','table of figures','Tablesplitter'): return
    if s=='T Ex Pular':
        if txt: heading(txt,4,p)
        return
    if s=='header':   # the texts' introductions are set in the running-head style
        if re.search(r'\w',txt): closenote(); emit({'type':'p','text':t.strip()})
        return
    if s=='Ch Topic':
        if not txt: return
        m=re.match(r'(Competence|Text)\s*(\d+) \[ (.*?) \]',txt)
        # field results supply the number
        start(m[1].lower(),m[3],int(m[2])); state.toc=None
        for b in bms: BM[b]=(cur['id'],None,m[3])
        return
    if s in('heading 1','Heading 1a'):
        if not txt or txt=='Contents': return
        if cur is None or txt in('Introduction','Overview','Reference Tables'):
            start({'Introduction':'introduction','Overview':'overview','Reference Tables':'reference'}[txt],txt)
        else: cur['title']=t
        for b in bms: BM[b]=(cur['id'],None,txt)
        return
    if cur is None:
        FRONT.append(t); return
    if s=='Ch English': cur['english']=txt.strip('()'); return
    if s=='TOC c Head': state.toc=cur.setdefault('contents',[]); return
    if state.toc is not None:
        if s=='Culture Head': 
            if txt: state.toc.append({'head':txt,'items':[]}); 
            return
        if s=='m Bullet':
            if txt: 
                m=re.search(r'<ref to="([^"]*)"/>',t); it={'text':re.sub(r'<ref[^>]*>','',t)}
                if m: it['ref']=m[1]
                state.toc[-1]['items'].append(it)
            return
        if s not in('Normal','m Vocab'): state.toc=None
    if s=='Culture Head' and note is None and txt: note=emit({'type':'note','icon':'culture','blocks':[]}); warn['headless note']+=1
    if s=='m Vocab':
        if not txt: return
        b=last()
        if not b or b['type']!='gloss': b=emit({'type':'gloss','entries':[]})
        b['entries'].append(t); return
    if s=='m Caption': 
        emit({'type':'caption','text':t}); return
    if s=='Culture Head' or s in MARGIN:
        if note is None:
            if not txt and not arts: return
            note=emit({'type':'note','icon':'continued','blocks':[]}); warn[('orphan margin',s,txt[:40])]+=1
        nb=note['blocks']
        for a in arts: nb.append({'type':'art','art':a})
        if not txt: return
        if s=='Culture Head': nb.append({'type':'heading','text':t})
        elif s=='m Cartoon Head': nb.append({'type':'art-title','text':t})
        elif s=='m Proverb Pular': nb.append({'type':'proverb','pular':t,'english':''})
        elif s=='m Proverb English':
            for q in reversed(nb):
                if q['type']=='proverb': q['english']=(q['english']+' '+t).strip(); break
        elif s=='Key Ex Pular': nb.append({'type':'phrase','pular':t,'english':''})
        elif s=='Key Ex English':
            for q in reversed(nb):
                if q['type']=='phrase': q['english']=(q['english']+' '+t).strip(); break
            else: nb.append({'type':'p','text':t})
        elif s in('m Bullet','m Note#'):
            if nb and nb[-1]['type']=='list': nb[-1]['items'].append(t)
            else: nb.append({'type':'list','items':[t]})
        else: nb.append({'type':'p','text':t})
        return
    if s=='heading 2':
        if txt: section(t,bms)
        return
    if s in('heading 3','Intro Head','Heading 4a','heading 4'):
        if txt: heading(t,4 if s=='Heading 4a' else 3,p)
        for a in arts: emit({'type':'art','art':a})
        return
    ex=cur.get('_ex')
    if s=='e Head':
        closenote()
        if not txt: return
        b=emit({'type':'exercise','id':newid(t),'title':t,'blocks':[]}); cur['_ex']=b; return
    if s=='e Instr':
        if txt: closenote(); emit({'type':'instructions','text':t})
        return
    if s in('e Text','e Solution','e Ex'):
        t=t.strip('\t'); 
        if s=='e Solution':
            v=t.strip().strip('\t').strip(); b=last()
            m=re.match(r'<label>(?:<b>)?(.*?)(?:</b>)?</label>\s*(.*)$',v)
            a={'label':m[1],'text':m[2].strip()} if m else v
            pv=[x for x in sec['blocks'] if x['type']!='note']; b=pv[-1] if pv else None
            if b and b['type']=='items': b['items'][-1]['answers'].append(a)
            elif b and b['type']=='lines': b['count']+=1
            else: emit({'type':'lines','count':1})
            return
        if not txt and '<blank' not in t: return
        closenote()
        m=re.match(r'^<label>|^<b>([AB]):\t?</b>\s*(.*)$',t)
        if s=='e Text' and m and m[1]:
            b=last()
            if not b or b['type']!='conversation': b=emit({'type':'conversation','lines':[]})
            b['lines'].append({'speaker':m[1],'text':m[2].strip()}); return
        if s=='e Ex':
            b=last()
            if not b or b['type']!='statements': b=emit({'type':'statements','lines':[]})
            b['lines'].append(t); return
        pv=[x for x in sec['blocks'] if x['type']!='note' ]; b=pv[-1] if pv else None
        if not b or b['type']!='items': b=emit({'type':'items','items':[]})
        b['items'].append({'prompt':t.replace('\t',' ').strip(),'answers':[]}); return
    if s=='Cartoon Head':
        closenote()
        if txt:
            emit({'type':'cartoon-title','parts':[split_title(t)]})
        return
    if s=='Cartoon' or (arts and not txt):
        for a in arts: closenote(); emit({'type':'art','art':a})
        if txt: warn[('cartoon text',txt)]+=1
        return
    if s in('Vocab Pular','Vocab English'):
        if not txt: return
        closenote(); b=last()
        if s=='Vocab Pular':
            if not b or b['type']!='phrases': b=emit({'type':'phrases','rows':[]})
            b['rows'].append([t,''])
        else:
            if b and b['type']=='phrases': b['rows'][-1][1]=(b['rows'][-1][1]+' '+t).strip()
            else: warn[('stray VE',txt)]+=1; emit({'type':'p','text':t})
        return
    if s in('Example Pular','Example'):
        if not txt: return
        closenote(); 
        if s=='Example Pular': emit({'type':'examples','columns':['pular','english'],'rows':[[c.strip() for c in (t.split('\t')+[''])[:2]]]})
        else:
            b=last()
            if b['type']=='examples' and not b['rows'][-1][-1]: b['rows'][-1][-1]=t
            else: emit({'type':'examples','columns':['english'],'rows':[[t]]})
        return
    if not txt: return
    # drop caps live in their own one-letter paragraph
    if len(txt)==1 and s in('Intro 1','Body Text 1','Text 1','Text'): state.drop=txt; return
    if state.drop and s in('Intro 1','Body Text 1','Text 1','Text'): t=state.drop+t; state.drop=None; dc=True
    else: dc=False
    closenote()
    if s in('Text','Text 1'): emit({'type':'story','text':t,**({'dropCap':True} if dc else {})}); return
    if s in('Intro Bullet','List Bullet'):
        b=last()
        if b and b['type']=='list': b['items'].append(t)
        else: emit({'type':'list','items':[t]})
        return
    if s in('Dialogue A','Dialogue B'): emit({'type':'dialogue-line','text':t}); return
    if s not in('Intro','Intro 1','Body Text','Body Text 1','Normal','Body Text Vocab','Email Address','Draft','e Match English'): warn[('style',s,txt[:50])]+=1
    if '\t' in t: warn[('tab',txt[:60])]+=1
    emit({'type':'p','text':t.replace('\t',' '),**({'dropCap':True} if dc else {})})
FRONT=[]
body=E.parse(SRC+'/word/document.xml').getroot().find(W+'body')
def walk(e):
    for x in e:
        k=tag(x)
        if k=='p': para(x)
        elif k=='tbl': do_table(x)
        elif k=='sdt': walk(x.find(W+'sdtContent'))
walk(body)
FN={}
for f in E.parse(SRC+'/word/footnotes.xml').getroot().iter(W+'footnote'):
    i=g(f,'id'); t=' '.join(markup(p)[0] for p in f.findall(W+'p')).strip()
    if int(i)>0 : FN[i]=re.sub(r'^\s*(<[^>]*>)?\s*','',t) if t.startswith('<sup></sup>') else t
json.dump({'chapters':chapters,'bookmarks':BM,'footnotes':FN,'front':FRONT},open(OUT,'w'),ensure_ascii=False,indent=1)
for k,v in warn.most_common(): print(v,k)
print(len(chapters),[ (c['id'],[ (s['kind'],len(s['blocks'])) for s in c['sections']]) for c in chapters])
