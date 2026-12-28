"""Build Caveat-Yamberen: Caveat plus the hooked letters of Pular (ɓ Ɓ ɗ Ɗ ƴ Ƴ), set 4% tighter.

Run: uvx --from fonttools --with skia-pathops --with brotli python fonts/caveat-yamberen/build.py
It writes the .ttf for the PDFs and drawings and the .woff2 for the app.

Each hook is drawn as one continuous pen stroke that grows out of the letter's own stem, so its
width, slant and rounding follow the letter rather than looking stuck on.
"""
import copy
import math
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.otlLib import builder as otl
from fontTools.ttLib.tables import otTables
import pathops as P
HERE=Path(__file__).parent
t=TTFont(HERE/'Caveat-Regular.ttf'); gs=t.getGlyphSet(); c=t.getBestCmap()
def poly(pts):
    p=P.Path(); q=p.getPen(); q.moveTo(pts[0]); [q.lineTo(z) for z in pts[1:]]; q.closePath(); return p
def base(ch):
    p=P.Path(); gs[c[ord(ch)]].draw(p.getPen(glyphSet=gs)); p.simplify(fix_winding=True); return p
def span(ch,y,near):
    "Horizontal ink span at height y closest to x=near"
    r=P.op(base(ch),poly([(-500,y-.5),(1500,y-.5),(1500,y+.5),(-500,y+.5)]),P.PathOp.INTERSECTION)
    B=[k.bounds for k in r.contours]; return min(((b[0],b[2]) for b in B),key=lambda b:abs((b[0]+b[1])/2-near))
def ink(start,segs,widths,seed=0):
    "One pen stroke: cubic centerline whose width is interpolated through `widths` by arc length"
    pts=[start]; a=start
    for (b,d,e) in segs:
        for i in range(1,61):
            u=i/60; v=1-u; pts.append(tuple(v**3*a[k]+3*v*v*u*b[k]+3*v*u*u*d[k]+u**3*e[k] for k in(0,1)))
        a=e
    L=[0]; [L.append(L[-1]+math.dist(pts[i],pts[i-1])) for i in range(1,len(pts))]; T=L[-1]
    def W(s):
        f=s/T
        for (p,w),(q,x) in zip(widths,widths[1:]):
            if f<=q: k=(f-p)/(q-p); k=k*k*(3-2*k); return w+(x-w)*k
        return widths[-1][1]
    l=[];r=[]
    for i,p in enumerate(pts):
        A=pts[max(0,i-1)];B=pts[min(len(pts)-1,i+1)]; d=math.dist(A,B); n=(-(B[1]-A[1])/d,(B[0]-A[0])/d)
        w=W(L[i])/2; wob=min(1,L[i]/60)*1.3
        l.append((p[0]+n[0]*(w+wob*math.sin(L[i]/31+seed)),p[1]+n[1]*(w+wob*math.sin(L[i]/31+seed)))); r.append((p[0]-n[0]*(w+wob*math.sin(L[i]/43+seed+2)),p[1]-n[1]*(w+wob*math.sin(L[i]/43+seed+2))))
    A,B=pts[-2],pts[-1]; th=math.atan2(B[1]-A[1],B[0]-A[0]); w=W(T)/2
    cap=[(B[0]+w*math.cos(th+math.pi/2-math.pi*i/12)*(1.0),B[1]+w*math.sin(th+math.pi/2-math.pi*i/12)) for i in range(1,12)]
    keep=lambda q:[z for i,z in enumerate(q) if i%3==0 or i==len(q)-1]
    A,B=pts[1],pts[0]; th=math.atan2(B[1]-A[1],B[0]-A[0]); w=W(0)/2
    cap0=[(B[0]+w*math.cos(th+math.pi/2-math.pi*i/12),B[1]+w*math.sin(th+math.pi/2-math.pi*i/12)) for i in range(1,12)]
    return poly(keep(l)+cap+keep(r)[::-1]+cap0)
def stem(ch,y,near,dy=40):
    a=span(ch,y,near); b=span(ch,y+dy,near); m=(sum(a)/2,y); n=(sum(b)/2,y+dy); th=math.atan2(dy,n[0]-m[0]); return m,((n[0]-m[0])/dy),(a[1]-a[0])*math.sin(th)
