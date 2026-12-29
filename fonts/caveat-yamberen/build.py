"""Build Caveat-Yamberen: Caveat with the hooked letters of Pular (ɓ Ɓ ɗ Ɗ ƴ Ƴ), set 4% tighter, and
with more of the variety and the joins of real handwriting.

Run: uvx --from fonttools --with skia-pathops --with brotli --with numpy python fonts/caveat-yamberen/build.py
It writes the .ttf for the PDFs and drawings and the .woff2 for the app.

- Each hook is one continuous pen stroke that grows out of the letter's own stem, so its width, slant
  and rounding follow the letter rather than looking stuck on.
- Caveat draws each letter up to three times, as a, a.ss01 and a.ss02. `chosen` keeps the drawings that
  could come from one hand. Each letter then has nine forms, which are its drawings very slightly
  tilted and resized. The text runs through the nine in turn, so no two nearby letters are the same.
- Letters that end in a stroke reach out to the next one. Those forms end in `.join`.
- The spacing of small letters is worked out from their outlines: they touch where a stroke leads into
  the next letter, and otherwise sit close.
- Last of all, every letter moves a little closer to the next, by TRACKING.
- Before a small letter, an apostrophe drops into the gap. A few other pairs have forms of their own.
"""
import copy
import functools
import math
import sys
from pathlib import Path
import numpy as np
import pathops as P
from fontTools import subset
from fontTools.misc.transform import Transform
from fontTools.otlLib import builder as otl
from fontTools.pens.basePen import decomposeQuadraticSegment
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables

HERE=Path(__file__).parent
big=2000
t=TTFont(HERE/'Caveat-Regular.ttf')
LOWER='abcdefghijklmnopqrstuvwxyz'
CAPITALS=LOWER.upper()

# Keep the Latin letters and their alternates. The rules that pick an alternate are replaced below.
keep=subset.Subsetter(subset.Options(layout_features=['liga','kern','mark','mkmk','ccmp','locl'],glyph_names=True,notdef_outline=True,name_IDs=['*'],hinting=True))
keep.populate(unicodes=[*range(0x20,0x250),*range(0x300,0x370),*range(0x2000,0x2070),0x20AC,0x2122,0x2212],
    glyphs=[f'{ch}.{alternate}' for ch in LOWER+CAPITALS for alternate in ('ss01','ss02')])
keep.subset(t)
gs=t.getGlyphSet(); c=t.getBestCmap()

# --- Drawing ---

def poly(pts):
    p=P.Path(); q=p.getPen(); q.moveTo(pts[0]); [q.lineTo(z) for z in pts[1:]]; q.closePath(); return p
def above(y,x=0): return poly([(x,y),(big,y),(big,big),(x,big)])
def drawing(name):
    p=P.Path(); gs[name].draw(p.getPen(glyphSet=gs)); p.simplify(fix_winding=True); return p
def cut(p,q): return P.op(p,q,P.PathOp.DIFFERENCE)
def join(p,q): return P.op(p,q,P.PathOp.UNION)
def span(name,y,near):
    "Horizontal ink span at height y closest to x=near"
    r=P.op(drawing(name),poly([(-500,y-.5),(1500,y-.5),(1500,y+.5),(-500,y+.5)]),P.PathOp.INTERSECTION)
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
def stem(name,y,near,dy=40):
    "Where a stem crosses height y, how far it leans and how thick it is"
    a=span(name,y,near); b=span(name,y+dy,near); m=(sum(a)/2,y); n=(sum(b)/2,y+dy); th=math.atan2(dy,n[0]-m[0]); return m,((n[0]-m[0])/dy),(a[1]-a[0])*math.sin(th)
def arch(name,y,near,rise,reach,drop,box,end=.80):
    """Continue a stem from height y into an f-like arch."""
    m,sl,w=stem(name,y,near); s0=stem(name,y-45,near)[0]
    H=rise-y; ax=m[0]+sl*H*.62; ay=y+H*.72; top=(m[0]+reach*.84,rise); e=(m[0]+reach*.99,rise-drop)
    segs=[((s0[0]+(m[0]-s0[0])/3,s0[1]+15),(m[0]-sl*15,y-15),m),
      ((m[0]+sl*H*.30,y+H*.30),(ax-H*.02,ay-H*.10),(ax+H*.17,ay+H*.09)),
      ((ax+H*.33,ay+H*.24),(top[0]-reach*.17,top[1]+2),(top[0]-reach*.02,top[1]-H*.015)),
      ((top[0]+reach*.17,top[1]-H*.04),(e[0]+reach*.13,e[1]+drop*.46),e)]
    st=ink(s0,segs,[(0,w-2),(.18,w),(.55,w*.93),(.80,w*end),(.93,w*.80),(1,w*.72)])
    return P.op(P.op(drawing(name),box,P.PathOp.DIFFERENCE),st,P.PathOp.UNION)
