"""Build Caveat-Yamberen: Caveat with the hooked letters of Pular (ɓ Ɓ ɗ Ɗ ƴ Ƴ), set 4% tighter, and
with more of the variety and the joins of real handwriting.

Run: uvx --from fonttools --with skia-pathops --with brotli --with uharfbuzz --with numpy python fonts/caveat-yamberen/build.py
It writes the .ttf for the PDFs and drawings and the .woff2 for the app.

- Each hook is one continuous pen stroke that grows out of the letter's own stem, so its width, slant
  and rounding follow the letter rather than looking stuck on.
- Caveat draws each letter three times, as a, a.ss01 and a.ss02. Every letter here has nine forms:
  those three, then the same drawings tilted and resized a little. The text runs through the nine in
  turn, so no two nearby letters are the same.
- e, u, n and c often reach out to join the next letter. Those forms end in `.join`.
- Letters make room for an apostrophe, and i lowers its dot where something else is in the way.
"""
import copy
import functools
import io
import math
import sys
from pathlib import Path
import numpy as np
import pathops as P
import uharfbuzz as hb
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
def drawings(name):
    "A letter's own drawings: three for most, one for those that Caveat draws once"
    return [n for n in (name,name+'.ss01',name+'.ss02') if n in t['glyf'].glyphs]

# --- The hooked letters ---

def hooked_b(name): return arch(name,400,235,660,232,108,above(400))
def hooked_d(name,rise=660,reach=226,drop=108): return arch(name,395,415,rise,reach,drop,above(395,340))
def hooked_y(name):
    # the third y has its cup joined to its stem higher up, so its hook has to start above that
    y=235 if name=='y.ss02' else 180
    m,sl,w=stem(name,y,310+(y-180)*.5); start=(m[0]-sl*45,y-45) if y>180 else stem(name,135,290)[0]; dx=m[0]-sl*(y-180)-stem('y',180,310)[0][0]
    hook=ink(start,[((start[0]+15,start[1]+30),(m[0]-sl*15,y-15),m),
      ((m[0]+sl*(255-y),255),(372+dx,328),(412+dx,386)),((444+dx,432),(514+dx,450),(529+dx,398)),((536+dx,374),(526+dx,354),(512+dx,338))],
      [(0,w-2),(.14,w),(.55,56),(.8,51),(1,42)])
    return join(cut(drawing(name),above(y,235)),hook)
hooked={'uni0253':('b',hooked_b,5),'uni0257':('d',hooked_d,45),'uni01B4':('y',hooked_y,82)}
for n,(plain,hook,wider) in hooked.items():
    for source in drawings(plain): add_glyph(n+source[1:],hook(source),width(source)+wider)
# The hook of ɗ would land on the dot of a following i, as in ɗiɗi, so there it is higher and more open.
for source in drawings('d'): add_glyph('uni0257'+source[1:]+'.high',hooked_d(source,690,232,85),width(source)+45)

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
for source,dx in (('n.ss01',42),('n.ss02',35)): composite('ntilde'+source[1:],[(source,(1,0,0,1,0,0)),('tilde',(1,0,0,1,dx,8))],width(source))

def lower_dot(name,by):
    g=copy.deepcopy(t['glyf'][name]); start=0
    for end in g.endPtsOfContours:
        contour=range(start,end+1); start=end+1
        if min(g.coordinates[k][1] for k in contour)<350: continue
        for k in contour: x,y=g.coordinates[k]; g.coordinates[k]=(x,y-by)
    t['glyf'][name+'.low']=g; g.recalcBounds(t['glyf']); t['hmtx'][name+'.low']=t['hmtx'][name]
for source in drawings('i'): lower_dot(source,50)