def arch(ch,y,near,rise,reach,drop,box,end=.80):
    """Continue a stem from height y into an f-like arch."""
    m,sl,w=stem(ch,y,near); s0=stem(ch,y-45,near)[0]
    H=rise-y; ax=m[0]+sl*H*.62; ay=y+H*.72; top=(m[0]+reach*.84,rise); e=(m[0]+reach*.99,rise-drop)
    segs=[((s0[0]+(m[0]-s0[0])/3,s0[1]+15),(m[0]-sl*15,y-15),m),
      ((m[0]+sl*H*.30,y+H*.30),(ax-H*.02,ay-H*.10),(ax+H*.17,ay+H*.09)),
      ((ax+H*.33,ay+H*.24),(top[0]-reach*.17,top[1]+2),(top[0]-reach*.02,top[1]-H*.015)),
      ((top[0]+reach*.17,top[1]-H*.04),(e[0]+reach*.13,e[1]+drop*.46),e)]
    st=ink(s0,segs,[(0,w-2),(.18,w),(.55,w*.93),(.80,w*end),(.93,w*.80),(1,w*.72)])
    return P.op(P.op(base(ch),box,P.PathOp.DIFFERENCE),st,P.PathOp.UNION)
big=2000
G={}
G['ɓ']=(arch('b',400,235,660,232,108,poly([(0,400),(big,400),(big,big),(0,big)])),t['hmtx']['b'][0]+5,0)
def hooked_d(rise,reach,drop): return (arch('d',395,415,rise,reach,drop,poly([(340,395),(big,395),(big,big),(340,big)])),t['hmtx']['d'][0]+45,0)
G['ɗ']=hooked_d(660,226,108)
ym,ysl,yw=stem('y',180,310); y0=stem('y',135,290)[0]
G['ƴ']=(P.op(P.op(base('y'),poly([(235,180),(big,180),(big,big),(235,big)]),P.PathOp.DIFFERENCE),ink(y0,[((y0[0]+15,y0[1]+30),(ym[0]-ysl*15,165),ym),((ym[0]+ysl*75,255),(372,328),(412,386)),((444,432),(514,450),(529,398)),((536,374),(526,354),(512,338))],[(0,yw-2),(.14,yw),(.55,56),(.8,51),(1,42)]),P.PathOp.UNION),t['hmtx']['y'][0]+82,0)
yy=440; mY=span('Y',yy,520)
G['Ƴ']=(P.op(P.op(base('Y'),poly([(400,440),(big,440),(big,big),(400,big)]),P.PathOp.DIFFERENCE),ink((437,380),[((455,400),(473,420),(491,440)),((537,491),(574,552),(622,606)),((664,653),(716,672),(732,630)),((739,609),(730,585),(716,566))],[(0,48),(.15,53),(.55,51),(.8,47),(1,41)]),P.PathOp.UNION),t['hmtx']['Y'][0]+75,0)
B=base('B')
G['Ɓ']=(P.op(B,ink((200,499),[((176,482),(140,488),(137,528)),((134,580),(192,604),(248,619)),((308,635),(372,642),(440,637))],[(0,42),(.1,47),(.4,53),(.7,57),(1,57)],1),P.PathOp.UNION),t['hmtx']['B'][0]+10,10)
D=P.op(base('D'),poly([(0,600),(299,600),(309,640),(0,640)]),P.PathOp.DIFFERENCE)
G['Ɗ']=(P.op(D,ink((150,533),[((126,516),(88,520),(84,562)),((80,612),(136,636),(194,650)),((262,667),(338,679),(420,661))],[(0,42),(.1,47),(.4,54),(.7,61),(1,60)],1),P.PathOp.UNION),t['hmtx']['D'][0]+10,10)
def add_glyph(n,p,adv,sh):
    p.simplify(fix_winding=True); p.convertConicsToQuads(); gp=TTGlyphPen(None); p.draw(TransformPen(Cu2QuPen(gp,1),(1,0,0,1,sh,0))); g=gp.glyph()
    t['glyf'][n]=g; g.recalcBounds(t['glyf']); t['hmtx'][n]=(adv,g.xMin)