def add_glyph(n,p,adv,sh=0):
    p.simplify(fix_winding=True); p.convertConicsToQuads(); gp=TTGlyphPen(None); p.draw(TransformPen(Cu2QuPen(gp,1),(1,0,0,1,sh,0))); g=gp.glyph()
    t['glyf'][n]=g; g.recalcBounds(t['glyf']); t['hmtx'][n]=(adv,g.xMin)
def width(name): return t['hmtx'][name][0]
# The drawings to use of the letters where Caveat's three don't look like the same person's writing: only
# the y with a cup and a curled tail, the open k, the p and m that start without a flag, the t and u with
# a foot, and the n that can't be taken for a u.
chosen={'y':['y'],'k':['k','k.ss01'],'n':['n','n.ss01'],'ntilde':['ntilde','ntilde.ss01'],'p':['p','p.ss02'],
  'm':['m','m.ss02'],'t':['t','t.ss01'],'u':['u','u.ss01'],'o':['o','o.ss02']}
def drawings(name):
    return [n for n in chosen.get(name,(name,name+'.ss01',name+'.ss02')) if n in t['glyf'].glyphs]
t['glyf']['y']=copy.deepcopy(t['glyf']['y.ss01']); t['hmtx']['y']=t['hmtx']['y.ss01']

def lean(name,by):
    "Slant a letter further to the right, by so much for each unit of height"
    g=t['glyf'][name]; g.coordinates=type(g.coordinates)([(round(x+by*(y-150)),y) for x,y in g.coordinates]); g.recalcBounds(t['glyf']); t['hmtx'][name]=(width(name),g.xMin)
# Caveat's three i's each lean differently, which shows in words with ii.
lean('i.ss01',.10); lean('i.ss02',-.14)
# They also share the first one's dot, because the others look like accents.
def parts(name):
    dot=[]; rest=[]
    for contour in drawing(name).contours: (dot if contour.bounds[1]>400 else rest).append(contour)
    return dot,rest
def moved(contours,dx,dy=0):
    p=P.Path()
    for contour in contours: contour.draw(TransformPen(p.getPen(),(1,0,0,1,dx,dy)))
    return p
for source in ('i.ss01','i.ss02'):
    dot,(rest)=parts('i')[0],parts(source)[1]
    top_of=lambda contours: max(contours,key=lambda k:k.bounds[3]).bounds[2]
    add_glyph(source,join(moved(rest,0),moved(dot,top_of(rest)-top_of(parts('i')[1]))),width(source))

# --- The hooked letters ---

def hooked_b(name): return arch(name,400,235,660,232,108,above(400))
def hooked_d(name,rise=660,reach=226,drop=108): return arch(name,395,415,rise,reach,drop,above(395,340))
def hooked_y(name):
    # the hook is high enough for a small letter to tuck in under it
    m,sl,w=stem(name,180,310); start=stem(name,135,290)[0]
    return join(cut(drawing(name),above(180,235)),ink(start,[((start[0]+15,start[1]+30),(m[0]-sl*15,165),m),
      ((m[0]+sl*85,265),(372,366),(416,436)),((450,488),(530,508),(548,456)),((555,434),(547,414),(534,398))],
      [(0,w-2),(.14,w),(.55,56),(.8,51),(1,42)]))
# The hook already draws the eye, so these letters have one drawing each and hardly vary.
hooked={'uni0253':('b',hooked_b,5),'uni0257':('d',hooked_d,45),'uni01B4':('y',hooked_y,75)}
for n,(plain,hook,wider) in hooked.items(): add_glyph(n,hook(plain),width(plain)+wider)
# The hook of ɗ would land on the dot of a following i, as in ɗiɗi, so there it is higher and more open.
add_glyph('uni0257.high',hooked_d('d',690,232,85),width('d')+45)

