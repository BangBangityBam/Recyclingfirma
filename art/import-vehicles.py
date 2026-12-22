"""Bake licensed Kenney Car Kit OBJ meshes. Inputs: OBJ directory and JSON output."""
import base64, json, struct, sys
from pathlib import Path
from PIL import Image

folder, output = map(Path, sys.argv[1:])
palette = Image.open(folder / "Textures/colormap.png").convert("RGB")
spec = {"car-pickup-cab": ("truck", -.175),
        "car-delivery-cab": ("delivery-flat", .388),
        "car-wheel-truck": ("wheel-truck", None),
        "car-wheel-pickup": ("wheel-default", None)}

def b64(fmt, values):
    return base64.b64encode(struct.pack("<" + fmt * len(values), *values)).decode()

def clip(points, limit):
    if limit is None:
        return points
    out = []
    for a, b in zip(points[-1:] + points[:-1], points):
        if (a[2] >= limit) != (b[2] >= limit):
            t = (limit-a[2])/(b[2]-a[2])
            out.append(tuple(x+(y-x)*t for x, y in zip(a, b)))
        if b[2] >= limit:
            out.append(b)
    return out

def pack(name, limit):
    verts, norms, uvs, faces = [], [], [], []
    group = None
    for line in (folder / (name + ".obj")).read_text().splitlines():
        a = line.split()
        if not a:
            continue
        if a[0] == "v": verts.append(tuple(map(float, a[1:4])))
        elif a[0] == "vn": norms.append(tuple(map(float, a[1:4])))
        elif a[0] == "vt": uvs.append(tuple(map(float, a[1:3])))
        elif a[0] == "g": group = a[1]
        elif a[0] == "f" and (limit is None or group == "body"):
            points = []
            for term in a[1:]:
                v, t, n = (int(x) - 1 for x in term.split("/"))
                points.append(verts[v] + norms[n] + uvs[t])
            points = clip(points, limit)
            if len(points) >= 3:
                faces.append(points)
    bounds = [(min(p[i] for f in faces for p in f), max(p[i] for f in faces for p in f)) for i in range(3)]
    pos, normal, colors, index, seen = [], [], [], [], {}
    for face in faces:
        for i in range(1, len(face)-1):
            for point in (face[0], face[i], face[i+1]):
                key = tuple(round(x, 7) for x in point)
                if key not in seen:
                    seen[key] = len(seen)
                    pos.extend(round(((point[j]-lo)/(hi-lo)-(0 if j == 1 else .5))*16000)
                               for j,(lo,hi) in enumerate(bounds))
                    normal.extend(round(max(-1,min(1,k))*127) for k in point[3:6])
                    u,v = point[6:8]
                    colors.extend(palette.getpixel((max(0,min(511,int(u*512))),max(0,min(511,int((1-v)*512))))))
                index.append(seen[key])
    return [b64("h",pos), b64("b",normal), b64("B",colors), b64("H",index)]

output.write_text(json.dumps({k:pack(*args) for k,args in spec.items()},separators=(",",":"))+"\n")
