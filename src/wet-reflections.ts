import * as T from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';

// All water lies on the same horizontal ground plane. Render one shared,
// reduced-resolution reflection, not one scene render for each puddle.
export const WATER_Y=.026;
const mirrorShader={
 name:'WetGroundReflection',
 uniforms:{color:{value:new T.Color()},tDiffuse:{value:null},textureMatrix:{value:new T.Matrix4()}},
 vertexShader:Reflector.ReflectorShader.vertexShader,
 fragmentShader:Reflector.ReflectorShader.fragmentShader
};
export class WetReflections {
 private readonly mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:384,textureHeight:216,multisample:0,clipBias:.001,shader:mirrorShader});
 private readonly frustum=new T.Frustum();private readonly inverse=new T.Matrix4();
 private readonly sphere=new T.Sphere();private readonly clip=new T.Matrix4();
 private readonly sampleEye=new T.Vector3();
 private lastFrame=-Infinity;private lastPass=-Infinity;private suppressUntil=-Infinity;
 private valid=false;
 // A shared planar image is still a complete second scene submission.
 // Refresh at most 5 Hz, and use a cheap wet-sky shader if a device
 // cannot afford that extra pass. Time is real frame time, not game time.

 readonly material=new T.ShaderMaterial({
  uniforms:{reflection:{value:null},projection:{value:new T.Matrix4()},wet:{value:0},time:{value:0},rain:{value:0},reflectionStrength:{value:0},sky:{value:new T.Color(0x82939b)}},
  vertexShader:`
   uniform mat4 projection;
   varying vec4 uvMirror; varying vec3 worldPoint;
   void main(){
    vec4 w=modelMatrix*vec4(position,1.0); worldPoint=w.xyz;
    uvMirror=projection*vec4(w.x,${WATER_Y.toFixed(3)},w.z,1.0);
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:`
   uniform sampler2D reflection; uniform float wet,time,rain,reflectionStrength; uniform vec3 sky;
   varying vec4 uvMirror; varying vec3 worldPoint;
   void main(){
    vec2 ripple=vec2(sin(worldPoint.x*7.2+worldPoint.z*5.1+time*2.8),cos(worldPoint.z*8.2-worldPoint.x*4.1+time*2.1))*(.00065+.0017*rain);
    // Outside the cached camera footprint (or on a slower device), keep
    // animated sky sheen rather than clamping a stale mirror to its edge.
    vec3 reflected=sky*(.8+ripple.x*14.0);
    if(reflectionStrength>.001&&uvMirror.w>.001){
     vec2 uv=uvMirror.xy/uvMirror.w+ripple;
     vec2 edge=min(uv,1.0-uv);
     float blend=reflectionStrength*smoothstep(0.0,.035,min(edge.x,edge.y));
     reflected=mix(reflected,texture2D(reflection,clamp(uv,.001,.999)).rgb,blend);
    }
    float fresnel=pow(1.0-clamp(normalize(cameraPosition-worldPoint).y,0.0,1.0),2.0);
    vec3 water=mix(sky*.52,reflected,.48+.42*fresnel);
    gl_FragColor=vec4(water,wet*(.60+.30*fresnel));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:T.DoubleSide
 });
 constructor(){this.mirror.rotation.x=-Math.PI/2;this.mirror.position.y=WATER_Y;this.mirror.updateMatrixWorld(true);this.inverse.copy(this.mirror.matrixWorld).invert();// RGBA8 render targets work on WebGL2 mobile hardware without float color buffers.
  this.mirror.getRenderTarget().texture.type=T.UnsignedByteType;this.material.uniforms.reflection.value=this.mirror.getRenderTarget().texture;}
 update(wet:number,rain:number,time:number,sky:T.Color){const u=this.material.uniforms;u.wet.value=wet;u.rain.value=rain;u.time.value=time;u.sky.value.copy(sky);}
 render(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,puddles:readonly T.Mesh[],now=performance.now(),cheap=false){
  const u=this.material.uniforms;
  const gap=now-this.lastFrame;this.lastFrame=now;
  // Count real slow frames even when dry. A GPU stall following a mirror
  // pass also arrives here. Resuming after a pause starts in cheap mode.
  if(Number.isFinite(gap)&&gap>28)this.suppressUntil=now+2500;
  if(u.wet.value<=.02){this.valid=false;this.lastPass=-Infinity;u.reflectionStrength.value=0;return false;}
  if(cheap||camera.position.y<=WATER_Y||now<this.suppressUntil){
   this.valid=false;u.reflectionStrength.value=0;return false;
  }
  const age=now-this.lastPass;
  u.reflectionStrength.value=this.valid?Math.max(0,1-camera.position.distanceTo(this.sampleEye)/3)*Math.max(0,1-Math.max(0,age-200)/300):0;
  if(age<200)return false; // never traverse the entire scene on intervening frames
  this.lastPass=now;
  camera.updateMatrixWorld();
  this.frustum.setFromProjectionMatrix(this.clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const active=puddles.some(p=>{for(let o:T.Object3D|null=p;o;o=o.parent)if(!o.visible)return false;
   if(!p.geometry.boundingSphere)p.geometry.computeBoundingSphere();
   p.updateWorldMatrix(true,false);
   this.sphere.copy(p.geometry.boundingSphere!).applyMatrix4(p.matrixWorld);
   return this.sphere.center.distanceToSquared(camera.position)<(32+this.sphere.radius)**2&&this.frustum.intersectsSphere(this.sphere);});
  if(!active){this.valid=false;u.reflectionStrength.value=0;return false;}
  const target=this.mirror.getRenderTarget(),aspect=camera.aspect;
  const width=Math.min(320,Math.max(128,Math.round(renderer.domElement.width*.18))),height=Math.max(72,Math.min(240,Math.round(width/aspect)));
  if(target.width!==width||target.height!==height)target.setSize(width,height);
  const wetMeshes=puddles.filter(p=>p.visible);
  const excluded=camera.children.filter(o=>o.visible&&o.userData.hand);
  for(const o of excluded)o.visible=false;
  // Prevent recursive water rendering and include only the mirrored scene,
  // with Three's oblique ground-plane clip. All visibility is restored.
  for(const p of wetMeshes)p.visible=false;
  const costStart=performance.now();
  try{
   this.mirror.onBeforeRender(renderer,scene,camera,this.mirror.geometry,this.mirror.material,null as any);
   u.projection.value.copy((this.mirror.material as T.ShaderMaterial).uniforms.textureMatrix.value).multiply(this.inverse);
   this.sampleEye.copy(camera.position);this.valid=true;u.reflectionStrength.value=1;
   if(renderer.isWebGLRenderer&&performance.now()-costStart>8){this.suppressUntil=now+2500;this.valid=false;u.reflectionStrength.value=0;}
  }finally{for(const p of wetMeshes)p.visible=true;for(const o of excluded)o.visible=true;}
  return true;
 }
}