add_glyph('uni01B3',join(cut(drawing('Y'),above(440,400)),ink((437,380),[((455,400),(473,420),(491,440)),((537,491),(574,552),(622,606)),((664,653),(716,672),(732,630)),((739,609),(730,585),(716,566))],[(0,48),(.15,53),(.55,51),(.8,47),(1,41)])),width('Y')+75)
add_glyph('uni0181',join(drawing('B'),ink((200,499),[((176,482),(140,488),(137,528)),((134,580),(192,604),(248,619)),((308,635),(372,642),(440,637))],[(0,42),(.1,47),(.4,53),(.7,57),(1,57)],1)),width('B')+10,10)
add_glyph('uni018A',join(cut(drawing('D'),poly([(0,600),(299,600),(309,640),(0,640)])),ink((150,533),[((126,516),(88,520),(84,562)),((80,612),(136,636),(194,650)),((262,667),(338,679),(420,661))],[(0,42),(.1,47),(.4,54),(.7,61),(1,60)],1)),width('D')+10,10)
for n,code in {'uni0253':0x253,'uni0257':0x257,'uni01B4':0x1B4,'uni01B3':0x1B3,'uni0181':0x181,'uni018A':0x18A}.items():
    for x in t['cmap'].tables:
        if x.isUnicode(): x.cmap[code]=n

# --- Other drawings ---

def composite(name,parts,adv):
    pen=TTGlyphPen(t['glyf'])
    for part,transform in parts: pen.addComponent(part,transform)
    g=pen.glyph(); g.flags=0; t['glyf'][name]=g; g.recalcBounds(t['glyf']); t['hmtx'][name]=(round(adv),g.xMin)
# a narrower tilde than Caveat's, so that two can stand side by side in ññ
for source,dx in (('n',94),('n.ss01',92)): composite('ntilde'+source[1:],[(source,(1,0,0,1,0,0)),('tilde',(.8,0,0,.95,dx,30))],width(source))

def move_dot(name,suffix,dx,dy):
    g=copy.deepcopy(t['glyf'][name]); start=0
    for end in g.endPtsOfContours:
        contour=range(start,end+1); start=end+1
        if min(g.coordinates[k][1] for k in contour)<350: continue
        for k in contour: x,y=g.coordinates[k]; g.coordinates[k]=(x+dx,y+dy)
    t['glyf'][name+suffix]=g; g.recalcBounds(t['glyf']); t['hmtx'][name+suffix]=t['hmtx'][name]

# The second j of jj has a short tail, so that it can sit close to the first without crossing it.
m,sl,w=stem('j',-60,90)
add_glyph('j.short',join(cut(drawing('j'),poly([(-300,-400),(big,-400),(big,-60),(-300,-60)])),
  ink((m[0]+sl*40,-20),[((m[0]+sl*20,-40),(m[0]+sl*5,-55),m),((m[0]-28,-122),(m[0]-52,-160),(m[0]-92,-176))],[(0,w),(.4,w),(1,40)])),width('j'))

# A stroke that leaves the end of a letter and climbs into the side of the next one: where it starts,
# inside the letter's last stroke, then a curve or two.
exits={
  'e':((300,66),[((318,82),(336,96),(352,112)),((372,132),(388,152),(402,182))]),
  'e.ss01':((300,48),[((318,62),(336,78),(352,96)),((372,118),(388,142),(402,174))]),
  'e.ss02':((296,76),[((314,90),(334,106),(350,122)),((370,142),(388,160),(402,190))]),
  'u':((372,36),[((386,22),(404,28),(420,50)),((438,76),(452,112),(462,150))]),
  'u.ss01':((342,30),[((356,16),(380,22),(400,44)),((424,72),(446,108),(460,146))]),
  'n':((440,72),[((456,58),(478,62),(494,82)),((510,104),(522,130),(532,164))]),
  'c':((348,112),[((364,124),(378,134),(392,146)),((408,160),(420,172),(430,192))]),
  'c.ss01':((330,104),[((350,116),(368,128),(384,142)),((404,160),(420,174),(432,196))]),
  'c.ss02':((352,92),[((372,100),(388,112),(400,126)),((414,144),(424,160),(432,186))]),
}
def foot(name,near,bottom):
    "An exit for a letter that ends in a plain downstroke"
    y=bottom+58; x=sum(span(name,y,near))/2
    exits[name]=((x,y),[((x-5,y-30),(x+10,y-46),(x+36,y-38)),((x+66,y-28),(x+92,y+4),(x+108,y+44))])