# A stroke that leaves the end of a letter and climbs into the side of the next one: where it starts,
# inside the letter's last stroke, then a curve or two.
exits={
  'e':[((300,66),[((318,82),(336,96),(352,112)),((372,132),(388,152),(402,182))])],
  'e.ss01':[((300,48),[((318,62),(336,78),(352,96)),((372,118),(388,142),(402,174))])],
  'e.ss02':[((296,76),[((314,90),(334,106),(350,122)),((370,142),(388,160),(402,190))])],
  'u':[((372,36),[((386,22),(404,28),(420,50)),((438,76),(452,112),(462,150))])],
  'u.ss01':[((342,30),[((356,16),(380,22),(400,44)),((424,72),(446,108),(460,146))])],
  'n':[((440,72),[((456,58),(478,62),(494,82)),((510,104),(522,130),(532,164))])],
  'n.ss02':[((440,84),[((458,94),(476,108),(490,124)),((506,142),(518,158),(528,180))])],
  'c':[((348,112),[((364,124),(378,134),(392,146)),((408,160),(420,172),(430,192))])],
  'c.ss01':[((330,104),[((350,116),(368,128),(384,142)),((404,160),(420,174),(432,196))])],
  'c.ss02':[((352,92),[((372,100),(388,112),(400,126)),((414,144),(424,160),(432,186))])],
}
def across_stroke(p,at,toward):
    "The middle and thickness of the stroke at a point, and a box that covers what lies past it"
    d=math.dist(at,toward); dx,dy=(toward[0]-at[0])/d,(toward[1]-at[1])/d
    def place(along,side): return (at[0]+dx*along-dy*side,at[1]+dy*along+dx*side)
    slice_=P.op(p,poly([place(0,-45),place(1,-45),place(1,45),place(0,45)]),P.PathOp.INTERSECTION)
    sides=[(x-at[0])*-dy+(y-at[1])*dx for contour in slice_.contours for x,y in contour.points]
    low,high=min(sides),max(sides); return place(0,(low+high)/2),high-low,poly([place(3,-60),place(150,-60),place(150,60),place(3,60)])
for n,strokes in exits.items():
    p=drawing(n)
    for (x,y),segs in strokes:
        # the ends of e and c are blunt, so the new stroke replaces them, starting square across the pen's line
        if n[0] in 'ec':
            (x,y),thick,past=across_stroke(p,(x,y),segs[0][0]); p=cut(p,past)
        else: thick=36
        p=join(p,ink((x,y),segs,[(0,thick),(.45,38),(1,31)]))
    add_glyph(n+'.join',p,width(n))

# Caveat is loosely spaced; the book sets it 4% of an em tighter.
for name,(adv,lsb) in list(t['hmtx'].metrics.items()):
    if adv: t['hmtx'][name]=(max(adv-40,0),lsb)

# --- Nine forms of every letter ---

# How each form differs from its drawing: degrees of tilt, size across and up, and rise off the line.
tilts=[(0,1,1,0),(.8,1.01,.985,5),(-.9,.985,1.015,-5),(1.6,.99,1.035,-9),(-1.5,1.02,.965,8),(1.2,.98,.97,10),(-1.7,1,1.03,-7),(.9,1.025,.96,-10),(-1.2,.975,1.02,9)]
COUNT=len(tilts)
def forms_of(name,suffix='',always=False):
    """The nine forms of a letter, or of one of its variants such as `.join`. A variant that some of the
    drawings lack keeps the plain drawing there, unless `always`."""
    own=[n+suffix if n+suffix in t['glyf'].glyphs else n for n in drawings(name)]; out=[]
    for k,(angle,across,up,rise) in enumerate(tilts):
        source=own[k%len(own)]
        if k<len(own): out.append(source); continue
        if source in drawings(name) and suffix: out.append(f'{name}.f{k}'); continue
        n=f'{name}.f{k}{suffix}'; middle=width(source)/2+40
        turn=Transform().translate(middle,150+rise).rotate(math.radians(-angle)).scale(across,up).translate(-middle,-150)
        composite(n,[(source,tuple(turn))],width(source)*across); out.append(n)
    return out
letters=[*LOWER,*CAPITALS,*hooked,'uni01B3','uni0181','uni018A','eng','ntilde','eacute']
forms={n:forms_of(n) for n in letters}
high_d=forms_of('uni0257','.high'); low_i=forms_of('i','.low')
joined={n:forms_of(n,'.join') for n in ('e','u','n','c')}

# --- Spacing ---