for ch,drawn in G.items():
    n='uni%04X'%ord(ch); add_glyph(n,*drawn)
    for x in t['cmap'].tables:
        if x.isUnicode(): x.cmap[ord(ch)]=n

# The hook of ɗ would land on the dot of a following i, as in ɗiɗi, so that pair gets its own letters:
# a ɗ whose hook is higher and more open, and an i whose dot is lower.
add_glyph('uni0257.before_i',*hooked_d(690,232,85))
def lower_dot(name,by):
    g=copy.deepcopy(t['glyf'][name]); start=0
    for end in g.endPtsOfContours:
        contour=range(start,end+1); start=end+1
        if min(g.coordinates[k][1] for k in contour)<350: continue
        for k in contour: x,y=g.coordinates[k]; g.coordinates[k]=(x,y-by)
    low=name+'.low_dot'; t['glyf'][low]=g; g.recalcBounds(t['glyf']); t['hmtx'][low]=t['hmtx'][name]; return low
low_dots={n:lower_dot(n,50) for n in ('i','i.ss01','i.ss02')}

# Caveat is loosely spaced; the book sets it 4% of an em tighter.
for name,(adv,lsb) in list(t['hmtx'].metrics.items()):
    if adv: t['hmtx'][name]=(max(adv-40,0),lsb)

# ɗ is wide enough to keep its hook off a tall letter. Anything that stays below the hook moves back
# in, to sit as close as it does to a plain d. A low-dotted i can't move as far, because of its dot.
order=t.getReverseGlyphMap()
def top(name): return getattr(t['glyf'][name],'yMax',0)
def space(by): return (otl.buildValue({'XAdvance':by}),None)
under_hook=[n for n,(adv,lsb) in t['hmtx'].metrics.items() if adv and 0<top(n)<460]
pairs={('uni0257',n):space(-45) for n in under_hook}
pairs.update({('uni0257.before_i',n):space(-25) for n in low_dots.values()})
# The hook of one ƴ would touch the next in words like feƴƴaa.
pairs['uni01B4','uni01B4']=space(45)
pair=otl.buildPairPosGlyphs(pairs,order)
gpos=t['GPOS'].table
gpos.LookupList.Lookup.append(otl.buildLookup(pair)); gpos.LookupList.LookupCount=len(gpos.LookupList.Lookup)
for f in gpos.FeatureList.FeatureRecord:
    if f.FeatureTag=='kern':
        f.Feature.LookupListIndex.append(len(gpos.LookupList.Lookup)-1); f.Feature.LookupCount=len(f.Feature.LookupListIndex)

# Swap in the ɗi letters. This comes after Caveat's own alternates, so it covers whichever i they chose.
gsub=t['GSUB'].table
def add_substitution(lookup_builder):
    gsub.LookupList.Lookup.append(lookup_builder.build()); gsub.LookupList.LookupCount=len(gsub.LookupList.Lookup)
def single(mapping):
    b=otl.SingleSubstBuilder(t,None); b.mapping=mapping
    b.lookup_index=len(gsub.LookupList.Lookup); add_substitution(b); return b
high_hook=single({'uni0257':'uni0257.before_i'}); low_dot=single(low_dots)
together=otl.ChainContextSubstBuilder(t,None)
together.rules.append(otl.ChainContextualRule([],[['uni0257'],list(low_dots)],[],[[high_hook],[low_dot]]))
add_substitution(together)
for f in gsub.FeatureList.FeatureRecord:
    if f.FeatureTag=='calt':
        f.Feature.LookupListIndex.append(len(gsub.LookupList.Lookup)-1); f.Feature.LookupCount=len(f.Feature.LookupListIndex)

for r in t['name'].names:
    v={1:'Caveat-Yamberen',2:'Regular',3:'Caveat-Yamberen Regular; based on Caveat 2.000',4:'Caveat-Yamberen Regular',6:'CaveatYamberen-Regular',16:'Caveat-Yamberen',17:'Regular'}.get(r.nameID)
    if v: r.string=v
if 'STAT' in t: del t['STAT']
t['OS/2'].usWeightClass=400
t.save(HERE.parent/'CaveatYamberen-Regular.ttf')
t.flavor='woff2'
t.save(HERE.parents[1]/'src/fonts/CaveatYamberen-Regular.woff2')