foot('n.ss01',410,14); foot('h.ss02',440,22); foot('m.ss02',570,50)
for source in drawings('i')+drawings('l'): foot(source,120,t['glyf'][source].yMin)
def across_stroke(p,at,toward):
    "The middle and thickness of the stroke at a point, and a box that covers what lies past it"
    d=math.dist(at,toward); dx,dy=(toward[0]-at[0])/d,(toward[1]-at[1])/d
    def place(along,side): return (at[0]+dx*along-dy*side,at[1]+dy*along+dx*side)
    slice_=P.op(p,poly([place(0,-45),place(1,-45),place(1,45),place(0,45)]),P.PathOp.INTERSECTION)
    sides=[(x-at[0])*-dy+(y-at[1])*dx for contour in slice_.contours for x,y in contour.points]
    low,high=min(sides),max(sides); return place(0,(low+high)/2),high-low,poly([place(3,-60),place(150,-60),place(150,60),place(3,60)])
for n,((x,y),segs) in exits.items():
    p=drawing(n)
    # the ends of e and c are blunt, so the new stroke replaces them, starting square across the pen's line
    if n[0] in 'ec':
        (x,y),thick,past=across_stroke(p,(x,y),segs[0][0]); p=cut(p,past)
    else: thick=36
    add_glyph(n+'.join',join(p,ink((x,y),segs,[(0,thick),(.45,38),(1,31)])),width(n))
# o has a loop at the top that leads into the next letter, and is plain at the end of a word
composite('o.join',[('o.ss01',(1,0,0,1,0,0))],width('o')); composite('o.ss02.join',[('o.ss01',(1.01,0,0,.985,-2,4))],width('o'))

# The dot of i moves aside for a neighbor: down under the hook of ɗ, or across to the middle of the gap
# between two tall letters.
SHIFTS=[-60,-45,-30,-15,15,30,45,60]
for source in drawings('i'):
    for join_ in ('','.join'):
        move_dot(source+join_,'.low',0,-50)
        for dx in SHIFTS: move_dot(source+join_,f'.dot{dx}',dx,0)
APOSTROPHE_DROP=130
composite('quoteright.low',[('quoteright',(1,0,0,1,0,-APOSTROPHE_DROP))],width('quoteright'))

# Caveat is loosely spaced; the book sets it 4% of an em tighter.
for name,(adv,lsb) in list(t['hmtx'].metrics.items()):
    if adv: t['hmtx'][name]=(max(adv-40,0),lsb)

# --- Nine forms of every letter ---

# How each form differs from its drawing: degrees of tilt, size across and up, and rise off the line.
# Neighbors must keep the same slant, so the tilts stay well under a degree.
tilts=[(0,1,1,0),(.3,1.008,.99,2),(-.3,.992,1.01,-2),(.4,.995,1.016,-4),(-.4,1.012,.982,3),(.2,.99,.985,4),(-.3,1,1.014,-3),(.3,1.014,.98,-4),(-.2,.988,1.008,3)]
steady=[(0,across,up,rise/2) for _,across,up,rise in [(0,1,1,0)]+[(0,1+(x-1)/2,1+(y-1)/2,r) for _,x,y,r in tilts[1:]]]
COUNT=len(tilts)
letters=[*LOWER,*CAPITALS,*hooked,'uni01B3','uni0181','uni018A','eng','ntilde','eacute']
small=[*LOWER,*hooked,'eng','ntilde','eacute']
drawing_of={}
def forms_of(name,suffix=''):
    "The nine forms of a letter, or of one of its variants such as `.join`, where it has them"
    own=[n+suffix if n+suffix in t['glyf'].glyphs else n for n in drawings(name)]; out=[]
    for k,(angle,across,up,rise) in enumerate(steady if name in hooked else tilts):
        source=own[k%len(own)]; n=source
        if k>=len(own):
            n=f'{name}.f{k}'+(suffix if source not in drawings(name) else ''); middle=width(source)/2+40
            turn=Transform().translate(middle,150+rise).rotate(math.radians(-angle)).scale(across,up).translate(-middle,-150)
            if n not in t['glyf'].glyphs: composite(n,[(source,tuple(turn))],width(source)*across)
        drawing_of[n]=source; out.append(n)
    return out
