"""Read the live text out of an Adobe Illustrator 8 EPS file."""
import re
from fontTools.ttLib import TTFont
MAP=str.maketrans({'å':'ɓ','Å':'Ɓ','∫':'ɓ','ð':'ɗ','Ð':'Ɗ','∂':'ɗ','ý':'ƴ','Ý':'Ƴ','ø':'ŋ','Ø':'Ŋ'})
F={'FougoumbaPlain':'FOUGP___','FougoumbaBold':'FOUGB___','SigonSerifPlain':'SIGOFP__','SigonSansBold':'SIGOSB__','YamberenPlain':'YAMBP___'}
_c={}
def width(font,size,s,d):
    if font not in F: return None
    if font not in _c:
        f=TTFont(f'{d}/{F[font]}.TTF'); _c[font]=(f.getBestCmap(),f['hmtx'],f['head'].unitsPerEm)
    cm,h,u=_c[font]
    return sum(h[cm[ord(c)]][0] if ord(c) in cm else 0 for c in s)*size/u
def curve(v,m): return m is not None and abs(m[1])>1e-6 and abs(m[0])>1e-6
def dec(b):
    out=bytearray();i=0
    while i<len(b):
        c=b[i]
        if c==92:
            m=re.match(rb'[0-7]{3}',b[i+1:i+4])
            if m: out.append(int(m[0],8));i+=4;continue
            out+= {110:b'\n',114:b'\r',116:b'\t'}.get(b[i+1],bytes([b[i+1]]));i+=2;continue
        out.append(c);i+=1
    return out.decode('cp1252','replace')
def parse(path,fonts):
    raw=open(path,'rb').read()
    m=re.search(rb'%%HiResBoundingBox: ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)',raw)
    box=tuple(map(float,m.groups()))
    body=raw[raw.find(b'%%EndSetup'):]
    font=None;size=0;ta=0;col=None;lead=0;objs=[];cur=None;mat=None;pos=(0,0);line=None
    tok=re.compile(rb'(?P<to>\d To\b)|(?P<TO>\bTO\b)|(?P<tp>(?:[-\d.]+ ){6}[-\d.]+ Tp\b)|(?P<tm>(?:[-\d.]+ ){6}Tm\b)|(?P<tf>/_[\w-]+ [-\d. ]+ Tf\b)|(?P<ta>\d Ta\b)|(?P<td>[-\d.]+ [-\d.]+ Td\b)|(?P<k>(?:[\d.]+ ){4}k\b)|(?P<g>[\d.]+ g\b)|(?P<tl>[-\d.]+ [-\d.]+ Tl\b)|(?P<ts>T\*)|(?P<tx>\((?:\\.|[^\\)])*\)\s*T[xXj]\b)|(?P<skip>\((?:\\.|[^\\)])*\))',re.S)
    for m in tok.finditer(body):
        k=m.lastgroup;v=m[0]
        if k=='to': cur=[];pos=[0,0];line=None
        elif k=='tp': mat=tuple(map(float,v.split()[:6]))
        elif k=='tm':
            mat=tuple(map(float,v.split()[:6]));pos=[0,0];line=None
        elif k=='tf':
            a=v.split(); font=a[0][2:].decode();size=float(a[1])
        elif k=='ta': ta=int(v.split()[0])
        elif k=='tl': lead=float(v.split()[0])
        elif k in('k','g'): col=tuple(map(float,v.split()[:-1]))
        elif cur is None: continue
        elif k=='td':
            a=list(map(float,v.split()[:2])); pos=[pos[0]+a[0],pos[1]+a[1]];line=None
        elif k=='ts': pos=[pos[0],pos[1]-lead];line=None
        elif k=='tx':
            s=dec(v[1:v.rfind(b')')])
            if v.endswith(b'TX'): continue  # TX repeats hidden or overflowing text
            if s in('\r','\n'): 
                if v.endswith(b'Tx') : pos=[pos[0],pos[1]-lead];line=None
                continue
            s=s.replace('\x03','').replace('\r','')
            if not s: continue
            if line is None: line={'x':pos[0],'y':pos[1],'runs':[],'align':ta if not curve(v,mat) else 9,'m':mat}; cur.append(line)
            line['runs'].append({'t':s,'font':font,'size':size,'col':col})
        elif k=='TO':
            for l in cur:
                w=0
                for r in l['runs']:
                    w+=width(r['font'],r['size'],r['t'],fonts) or 0
                    r['t']=r['t'].translate(MAP)
                l['w']=w
            if cur: objs.append(cur)
            cur=None
    return box,objs
if __name__=='__main__':
    import sys
    for p in sys.argv[2:]:
        b,o=parse(p,sys.argv[1]); print('##',p,b)
        for l in o:
            print([(''.join(r['t'] for r in x['runs']),round(x['x']),round(x['y']),'w%d'%x['w'],'a%d'%x['align'],{r['font']+':%g'%r['size'] for r in x['runs']}) for x in l])
