import * as T from 'three';
import {streetPaintMesh,type StreetMark} from './street-finish';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export type Bay={x:number;z:number;w:number;d:number};
export function weighbridgePlan(bay:Bay){
 const rect={x:bay.x-1.96,z:bay.z-.55-5.1,w:3.92,d:10.2};const marks:StreetMark[]=[];
 const p=(x:number,z:number,w:number,d:number,color:number)=>marks.push({x:rect.x+x,z:rect.z+z,w,d,color});
 // Flat embedded steel deck and four real plate sections. The platform
 // is visual pavement on the existing plane, not a raised ramp or collider.
 const edge=0x87969a,strip=0x546a71,seam=0x2e444f;
 for(const x of [.13,rect.w-.20])p(x,.08,.07,rect.d-.16,edge);
 for(const x of [.50,rect.w-.74])p(x,.22,.24,rect.d-.44,strip);
 for(let j=1;j<8;j++)p(.21,j*rect.d/8-.018,rect.w-.42,.036,seam);
 for(const z of [.10,rect.d-.17])p(.21,z,rect.w-.42,.07,0xd2b36c);
 for(const x of [.27,rect.w-.37])for(let j=0;j<7;j++)p(x,.35+j*1.37,.10,.42,0x71878b);
 return{rect,marks};
}
export function weighbridgeArt(root:T.Object3D,box:Box,bay:Bay,webgl:boolean){
 const {rect,marks}=weighbridgePlan(bay),group=new T.Group();group.name='Waage · eingelassene Stahlplattform';root.add(group);
 const deck=box(group,rect.x+rect.w/2,.024,rect.z+rect.d/2,rect.w,.006,rect.d,0x445a62);deck.name='Waage · bündige Messplatte';deck.userData.floorPaint=true;deck.userData.floorPaintPass=.56;
 const pattern=streetPaintMesh(group,rect,marks,webgl,'Waage · Plattennähte und Radführung');pattern.position.y=.030;pattern.userData.roadPaint=false;pattern.userData.bayPaint=true;pattern.userData.groundPaintPass=.575;
 return{group,deck,pattern};
}