forms={n:forms_of(n) for n in letters}
high_d=forms_of('uni0257','.high')
joining=[n for n in LOWER if any(d+'.join' in t['glyf'].glyphs for d in drawings(n))]
joined={n:forms_of(n,'.join') for n in joining}
def i_forms(variant): return forms_of('i',variant)+forms_of('i','.join'+variant)
low_i=i_forms('.low'); moved_i={dx:i_forms(f'.dot{dx}') for dx in SHIFTS}
plain_i=forms['i']+joined['i']
extra={'uni0257':high_d,'i':[*joined['i'],*low_i,*(f for fs in moved_i.values() for f in fs)],'j':['j.short'],
  **{n:joined[n] for n in joining if n!='i'}}
drawing_of['j.short']='j.short'
def every(n): return [*dict.fromkeys(forms[n]+extra.get(n,[]))]

# --- Spacing ---

# Caveat's own kerning covers every form of a letter.
kerned_as={'uni0253':'b','uni0257':'d','uni01B4':'y','uni01B3':'Y','uni0181':'B','uni018A':'D'}
clones={}
for n in letters:
    like=kerned_as.get(n,n); clones[like]=clones.get(like,set())|{f for f in every(n) if f!=like}
gpos=t['GPOS'].table; order=t.getReverseGlyphMap()
def ordered(names): return sorted(set(names),key=order.get)
def clone_kerning(s):
    if s.Format==1:
        sets=dict(zip(s.Coverage.glyphs,s.PairSet))
        for pairs in sets.values():
            values={r.SecondGlyph:r for r in pairs.PairValueRecord}
            for like,copies in clones.items():
                for f in copies:
                    values.pop(f,None)
                    if like in values: values[f]=copy.copy(values[like]); values[f].SecondGlyph=f
            pairs.PairValueRecord=[values[g] for g in ordered(values)]; pairs.PairValueCount=len(values)
        for like,copies in clones.items():
            for f in copies:
                sets.pop(f,None)
                if like in sets: sets[f]=sets[like]
        s.Coverage.glyphs=ordered(sets); s.PairSet=[sets[g] for g in s.Coverage.glyphs]; s.PairSetCount=len(s.PairSet)
    else:
        covered=set(s.Coverage.glyphs)
        for like,copies in clones.items():
            covered=covered|copies if like in covered else covered-copies
            for classes in (s.ClassDef1.classDefs,s.ClassDef2.classDefs):
                for f in copies:
                    classes.pop(f,None)
                    if like in classes: classes[f]=classes[like]
        s.Coverage.glyphs=ordered(covered)
kern=next(f.Feature for f in gpos.FeatureList.FeatureRecord if f.FeatureTag=='kern')
kern_tables=[getattr(s,'ExtSubTable',s) for i in kern.LookupListIndex for s in gpos.LookupList.Lookup[i].SubTable]
for s in kern_tables: clone_kerning(s)
def kerning(first,second):
    "What Caveat's kerning adds between two glyphs"
    for s in kern_tables:
        if first not in s.Coverage.glyphs: continue
        if s.Format==1:
            for r in s.PairSet[s.Coverage.glyphs.index(first)].PairValueRecord:
                if r.SecondGlyph==second: return getattr(r.Value1,'XAdvance',0) or 0
        else:
            r=s.Class1Record[s.ClassDef1.classDefs.get(first,0)].Class2Record[s.ClassDef2.classDefs.get(second,0)]
            return getattr(r.Value1,'XAdvance',0) or 0
    return 0
def space(by): return (otl.buildValue({'XAdvance':round(by)}),None)
def add_kerning(subtable):
    gpos.LookupList.Lookup.append(otl.buildLookup(subtable)); gpos.LookupList.LookupCount=len(gpos.LookupList.Lookup)
    kern.LookupListIndex.append(gpos.LookupList.LookupCount-1); kern.LookupCount=len(kern.LookupListIndex)

