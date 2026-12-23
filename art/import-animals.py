"""Bake CC0 Quaternius GLB animal rigs to a compact, shared indexed pose atlas.
Run: blender -b -P art/import-animals.py -- /path/to/glbs src/animal-meshes.json
Input: rat.glb, cat.glb, dog.glb (documented in docs/ANIMAL-ASSETS.md).
"""
import bpy, sys, math, json, base64, struct
from pathlib import Path
from collections import defaultdict
args=sys.argv[sys.argv.index('--')+1:]
folder=Path(args[0]);out=Path(args[1]);atlas={}
def b64(data):return base64.b64encode(data).decode()
def pack(values,fmt):return b64(struct.pack('<'+fmt*len(values),*values))
for kind in ['rat','cat','dog']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(folder/(kind+'.glb')))
    scene=bpy.context.scene
    arm=next(o for o in scene.objects if o.type=='ARMATURE')
    obj=next(o for o in scene.objects if o.type=='MESH' and any(m.type=='ARMATURE' for m in o.modifiers))
    arm.animation_data.use_nla=False
    for track in arm.animation_data.nla_tracks:track.mute=True
    mesh=obj.data;mesh.calc_loop_triangles()
    # Sample the actual palette atlas; material color for the rat.
    colors={};uv=mesh.uv_layers.active
    mats={}
    for idx,mat in enumerate(mesh.materials):
        node=next((n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image),None)
        mats[idx]=(node.image.size[:],list(node.image.pixels)) if node else tuple(mat.diffuse_color[:3])
    def face_color(poly):
        m=mats[poly.material_index]
        if len(m)==3:return tuple(round(max(0,min(1,v))*255) for v in m)
        (w,h),pixels=m
        u=sum(uv.data[k].uv.x for k in poly.loops)/3;v=sum(uv.data[k].uv.y for k in poly.loops)/3
        x=max(0,min(w-1,int(u*w)));y=max(0,min(h-1,int(v*h)))
        return tuple(round(max(0,min(1,c))*255) for c in pixels[(y*w+x)*4:(y*w+x)*4+3])
    tris=[([mesh.loops[k].vertex_index for k in tri.loops],face_color(tri)) for tri in mesh.loop_triangles]
    def action(name):return next(a for a in bpy.data.actions if ('|'+name+'_') in a.name or ('|'+name) in a.name and 'Eating' not in a.name)
    def eval_pose(a,frame):
        arm.animation_data.action=a
        # Blender 4.3 imported one action slot per armature.
        if getattr(a,'slots',[]):arm.animation_data.action_slot=a.slots[0]
        scene.frame_set(int(frame),subframe=frame-int(frame))
        dg=bpy.context.evaluated_depsgraph_get();ev=obj.evaluated_get(dg);me=ev.to_mesh()
        arr=[ev.matrix_world@v.co for v in me.vertices]
        ev.to_mesh_clear()
        return [(v.x,v.z,-v.y) for v in arr]
    prefix='Rat_' if kind=='rat' else ''
    clips=[('idle',prefix+'Idle',8),('walk',prefix+'Walk',12),('run',prefix+'Run',12)] if kind=='rat' else [('idle','Idle',8),('walk','Walk',12)]
    raw={};durations={}
    for clip,source,n in clips:
        a=action(source);start,end=a.frame_range
        raw[clip]=[eval_pose(a,start+(end-start)*i/n) for i in range(n)]
        durations[clip]=float((end-start)/scene.render.fps)
        assert len(raw[clip][0])==len(mesh.vertices)
        maxdelta=max(abs(a-b) for p,q in zip(raw[clip][0],raw[clip][n//2]) for a,b in zip(p,q))
        print(kind,clip,source,'duration',durations[clip],'motion',maxdelta)
        assert maxdelta>1e-5,(kind,clip,'no animation')
    base=raw['idle'][0]
    minv=[min(v[i] for v in base) for i in range(3)];maxv=[max(v[i] for v in base) for i in range(3)]
    # Preserve original gameplay target sizes. Rat nose stays near its .23m
    # mouth anchor; its body has a .129m root above the floor.
    height={'rat':.195,'cat':.33,'dog':.43}[kind]
    scale=height/(maxv[1]-minv[1])
    centerX=(minv[0]+maxv[0])/2
    centerZ=maxv[2]-.23/scale if kind=='rat' else (minv[2]+maxv[2])/2
    ground=-.129 if kind=='rat' else 0.
    def quant(frame):
        # Vertical offset anchored by rest pose, never allow feet below floor.
        floor=min(v[1] for v in frame)
        correction=max(0,(minv[1]-floor)*scale)
        return [tuple(round(c*2000) for c in ((v[0]-centerX)*scale,(v[1]-minv[1])*scale+ground+correction,(v[2]-centerZ)*scale)) for v in frame]
    q={c:[quant(f) for f in frames] for c,frames in raw.items()}
    # Weld duplicated vertices only if every baked pose agrees and color
    # matches; retains rigid skin seams and the original flat palette.
    allframes=[f for c in q.values() for f in c]
    lookup={};selected=[];indices=[];rgb=[]
    for row,color in tris:
        for i in row:
            key=(color,*(f[i] for f in allframes))
            if key not in lookup:
                lookup[key]=len(selected);selected.append(i);rgb.extend(color)
            indices.append(lookup[key])
    baseQ=q['idle'][0];basePos=[v for i in selected for v in baseQ[i]]
    frames={}
    for clip,rawFrames in q.items():
        packed=[]
        for f in rawFrames:
            delta=[round((f[i][axis]-baseQ[i][axis])/4) for i in selected for axis in range(3)]
            if max(map(abs,delta))>127:raise ValueError((kind,clip,max(map(abs,delta))))
            packed.append(pack(delta,'b'))
        frames[clip]={'seconds':durations[clip],'frames':packed}
    assert len(selected)<65536
    atlas[kind]={'base':pack(basePos,'h'),'colors':pack(rgb,'B'),'indices':pack(indices,'H'),'clips':frames}
    print(kind,'verts',len(mesh.vertices),'welded',len(selected),'triangles',len(indices)//3,'bounds',minv,maxv,'scale',scale)
out.write_text(json.dumps(atlas,separators=(',',':')))
