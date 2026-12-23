"""Bake six Kenney CC0 OBJ models; original materials, muted scrap finish.
Usage: python art/import-scrap.py furniture_dir car_dir src/scrap-meshes.json
"""
import base64, json, math, struct, sys
from pathlib import Path
from PIL import Image
furniture,car,out=map(Path,sys.argv[1:])
palette=Image.open(car/'Textures/colormap.png').convert('RGB')
spec={
 'furniture-sofa':(furniture,'loungeSofa',(155,102,86)),
 'furniture-chair':(furniture,'loungeChair',(123,106,145)),
 'furniture-cabinet':(furniture,'bookcaseClosedDoors',(165,133,87)),
 'car-wreck-sedan':(car,'sedan',(126,107,83)),
 'car-wreck-van':(car,'van',(99,129,111)),
 'car-wreck-compact':(car,'hatchback-sports',(154,104,78)),
}
def b64(fmt,values):return base64.b64encode(struct.pack('<'+fmt*len(values),*values)).decode()
def load(folder,name,tint):
 vehicle=folder==car
 p,n,uv,faces,materials=[],[],[],[],{}
 if not vehicle:
  key=''
  for line in (folder/(name+'.mtl')).read_text().splitlines():
   a=line.split()
   if not a:continue
   if a[0]=='newmtl':key=a[1]
   elif a[0]=='Kd':materials[key]=tuple(round(float(x)*255) for x in a[1:4])
 group='';mat=''
 for line in (folder/(name+'.obj')).read_text().splitlines():
  a=line.split()
  if not a:continue
  tag=a[0]
  if tag=='v':
   x,y,z=map(float,a[1:4]);p.append((z,y,-x) if vehicle else (x,y,z))
  elif tag=='vn':
   x,y,z=map(float,a[1:4]);n.append((z,y,-x) if vehicle else (x,y,z))
  elif tag=='vt':uv.append(tuple(map(float,a[1:3])))
  elif tag=='g':group=a[1]
  elif tag=='usemtl':mat=a[1]
  elif tag=='f':
   face=[]
   for v in a[1:]:
    parts=v.split('/');face.append(tuple(int(x)-1 if x else None for x in parts))
   faces.append((group,mat,face))
 bounds=[(min(v[i] for v in p),max(v[i] for v in p))for i in range(3)]
 pos,norm,colors,index,seen=[],[],[],[],{}
 triangles=set()
 for group,mat,face in faces:
  for i in range(1,len(face)-1):
   corners=(face[0],face[i],face[i+1])
   # Some 2018 Furniture Kit OBJ exports contain coincident duplicate
   # triangles. Strip these and degenerate triangles after quantization;
   # otherwise the upholsteries appear black or flicker from z-fighting.
   signature=tuple(sorted(tuple(round((x-lo)/(hi-lo)*16000) for x,(lo,hi) in zip(p[v[0]],bounds)) for v in corners))
   if len(set(signature))<3 or signature in triangles:continue
   triangles.add(signature)
   for vertex in corners:
    key=(group,mat,vertex)
    if key not in seen:
     seen[key]=len(seen);vi,ti,ni=vertex
     v=p[vi];coords=[(x-lo)/(hi-lo) for x,(lo,hi) in zip(v,bounds)]
     pos.extend(round((x-(0 if k==1 else .5))*16000)for k,x in enumerate(coords))
     normal=n[ni];length=math.sqrt(sum(x*x for x in normal))or 1
     norm.extend(round(max(-1,min(1,x/length))*127)for x in normal)
     if vehicle:
      u,w=uv[ti];rgb=palette.getpixel((max(0,min(palette.width-1,int(u*palette.width))),max(0,min(palette.height-1,int((1-w)*palette.height)))))
      # Recolor saturated sheet-metal faces only; windows, wheels, lights
      # retain their original atlas colors. Fade paint more at the lower edge.
      spread=max(rgb)-min(rgb);light=sum(rgb)/3
      if group=='body' and spread>35 and light>50:
       fade=.82+.16*coords[1];rgb=tuple(round(max(0,min(255,(.25*c+.75*t)*fade))) for c,t in zip(rgb,tint))
     else:
      rgb=materials[mat]
      if mat in ('carpet','fabric'):rgb=tuple(round(.18*c+.82*t) for c,t in zip(rgb,tint))
      else:rgb=tuple(round(.78*c+.22*t) for c,t in zip(rgb,tint))
     colors.extend(rgb)
    index.append(seen[key])
 return [b64('h',pos),b64('b',norm),b64('B',colors),b64('H',index)]
out.write_text(json.dumps({k:load(*args)for k,args in spec.items()},separators=(',',':'))+'\n')
print(out,out.stat().st_size)
