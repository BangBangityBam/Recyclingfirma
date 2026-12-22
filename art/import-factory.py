"""Convert CC0 Kenney Factory Kit v3 OBJ meshes to compact indexed meshes.
Usage: python3 art/import-factory.py '/path/to/Models/OBJ format' src/factory-meshes.json
Texture palette is baked into vertex colors. No external runtime downloads.
"""
import json, math, struct, base64, sys
from pathlib import Path
from PIL import Image
NAMES = ('box-large','box-long','box-small','box-wide','cone','hopper-high-square',
         'hopper-square','machine-fortified','machine-window-bar','pipe-large-long',
         'piston-round','scanner-high','screen-hanging-wide','structure-window-wide',
         'structure-yellow-high','warning-traffic','conveyor-long-stripe-sides',
         'machine-connection-pipe','structure-short','structure-yellow-medium',
         'lever-single','top-large-checkerboard','cog-a','piston-thin-round','machine-connection-hole','pipe-large-bend',
         'catwalk-straight','structure-wall','indicator-special-arrow',
         'screen-panel-flat','pipe-large-valve','button-floor-round','structure-tall','conveyor-bars-stripe-side',
         'structure-window','top-large','screen-panel-wide',
         'warning-orange','piston-square','crane-lift','crane-magnet',
         'structure-yellow-tall','catwalk-stairs','conveyor-bars-stripe-high')
folder, out = map(Path, sys.argv[1:])
palette = Image.open(folder/'Textures/colormap.png').convert('RGB')
def b64(fmt, values):
    return base64.b64encode(struct.pack('<'+fmt*len(values), *values)).decode()
def mesh(name):
    points, norms, uv, faces = [], [], [], []
    for line in (folder/(name+'.obj')).read_text().splitlines():
        parts = line.split()
        if not parts: continue
        tag, values = parts[0], parts[1:]
        if tag == 'v': points.append([float(x) for x in values[:3]])
        elif tag == 'vn': norms.append([float(x) for x in values[:3]])
        elif tag == 'vt': uv.append([float(x) for x in values[:2]])
        elif tag == 'f': faces.append([tuple(int(x)-1 for x in vertex.split('/')) for vertex in values])
    limits = [(min(p[i] for p in points), max(p[i] for p in points)) for i in range(3)]
    pos, normal, colors, indices, seen = [], [], [], [], {}
    for face in faces:
        for j in range(1,len(face)-1):
            for key in (face[0],face[j],face[j+1]):
                if key not in seen:
                    vi,ti,ni=key
                    seen[key]=len(seen)
                    coords=[(x-lo)/max(hi-lo,.000001) for x,(lo,hi) in zip(points[vi],limits)]
                    pos.extend(round((v-(0 if i==1 else .5))*16000) for i,v in enumerate(coords))
                    norm=norms[ni]
                    length=math.sqrt(sum(x*x for x in norm)) or 1
                    normal.extend(round(x/length*127) for x in norm)
                    u,v=uv[ti]
                    rgb=palette.getpixel((min(511,max(0,int(u*512))),min(511,max(0,int((1-v)*512)))))
                    colors.extend(rgb)
                indices.append(seen[key])
    return [b64('h', pos), b64('b', normal), b64('B', colors), b64('H',indices)]
meshes={n:mesh(n) for n in NAMES}
out.write_text(json.dumps(meshes,separators=(',',':'))+'\n')
print(len(meshes), 'meshes;',out.stat().st_size,'bytes')