gs=t.getGlyphSet()
@functools.cache
def outline(name):
    "Points all along a glyph's edge"
    pen=DecomposingRecordingPen(gs); gs[name].draw(pen); out=[]; at=first=None
    def curve(a,b,d):
        a,b,d=map(np.array,(a,b,d)); steps=np.linspace(0,1,2+int(np.hypot(*(d-a))/9))[:-1,None]; out.append((1-steps)**2*a+2*steps*(1-steps)*b+steps**2*d)
    def line(a,b): curve(a,((a[0]+b[0])/2,(a[1]+b[1])/2),b)
    for op,args in pen.value:
        if op=='moveTo': at=first=args[0]
        elif op=='lineTo': line(at,args[0]); at=args[0]
        elif op=='qCurveTo':
            for b,d in decomposeQuadraticSegment(args): curve(at,b,d); at=d
        elif op=='closePath': line(at,first)
    return np.concatenate(out)
@functools.cache
def apart(first,second,clear,clear_above=None):
    "How far apart to start two glyphs so that their edges are this clear of each other, or more among the hooks and dots"
    A,B=outline(first),outline(second); most=-1e9
    for low,high,r in ((-1e9,410,clear),(410,1e9,clear_above or clear)):
        a,b=A[(A[:,1]>low-r)&(A[:,1]<=high+r)],B[(B[:,1]>low)&(B[:,1]<=high)]
        if not len(a) or not len(b): continue
        dy=a[:,None,1]-b[None,:,1]; near=np.abs(dy)<r
        if near.any(): most=max(most,(a[:,None,0]-b[None,:,0]+np.sqrt(np.maximum(r*r-dy*dy,0)))[near].max())
    return most
BANDS=np.arange(50,340,12)
@functools.cache
def sides(name):
    "The left and right edges of a glyph at each height of a small letter"
    A=outline(name); rows=[A[np.abs(A[:,1]-y)<9][:,0] for y in BANDS]
    return np.array([r.min() if len(r) else np.nan for r in rows]),np.array([r.max() if len(r) else np.nan for r in rows])
@functools.cache
def airy(first,second,air):
    "How far apart to start two glyphs for the white between them to average this much"
    between=sides(second)[0]-sides(first)[1]; between=between[~np.isnan(between)]
    if not len(between): return -1e9
    far=np.arange(0,600,3); return far[np.argmax(np.minimum(between[None]+far[:,None],170).mean(1)>=air)]

# Small letters: these lead into the next letter and overlap it slightly; the others stop just short of it.
LEADING={*'aechikmnlotur','ntilde','eacute'}; OVERLAP=9; SHORT_OF=20; AMONG_HOOKS=50; AIR=70
# r needs more air before a letter that starts with a stem, or rn would look like m
STEMS={*'imnruvwypj','ntilde','eng','uni01B4'}
def small_gap(n,left,right,after):
    if n=='r' and after in STEMS: return max(apart(left,right,34,AMONG_HOOKS),airy(left,right,118))
    if n=='i' and after in 'ij': return max(apart(left,right,34,AMONG_HOOKS+12),airy(left,right,84))
    if n in LEADING: close=apart(left,right,3,AMONG_HOOKS); touch=apart(left,right,3); close=touch-OVERLAP if touch>=close else close
    else: close=apart(left,right,SHORT_OF,AMONG_HOOKS)
    return max(close,airy(left,right,AIR+((34 if after=='i' else 16) if n in ('y','uni01B4') else 0)))
lefts={}; rights={}; letter_of={}
for n in small:
    for f in every(n): lefts.setdefault((n,drawing_of[f]),[]).append(f)
    # joining changes only the right side of a letter
    for f in every(n): rights.setdefault(drawing_of[f].replace('.join',''),[]).append(f); letter_of[drawing_of[f].replace('.join','')]=n
matrix={}
for (n,left),firsts in lefts.items():
    for right,seconds in rights.items():
        matrix[tuple(ordered(firsts)),tuple(ordered(seconds))]=space(small_gap(n,left,right,letter_of[right])-width(left)-kerning(firsts[0],seconds[0]))
add_kerning([otl.buildPairPosClassesSubtable(matrix,order)])

# Apostrophes, quotes and points. A lowered apostrophe is equally clear of the letters on both sides,
# which centers it. The others only ever move away from a letter.
QUOTES=['quoteright','quoteleft','quotesingle','quotedblright','quotedblleft','quotedbl']; pairs={}
LOW='quoteright.low'
def loosen(first,second,clear):
    by=apart(drawing_of.get(first,first),drawing_of.get(second,second),clear)-width(first)-kerning(first,second)
    if by>0: pairs[first,second]=space(by)
