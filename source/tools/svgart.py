import sys,glob,re,html,math; sys.path.insert(0,'work')
from epstext import parse,width,MAP
BACK={ord(v):chr(k) for k,v in MAP.items()}
JW=4943.8
FAM={'FougoumbaPlain':('Fira Sans Condensed',400,.83),'FougoumbaBold':('Fira Sans Condensed',600,.84),'SigonSerifPlain':('Gentium Plus',400,1),'SigonSansBold':('Fira Sans',700,.83),'YamberenPlain':('Caveat-Yamberen',400,.98),
'Helvetica':('Fira Sans Condensed',400,.83)}
def n(x): return ('%.1f'%x).rstrip('0').rstrip('.')
def build(name):
    s=open(f'art/svg/{name}.svg').read()
    box,objs=parse(f'art/eps/{name}.eps','fonts')
    W,H=box[2]-box[0],box[3]-box[1]
    s=re.sub(r'<text\b.*?</text>','',s,flags=re.S)
    out=[]
    for o in objs:
        for l in o:
            t=''.join(r['t'] for r in l['runs'])
            if not t.strip(): continue
            a,b,c,d,e,f=l['m']; x0,y0=l['x'],l['y']; r0=l['runs'][0]
            # split on wide gaps, which hold inline icons
            col=r0['col']; fill='#1a1a1a'
            if col and len(col)==4 and col!=(0,0,0,1):
                C,M,Y,K=col; fill='#%02x%02x%02x'%tuple(round(255*(1-v)*(1-K)) for v in(C,M,Y))
            elif col and len(col)==1 and col[0]>0: fill='#%02x%02x%02x'%((round(col[0]*255),)*3)
            fam,wt,sc=FAM.get(r0['font'],('Gentium Plus',400,1)); size=r0['size']*sc
            anchor='start'; x=x0
            if l['align']==2: anchor='end'; x=x0+l['w']; t=t.rstrip()
            if l['align']==2 : x-= 0
            if l['align'] in(1,9): anchor='middle'; x=x0+l['w']/2
            if anchor=='start': t=t.rstrip()
            # drawing space -> svg space
            px=a*x+c*y0+e; py=b*x+d*y0+f
            X=px-box[0]; Y=box[3]-py
            rot=math.degrees(math.atan2(-b,a)); 
            tr=f' transform="rotate({n(rot)} {n(X)} {n(Y)})"' if abs(rot)>.01 else ''
            runs=l['runs']
            if t.strip() in '{}':
                z=r0['size']; hs=.15 if z>500 else 1; bc='#bfa161' if z>500 else fill; q=1 if t.strip()=='}' else -1; w0=.48*z
                xs=lambda u:X+hs*(u*z if q==1 else w0-u*z); ys=lambda v:Y-v*z
                P=lambda u,v:f'{n(xs(u))} {n(ys(v))}'
                out.append(f'<path d="M{P(.13,.66)}C{P(.32,.66)} {P(.2,.24)} {P(.38,.23)}C{P(.2,.22)} {P(.32,-.2)} {P(.13,-.2)}" fill="none" stroke="{bc}" stroke-width="{n(z*(.014 if z>500 else .04))}" stroke-linecap="round"{tr}/>')
                continue
            if l['align']==4 and l is o[0]:
                out.append(f'<text x="{n(X)}" y="{n(Y)}" font-family="Fira Sans" font-weight="700" font-size="{n(r0["size"]*.98)}" textLength="{JW}" fill="{fill}">{html.escape(t,quote=False)}</text>'); continue
            if l['align']==4 and l is not o[-1] or (l['align']==4 and '  ' in t):
                full=''.join(r['t'] for r in runs).rstrip(); fw=0; items=[]
                bw=box[2]-box[0]; 
                chars=[(ch,r) for r in runs for ch in r['t']][:len(full)]
                ow=sum(width(r['font'],r['size'],ch.translate(BACK),'fonts') or 0 for ch,r in chars)
                ns=sum(ch==' ' for ch,_ in chars); ex=(JW-ow)/ns
                cx=x0; words=[]; cur=None
                for i,(ch,r) in enumerate(chars):
                    cw=(width(r['font'],r['size'],ch.translate(BACK),'fonts') or 0)+(ex if ch==' ' else 0)
                    nx=chars[i+1][0] if i+1<len(chars) else ''
                    pv=chars[i-1][0] if i else ''
                    if ch==' ' and (nx==' ' or pv==' '): 
                        if cur: words.append(cur); cur=None
                    else:
                        if cur is None: cur=[cx,cx,[]]
                        cur[2].append((ch,r)); cur[1]=cx+cw
                    cx+=cw
                if cur: words.append(cur)
                for a0,a1,cs in words:
                    seg='';lastf=None
                    for ch,r in cs:
                        if r['font']!=lastf:
                            if lastf: seg+='</tspan>'
                            g=FAM[r['font']]; seg+=f'<tspan font-family="{g[0]}" font-weight="{g[1]}" font-size="{n(r["size"]*g[2]*.97)}">'; lastf=r['font']
                        seg+=html.escape(ch,quote=False)
                    out.append(f'<text x="{n(X-x0+(a0+a1)/2)}" y="{n(Y)}" text-anchor="middle" fill="{fill}" xml:space="preserve">{seg}</tspan></text>')
                continue
            same=all(r['font']==r0['font'] and r['size']==r0['size'] for r in runs)
            if same: inner=html.escape(t,quote=False)
            else:
                inner=''
                for r in runs:
                    g=FAM.get(r['font'],('Gentium Plus',400,1))
                    inner+=f'<tspan font-family="{g[0]}" font-weight="{g[1]}" font-size="{n(r["size"]*g[2])}">{html.escape(r["t"],quote=False)}</tspan>'
            out.append(f'<text x="{n(X)}" y="{n(Y)}" font-family="{fam}" font-size="{n(size)}"'+(f' font-weight="{wt}"' if wt!=400 else '')+(f' text-anchor="{anchor}"' if anchor!='start' else '')+f' fill="{fill}"{tr} xml:space="preserve">{inner}</text>')
    s=s.replace('</svg>','\n'.join(out)+'\n</svg>')
    s=re.sub(r'<svg\b[^>]*>',f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {n(W)} {n(H)}">',s,1)
    s=re.sub(r'<\?xml[^>]*>\s*|<!DOCTYPE[^>]*>\s*','',s)
    open(f'art/out/{name}.svg','w').write(s)
    return W,H,len(s)
NAMES={1:'cover',2:'map-fuuta-jallon',3:'icon-cow',4:'icon-key',5:'icon-hut',6:'greetings-elder',7:'greetings-young',8:'icon-speech',11:'icon-book',12:'icon-pencil',14:'body-language-wrong',15:'body-language-right',17:'greetings-fill-in',19:'greetings-binnta-aliu',20:'greetings-bobo-susan',21:'introductions-club',22:'introductions-taxi-park',27:'icon-lightbulb',28:'we-inclusive',29:'we-exclusive',31:'introductions-fill-in',34:'professions',35:'introductions-trio',36:'family-brother',37:'family-tree-mine',39:'family-tree-sellu',46:'family-tree-exercise',49:'family-portrait',50:'orange-book-keys',51:'where-is-fatu',52:'parents-here',58:'position-under',59:'position-beside',60:'position-behind',61:'position-on-top',63:'food-abdul-1',64:'food-abdul-2',65:'food-restaurant',75:'body-sick',76:'body-mamadu-aliu',77:'body-parts',86:'ailments-1',87:'ailments-2',88:'ailments-3',90:'body-types',91:'cloth-1',92:'cloth-2',93:'buckets',101:'jeans',105:'market-vendor',106:'directions-bush-1',107:'directions-bush-2',108:'directions-daka',119:'map-maali',121:'map-labe',123:'daily-1',124:'daily-2',125:'daily-3',132:'prayer-times'}
import os
for i,nm in NAMES.items():
    W,H,k=build(f'oleObject{i}'); s=open(f'art/out/oleObject{i}.svg').read()
    # keep lettering that runs past the drawing's edge inside the frame
    if nm=='family-tree-exercise': s=s.replace(f'viewBox="0 0 {n(W)}',f'viewBox="0 0 {n(W+70)}')
    # large drawings use hundreds of units per inch, so whole numbers are precise enough
    os.makedirs('art/named',exist_ok=True); open(f'art/named/{nm}.svg','w').write(s)
