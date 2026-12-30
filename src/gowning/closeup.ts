import * as THREE from 'three';
/* 손 클로즈업: 미리 그려 둔 손 장면(위: 색, 아래: 오려 낼 모양)을 갱의실 위에 얹고, 갱의실은 초점이 나간 것처럼 흐려요. */
export const CLIP=109/30;
const quad=(fs:string,u:Record<string,THREE.IUniform>,extra:object={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs,depthTest:false,depthWrite:false,...extra});
export class CloseUp{
 private rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4});
 private back:THREE.ShaderMaterial;private hand:THREE.ShaderMaterial;private stage=new THREE.Scene();private lens=new THREE.OrthographicCamera(-1,1,1,-1,0,1);private want=-1;private ar=16/9;
 private constructor(private v:HTMLVideoElement,private url:string,private map:THREE.VideoTexture){
  this.back=quad(`uniform sampler2D map;uniform float uK;uniform vec2 uPx;varying vec2 vUv;
   void main(){float lod=uK*3.2;vec3 c=vec3(0.);float s=0.;float r=uK*13.;
    for(int i=0;i<16;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/16.)*r;vec2 o=vec2(cos(a),sin(a))*q*uPx;c+=textureLod(map,vUv+o,lod*.8).rgb;s+=1.;}
    gl_FragColor=vec4(c/s*(1.-uK*.06),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,{map:{value:this.rt.texture},uK:{value:0},uPx:{value:new THREE.Vector2()}});
  this.hand=quad(`uniform sampler2D map;uniform float uK,uK2,uTall;uniform vec4 uFit;varying vec2 vUv;
   void main(){vec2 p=(vUv-uFit.xy)/uFit.zw;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)discard;p=clamp(p,vec2(.001),vec2(.999));
    vec3 c=texture2D(map,vec2(p.x,.5+p.y*.5)).rgb;float a=texture2D(map,vec2(p.x,p.y*.5)).g;a=smoothstep(.10,.92,a)*mix(smoothstep(1.,.72,p.y),mix(1.,smoothstep(1.,.80,p.y),uTall),smoothstep(.55,1.,uK2));
    gl_FragColor=vec4(c*vec3(1.015,1.01,1.),a*uK);}`,{map:{value:map},uK:{value:0},uK2:{value:0},uTall:{value:0},uFit:{value:new THREE.Vector4(0,0,1,1)}},{transparent:true,toneMapped:false});
  const g=new THREE.PlaneGeometry(2,2),a=new THREE.Mesh(g,this.back),b=new THREE.Mesh(g,this.hand);a.frustumCulled=b.frustumCulled=false;b.renderOrder=1;this.stage.add(a,b);
 }
 static async load(src:string){
  const v=document.createElement('video'),mp4=!!v.canPlayType('video/mp4; codecs="avc1.640028"');
  const res=await fetch(src+(mp4?'.mp4':'.webm'));if(!res.ok)throw Error('손 장면');const url=URL.createObjectURL(new Blob([await res.arrayBuffer()],{type:mp4?'video/mp4':'video/webm'}));
  v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.src=url;
  await new Promise<void>((ok,no)=>{const t=setTimeout(()=>no(Error('손 장면')),20000);v.onloadeddata=()=>{clearTimeout(t);ok()};v.onerror=()=>{clearTimeout(t);no(Error('손 장면'))};v.load()}).catch(e=>{URL.revokeObjectURL(url);throw e});
  const map=new THREE.VideoTexture(v);map.colorSpace=THREE.NoColorSpace;map.generateMipmaps=false;map.minFilter=map.magFilter=THREE.LinearFilter;
  return new CloseUp(v,url,map);
 }
 resize(w:number,h:number){this.rt.setSize(Math.max(4,Math.round(w/2)),Math.max(4,Math.round(h/2)));this.back.uniforms.uPx.value.set(2/w,2/h);this.ar=w/h}
 /* 재생 바의 시간에 영상을 맞춰요 */
 sync(t:number,run:boolean,speed:number){
  const v=this.v;if(run){if(v.playbackRate!==speed)v.playbackRate=speed;if(Math.abs(v.currentTime-t)>.16*Math.max(1,speed)&&!v.seeking)v.currentTime=t;if(v.paused)v.play().catch(()=>{if(!v.seeking)v.currentTime=t})}
  else{if(!v.paused)v.pause();if(Math.abs(t-this.want)>.008&&!v.seeking){v.currentTime=t;this.want=t}}
  if(run)this.want=-1;
 }
 render(r:THREE.WebGLRenderer,scene:THREE.Scene,cam:THREE.Camera,k:number,u:number,zoom:number){
  this.back.uniforms.uK.value=k;this.hand.uniforms.uK.value=Math.min(1,k*3);this.hand.uniforms.uK2.value=k;
  /* 아래에서 손이 올라오면서 가까워지고, 끝나면 내려가며 멀어져요. 팔이 잘린 면이 보이지 않게 아래·오른쪽 끝을 화면에 붙여요 */
  const near=(1+.13*Math.sin(Math.PI*Math.min(1,u*1.05)))*(1+(zoom-1)*.6),cover=this.ar>=16/9?1/(16/9/this.ar):1,tall=this.ar<1,h=(tall?.64:this.ar<16/9?1:cover)*near,w=h*(16/9)/this.ar;
  const cx=.475,x=Math.max(Math.min(.5-cx*w+(tall?-.02:0),0+(w>1?0:1-w)),1-w),y=-(1-k)*.38-(near-1)*.10;
  this.hand.uniforms.uTall.value=tall?1:0;this.hand.uniforms.uFit.value.set(x,y,w,h);
  r.setRenderTarget(this.rt);r.render(scene,cam);r.setRenderTarget(null);r.render(this.stage,this.lens);
 }
 dispose(){this.v.pause();this.v.removeAttribute('src');this.v.load();URL.revokeObjectURL(this.url);this.map.dispose();this.rt.dispose();this.back.dispose();this.hand.dispose()}
}