# A form is kerned as Caveat kerns the drawing it comes from.
clones={}
for n in letters:
    own=drawings(n); plain={'uni0253':'b','uni0257':'d','uni01B4':'y','uni01B3':'Y','uni0181':'B','uni018A':'D'}.get(n,n)
    variants=[forms[n],*([high_d] if n=='uni0257' else []),*([low_i] if n=='i' else []),*([joined[n]] if n in joined else [])]
    for family in variants:
        for k,f in enumerate(family):
            if f not in own or n!=plain: clones.setdefault(plain if n!=plain else own[k%len(own)],set()).add(f)
gpos=t['GPOS'].table; order=t.getReverseGlyphMap()
def ordered(names): return sorted(set(names),key=order.get)
def clone_kerning(s):
    if s.Format==1:
        sets=dict(zip(s.Coverage.glyphs,s.PairSet))
        for pairs in sets.values():
            for r in list(pairs.PairValueRecord):
                for f in clones.get(r.SecondGlyph,()):
                    extra=copy.copy(r); extra.SecondGlyph=f; pairs.PairValueRecord.append(extra)
            pairs.PairValueRecord.sort(key=lambda r:order[r.SecondGlyph]); pairs.PairValueCount=len(pairs.PairValueRecord)
        for source,copies in clones.items():
            if source in sets: sets.update({f:sets[source] for f in copies})
        s.Coverage.glyphs=ordered(sets); s.PairSet=[sets[g] for g in s.Coverage.glyphs]; s.PairSetCount=len(s.PairSet)
    else:
        for source,copies in clones.items():
            if source in s.Coverage.glyphs: s.Coverage.glyphs.extend(copies)
            for classes in (s.ClassDef1.classDefs,s.ClassDef2.classDefs):
                if source in classes: classes.update(dict.fromkeys(copies,classes[source]))
        s.Coverage.glyphs=ordered(s.Coverage.glyphs)
kern=next(f.Feature for f in gpos.FeatureList.FeatureRecord if f.FeatureTag=='kern')
for i in kern.LookupListIndex:
    for s in gpos.LookupList.Lookup[i].SubTable: clone_kerning(getattr(s,'ExtSubTable',s))
def space(by): return (otl.buildValue({'XAdvance':by}),None)
def add_pairs(pairs):
    gpos.LookupList.Lookup.append(otl.buildLookup(otl.buildPairPosGlyphs(pairs,order))); gpos.LookupList.LookupCount=len(gpos.LookupList.Lookup)
    kern.LookupListIndex.append(gpos.LookupList.LookupCount-1); kern.LookupCount=len(kern.LookupListIndex)

# ɗ is wide enough to keep its hook off a tall letter. Anything that stays below the hook moves back
# in, to sit as close as it does to a plain d. A low-dotted i can't move as far, because of its dot.
def top(name): return getattr(t['glyf'][name],'yMax',0)
under_hook=[n for n,(adv,lsb) in t['hmtx'].metrics.items() if adv and 0<top(n)<475]
pairs={(d,n):space(-45) for d in forms['uni0257'] for n in under_hook}
pairs.update({(d,n):space(-25) for d in high_d for n in low_i})
# The hook of one ƴ would touch the next in words like feƴƴaa.
pairs.update({(a,b):space(65) for a in forms['uni01B4'] for b in forms['uni01B4']})
# The dots of ii would run together.
pairs.update({(a,b):space(22) for a in low_i for b in forms['i']})

# An apostrophe is so narrow that it leans over its neighbors. Move apart any that would come closer than this.
CLEARANCE=62
@functools.cache
def outline(name):
    pen=DecomposingRecordingPen(gs); gs[name].draw(pen); out=[]; at=first=None; steps=np.linspace(0,1,9)[:-1,None]
    def curve(a,b,d): a,b,d=map(np.array,(a,b,d)); out.append((1-steps)**2*a+2*steps*(1-steps)*b+steps**2*d)
    def line(a,b): curve(a,((a[0]+b[0])/2,(a[1]+b[1])/2),b)
    for op,args in pen.value:
        if op=='moveTo': at=first=args[0]
        elif op=='lineTo': line(at,args[0]); at=args[0]
        elif op=='qCurveTo':
            for b,d in decomposeQuadraticSegment(args): curve(at,b,d); at=d
        elif op=='closePath': line(at,first)
    return np.concatenate(out)
