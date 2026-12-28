import olefile,glob,re,hashlib,json,os
seen={};out={}
for f in sorted(glob.glob('docx/letter/word/embeddings/oleObject*.bin'),key=lambda x:int(re.findall(r'\d+',x.split('/')[-1])[0])):
    n=f.split('/')[-1][:-4]
    o=olefile.OleFileIO(f)
    ss=[('/'.join(s),o.get_size(s)) for s in o.listdir()]
    best=None
    for s in o.listdir():
        d=o.openstream(s).read()
        i=d.find(b'%!PS-Adobe-3.0 EPSF')
        if i>=0:
            j=d.rfind(b'%%EOF'); d=d[i:j+5] if j>i else d[i:]
            best=d if best is None or len(d)>len(best) else best
    if best is None: print(n,'NO EPS',ss); continue
    h=hashlib.md5(re.sub(rb'%%CreationDate.*','' .encode(),best)).hexdigest()
    if h not in seen: seen[h]=n; open(f'art/eps/{n}.eps','wb').write(best)
    out[n]=seen[h]
json.dump(out,open('art/map.json','w'))
print(len(out),'objects',len(seen),'unique');print(ss)