def before_low(d): return apart(d,LOW,40)
def after_low(d): return apart(LOW,d,56 if d[0]=='i' else 40)
for n in letters:
    for f in every(n):
        d=drawing_of[f]
        pairs[f,LOW]=space(before_low(d)-width(f))
        if n in small: pairs[LOW,f]=space(after_low(d)-width(LOW))
        for q in QUOTES: loosen(f,q,50); loosen(q,f,50)
        for point in ('period','comma'): loosen(f,point,48)
for q in ('quoteright','quotedblright'): pairs[q,'space']=space(90)
add_kerning(otl.buildPairPosGlyphs(pairs,order))

# The letters on either side of an apostrophe can still run into each other below it. Move them
# apart, and the apostrophe by half as much, so that it stays in the middle.
wider={}
for n in letters:
    for f in every(n):
        for right,seconds in rights.items():
            d=drawing_of[f]; short=max(apart(d,right,34),airy(d,right,112))-before_low(d)-after_low(right)
            if short>4: wider.setdefault((f,8*math.ceil(short/8)),[]).extend(seconds)
rows={}
for (f,by),seconds in wider.items(): rows.setdefault((by,tuple(ordered(seconds))),[]).append(f)
def add_position(b): b.lookup_index=len(gpos.LookupList.Lookup); gpos.LookupList.Lookup.append(b.build()); gpos.LookupList.LookupCount=len(gpos.LookupList.Lookup); return b
nudges={}
for by in sorted({by for by,_ in rows}):
    nudges[by]=otl.SinglePosBuilder(t,None); nudges[by].mapping={LOW:otl.buildValue({'XPlacement':by//2,'XAdvance':by})}; add_position(nudges[by])
b=otl.ChainContextPosBuilder(t,None); b.rules=[otl.ChainContextualRule([firsts],[[LOW]],[list(seconds)],[[nudges[by]]]) for (by,seconds),firsts in rows.items()]
kern.LookupListIndex.append(add_position(b).lookup_index); kern.LookupCount=len(kern.LookupListIndex)

# --- Choosing the forms ---

gsub=t['GSUB'].table; in_order=[]
def add_lookup(b):
    b.lookup_index=len(gsub.LookupList.Lookup); gsub.LookupList.Lookup.append(b.build()); gsub.LookupList.LookupCount=len(gsub.LookupList.Lookup); return b
def swap(mapping): b=otl.SingleSubstBuilder(t,None); b.mapping=mapping; return add_lookup(b)
def in_context(rules):
    "Each rule is the glyphs before, the glyphs to change, the glyphs after, and what to do to each one"
    b=otl.ChainContextSubstBuilder(t,None); b.rules=[otl.ChainContextualRule(*r[:3],[x and [x] for x in r[3]]) for r in rules]; add_lookup(b); in_order.append(b.lookup_index)
def all_of(names): return [f for n in names for f in every(n)]

# Each letter takes the form after the previous letter's, looking back past spaces and punctuation.
form=[[forms[n][k] for n in letters] for k in range(COUNT)]
to_form=[None]+[swap(dict(zip(form[0],form[k]))) for k in range(1,COUNT)]
lettered={f for k in form for f in k}
between=[n for n in c.values() if n not in lettered and width(n)]+[n for n in ('f_i','f_l','f_f','f_t') if n in order]
rules=[([form[k],*[between]*gap],[form[0]],[],[to_form[(k+1)%COUNT]]) for gap in range(4) for k in range(COUNT)]
# With no letter before it, the first form depends on what comes later, so that lines that all start
# with the same word, such as “Ko”, don't all start with the same shapes.
common='aoenirtumlkdsyhwgbcjfpxvqz'; everything=[*lettered,*between]
for distance in (3,2):
    for k in range(COUNT): rules.append(([],[form[0]],[*[everything]*(distance-1),list(common[k::COUNT])],[to_form[k]]))
in_context(rules)

# Reach out to the next letter. j can't be reached: its stem starts above the end of the stroke.
reach=swap({a:b for n in joining for a,b in zip(forms[n],joined[n]) if a!=b})
in_context([([],[forms['i']],[every('i')+every('j')],[None]), # joined, ii would look like ü
  ([],[list({f for n in joining for f in forms[n]})],[all_of(small)],[reach])])
# The two letters of jj are the same drawing.
one_j=swap({f:'j' for f in forms['j'] if f!='j'}); short_j=swap({f:'j.short' for f in forms['j']})
in_context([([],[forms['j'],forms['j']],[],[one_j,short_j])])
in_context([([all_of(letters)],[['quoteright']],[all_of(small)],[swap({'quoteright':'quoteright.low'})])])

# Lower the dot of i under the hook of ɗ, and center it between two tall letters.
high_hook=swap(dict(zip(forms['uni0257'],high_d))); low_dot=swap(dict(zip(plain_i,low_i)))
rules=[([],[forms['uni0257'],plain_i],[],[high_hook,low_dot])]
TALL=[*'bdfhkl','uni0253']; moves={}
def edge(name,side):
    A=outline(name); return getattr(A[(A[:,1]>440)&(A[:,1]<530)][:,0],side)()
def gap(left,right): return width(left)+kerning(left,right)+next(v[0].XAdvance for k,v in matrix.items() if left in k[0] and right in k[1])
def drawn(n): return {drawing_of[f]:f for f in every(n) if not f.endswith(('.low',)) and '.dot' not in f}
for a in TALL:
    for da,fa in drawn(a).items():
        for b in TALL:
            wanted=[]
            for d in drawings('i'):
                i=d+'.join'; dot=outline(i)[outline(i)[:,1]>400][:,0]; middle=(dot.min()+dot.max())/2
                wanted.append((edge(da,'max')-gap(fa,i)+edge(drawings(b)[0],'min')+gap(i,forms[b][0]))/2-middle)
            nearest=min([0,*SHIFTS],key=lambda dx:abs(dx-np.mean(wanted)))
            if nearest: moves.setdefault((nearest,b),[]).extend(f for f in every(a) if drawing_of[f]==da)
to_dot={dx:swap(dict(zip(plain_i,moved_i[dx]))) for dx in SHIFTS}
rules+=[([befores],[plain_i],[every(b)],[to_dot[dx]]) for (dx,b),befores in moves.items()]
in_context(rules)

calt=otTables.FeatureRecord(); calt.FeatureTag='calt'; calt.Feature=otTables.Feature(); calt.Feature.FeatureParams=None
calt.Feature.LookupListIndex=in_order; calt.Feature.LookupCount=len(in_order)
records=[calt,*gsub.FeatureList.FeatureRecord]; tags=sorted(range(len(records)),key=lambda i:records[i].FeatureTag)
gsub.FeatureList.FeatureRecord=[records[i] for i in tags]; gsub.FeatureList.FeatureCount=len(records)
for script in gsub.ScriptList.ScriptRecord:
    for language in [script.Script.DefaultLangSys,*[r.LangSys for r in script.Script.LangSysRecord]]:
        if language: language.FeatureIndex=sorted(tags.index(i) for i in [0,*[i+1 for i in language.FeatureIndex]]); language.FeatureCount=len(language.FeatureIndex)

# --- Tracking ---

# The clearances above settle how letters sit against each other. This draws all of them a little closer,
# in thousandths of an em, but leaves the space between words as wide as it was.
TRACKING=-15
for name,(adv,lsb) in list(t['hmtx'].metrics.items()):
    if adv and name!=c[0x20]: t['hmtx'][name]=(max(adv+TRACKING,0),lsb)

# --- Names and files ---

for r in t['name'].names:
    v={1:'Caveat-Yamberen',2:'Regular',3:'Caveat-Yamberen Regular; based on Caveat 2.000',4:'Caveat-Yamberen Regular',6:'CaveatYamberen-Regular',16:'Caveat-Yamberen',17:'Regular'}.get(r.nameID)
    if v: r.string=v
if 'STAT' in t: del t['STAT']
t['OS/2'].usWeightClass=400
# name a folder on the command line to try a build without changing the book
trial=[Path(p) for p in sys.argv[1:]]
t.save((trial or [HERE.parent])[0]/'CaveatYamberen-Regular.ttf')
t.flavor='woff2'
t.save((trial or [HERE.parents[1]/'src/fonts'])[0]/'CaveatYamberen-Regular.woff2')