stream=io.BytesIO(); t.save(stream); shaper=hb.Font(hb.Face(stream.getvalue())); gs=t.getGlyphSet(); c=t.getBestCmap()
character={n:chr(code) for code,n in c.items()}
def advance(first,second):
    b=hb.Buffer(); b.add_str(character[first]+character[second]); b.guess_segment_properties(); hb.shape(shaper,b,{'liga':False}); return b.glyph_positions[0].x_advance
def room(first,second,seconds,firsts):
    "How much to move a pair apart so that none of their drawings touch"
    start=advance(first,second); most=0
    for a in firsts:
        for b in seconds:
            between=outline(b)[None]-outline(a)[:,None]
            while np.square(between+[start+most,0]).sum(2).min()<CLEARANCE**2: most+=6
    return most
quotes=['quoteright','quoteleft','quotesingle','quotedblright','quotedblleft','quotedbl']
for q in quotes:
    for n in letters:
        shapes=drawings(n); after=[s+'.low' for s in shapes] if n=='i' else shapes
        before_by=room(n,q,[q],shapes); after_by=room(q,n,after,[q])
        if before_by: pairs.update({(f,q):space(before_by) for f in {*forms[n],*(low_i if n=='i' else []),*joined.get(n,[])}})
        if after_by: pairs.update({(q,f):space(after_by) for f in (low_i if n=='i' else forms[n])})
add_pairs(pairs)

# --- Choosing the forms ---

gsub=t['GSUB'].table; chosen=[]
def add_lookup(b):
    b.lookup_index=len(gsub.LookupList.Lookup); gsub.LookupList.Lookup.append(b.build()); gsub.LookupList.LookupCount=len(gsub.LookupList.Lookup); return b
def swap(mapping): b=otl.SingleSubstBuilder(t,None); b.mapping=mapping; return add_lookup(b)
def in_context(rules):
    "Each rule is the glyphs before, the glyphs to change, the glyphs after, and what to do to each one"
    b=otl.ChainContextSubstBuilder(t,None); b.rules=[otl.ChainContextualRule(*r[:3],[x and [x] for x in r[3]]) for r in rules]; add_lookup(b); chosen.append(b.lookup_index)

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

# Lower the dot of i under the hook of ɗ, beside an apostrophe, and before another i.
high_hook=swap(dict(zip(forms['uni0257'],high_d))); low_dot=swap(dict(zip(forms['i'],low_i)))
in_context([([],[forms['uni0257'],forms['i']],[],[high_hook,low_dot]),
  ([quotes],[forms['i']],[],[low_dot]),
  ([],[forms['i']],[forms['i']],[low_dot])])

# Join a letter to the next, but not every time.
meets=[f for n in [*'abcdeghiklmnoqrtu','uni0253','uni0257','eng','ntilde','eacute'] for f in {*forms[n],*(high_d if n=='uni0257' else []),*(low_i if n=='i' else [])}]
reaching={a:b for n in joined for k,(a,b) in enumerate(zip(forms[n],joined[n])) if a!=b and k!=7}
in_context([([],[list(reaching)],[meets],[swap(reaching)])])

calt=otTables.FeatureRecord(); calt.FeatureTag='calt'; calt.Feature=otTables.Feature(); calt.Feature.FeatureParams=None
calt.Feature.LookupListIndex=chosen; calt.Feature.LookupCount=len(chosen)
records=[calt,*gsub.FeatureList.FeatureRecord]; tags=sorted(range(len(records)),key=lambda i:records[i].FeatureTag)
gsub.FeatureList.FeatureRecord=[records[i] for i in tags]; gsub.FeatureList.FeatureCount=len(records)
for script in gsub.ScriptList.ScriptRecord:
    for language in [script.Script.DefaultLangSys,*[r.LangSys for r in script.Script.LangSysRecord]]:
        if language: language.FeatureIndex=sorted(tags.index(i) for i in [0,*[i+1 for i in language.FeatureIndex]]); language.FeatureCount=len(language.FeatureIndex)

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
