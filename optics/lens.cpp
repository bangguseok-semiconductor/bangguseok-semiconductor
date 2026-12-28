#include "core.cpp"
static Byte label[2048*2048*4];
PUBLIC Byte* lettering(){return label;}
static inline P rgb(int c){return {(float)(c>>16),(float)((c>>8)&255),(float)(c&255)};}
static inline float interp(const Byte* a,int stride,float x,float y){
 const int u=int(x),v=int(y);float fx=x-u,fy=y-v;
 a+=u+v*stride;
 return ((a[0]*(1-fx)+a[1]*fx)*(1-fy)+(a[stride]*(1-fx)+a[1+stride]*fx)*fy);
}
static P print(int id,float u,float v,float footprint){
 const int j=id-1;
 const int x0=(j&3)*512,y0=(j>>2)*256;
 float step=low(12.f,footprint*154.f);
 P c={0,0,0};
 int count=step>1.2f?4:1;
 for(int k=0;k<count;k++){
  int x=x0+int(sat(u+(k&1?1:-1)*step/512)*511+.5f);
  int y=y0+int(sat(1-v+(k&2?1:-1)*step/256)*255+.5f);
  const Byte* a=label+4*(x+y*2048);
  c=c+P{(float)a[0],(float)a[1],(float)a[2]};
 }
 return c*(1.f/count);
}
struct Surface{P N,albedo;float Ks,rough,ambient;int axis;};
inline float contour(float x){return ab(fract(x)-.5f);}
inline P normalizeSrgb(P c){return {root(high(c.x,0)),root(high(c.y,0)),root(high(c.z,0))};}
inline float irradiance(int id,int face,P pos){
 const Item& item=items[id];
 float* uv=src[id]+20+face*4;
 if(uv[2]==0.f) return .867f;
 int a=face/2,u=(a+1)%3,v=(a+2)%3;
 float x=sat(pos[u]/(2*item.d[u])+.5f),y=sat(pos[v]/(2*item.d[v])+.5f);
 x=low(uv[2]-1,high(0,x*uv[2]-.5f));y=low(uv[3]-1,high(0,y*uv[3]-.5f));
 return interp(atlas+(int)uv[0]+(int)uv[1]*WIDTH, WIDTH,x,y)*(1.f/198.f);
}
inline Surface shadeData(int id,P pos,P eye,float footprint,bool second){
 const Item& item=items[id];P p=item.local(pos-item.pos),d=item.d;
 int c=item.color;
 int axis=0;P normal;
 P delta=d-abs3(p);
 bool floor=c==0xcfd3d4||c==0xabb5b6;
 bool amber=c==0xc9842b||c==0x79531c||c==0xd1962c||c==0xa77837||c==0xab6112||c==0x95560d;
 bool light=c==0xfcffff||c==0xd1e3ea;
 float radius=low(low(d.x,d.y),d.z);
 if(item.type==0){
  axis=delta.x<delta.y?0:1;
  if(delta.z<delta[axis])axis=2;
  float r=floor?.00125f:low(radius*.46f,amber?.036f:radius>.14f?.013f:.0055f);
  normal=unif(0);normal[axis]=p[axis]>=0?1:-1;
  if(!second&&r>.0002f){
   P q=maxi(unif(r)-delta,unif(0));
   q=q*P{p.x>0?1.f:-1.f,p.y>0?1.f:-1.f,p.z>0?1.f:-1.f};
   if(dot(q,q)>1e-12f)normal=unit(q);
  }
 }else if(item.type==1){
  float rad=root(p.x*p.x+p.z*p.z),edge=ab(rad-d.x);
  axis=delta.y<edge?1:(ab(p.x)>ab(p.z)?0:2);
  float bevel=low(.005f,.28f*radius);
  P up={0,p.y>0?1.f:-1.f,0},out=unit({p.x,0,p.z});
  normal=axis==1?up:out;
  if(delta.y<bevel&&edge<bevel)normal=unit(out*(bevel-edge)+up*(bevel-delta.y));
 }else {
  P spine=unit({p.x,p.y,0})*(d.x-d.z);
  normal=unit(p-spine);axis=2;
 }
 int f=2*axis+(p[axis]<0?1:0);
 P N=item.world(normal);
 if(dot(N,eye)>0)N=-N;
 float amb=irradiance(id,f,p);
 if(item.type!=0){
  float total=0;
  for(int j=0;j<3;j++)total+=sq(normal[j])*irradiance(id,j*2+(normal[j]<0),p);
  amb=total;
 }
 if(!src[id][22])amb=.85f+.131f*N.y;
 P color=rgb(c);
 float rough=.48f,ks=.024f;
 bool metal=false,window=false;
 switch(c){
  case 0x89959a:case 0xb6bbbe:case 0xa7afb2:case 0x717d82:case 0x626c73:case 0x353a3f:
  case 0xa55c2c:case 0xe18b49:case 0x39485c:case 0x80919a:
   metal=true;rough=c==0x89959a?.14f:.29f;ks=c==0x89959a?.433f:c==0x353a3f?.148f:.273f;break;
  case 0x263739:case 0x273e44:case 0x425a64:case 0x97550d:case 0x674321:
   window=true;rough=.105f;ks=c==0x97550d?.128f:.097f;break;
  case 0x0eef88:case 0x46ffac:return {N,{93,355,216},.018f,.17f,1,f};
  case 0x161d22:case 0x1e252b: ks=.018f;rough=.25f;break;
  case 0xd0d6d7:case 0xd5d9d9:case 0xe9e9e4:case 0xe8eae8:
   ks=.036f;rough=.32f;break;
 }
 if(light)return {N,c==0xfcffff?P{577,600,621}:P{310,339,355},0,.5f,1,f};
 if(item.sticker&&axis==2){
  color=print(item.sticker,p.x/(2*d.x)+.5f,p.y/(2*d.y)+.5f,footprint/(2*d.x));
  if(item.sticker<9)return {N,color*1.04f,.035f,.13f,1,f};
  if(item.sticker==29)return {N,color*1.18f,.02f,.25f,1,f};
  amb=low(1.f,.81f+amb*.17f);ks=.013f;
 }
 if(amber){
  rough=.153f;ks=.077f;
  if(c==0xc9842b||c==0x79531c)color=mix(P{113,47,7},P{226,133,21},sat(.38f+1.15f*p.y+.34f*(1-ab(p.z*4))));
  if(c==0xd1962c)color={215,147,43};
 }
 if(window){
  float h=sat(.35f+.95f*p.y);
  color=color*(.49f+.72f*h);
  if(c!=0x97550d)color=color+P{1,10,13};
 }
 if(floor&&axis==1){
  ks=.082f;rough=c==0xabb5b6?.46f:.32f;
  float edge=low(delta.x,delta.z);
  float gr=1-.24f*sat((.0035f-edge)/high(.0018f,footprint*.63f)+.34f);
  color=P{172,177,180}*gr;
  if(c==0xabb5b6){
   float r2=sq(contour(pos.x*40))+sq(contour(pos.z*40));
   float coverage=sat((.052f-r2)/(.002f+footprint*26.f)+.48f);
   if(edge<.024f)coverage=0;
   color=color*(.91f-.68f*(coverage*(1-sat(footprint*44.f))+.156f*sat(footprint*44.f)));
   ks=.038f;
  }
  // Fasteners set into each corner of a raised panel.
  if(edge<.066f&&high(delta.x,delta.z)<.066f){
   float r=root(sq(delta.x-.032f)+sq(delta.z-.032f));
   if(r<.011)color=color*(r<.005f?.36f:.74f);
  }
 }
 // Perforated return filters, with distance filtering to avoid aliasing.
 if(c==0xe6edf1||(c==0xd0d6d7&&pos.y>5.12f)){
  float holes=sq(contour(pos.x*63))+sq(contour(pos.z*63));
  color=color*(.92f-.26f*sat((.051f-holes)/(.01f+footprint*54)+.26f));
 }
 if(metal&&!second){
  float grain=rand01(UInt((pos.y+10)*4600)+UInt((pos.x+pos.z+30)*21)*141u);
  color=color*(1+.035f*(grain-.5f));
 }
 if(metal){
   color=color*(1.055f-.34f*ks);
   float pole=contour(.44f*N.x+N.z*.876f+N.y*.567f+.67f);
   color=color*(.86f+.16f*sat(N.y+.67f)+.21f*sat(1-4*pole));
 }
 if(item.type==0&&!floor&&!item.sticker) {
   float soft=high(0,N.x*(-.28f)+N.y*.65f+N.z*.195f);
   color=color*(.984f+.083f*soft);
 }
 if(!src[id][22]){
    color=color*(.965f+.13f*high(0,N.y)-.114f*high(0,-N.y));
 }
 return {N,color*amb,ks,rough,amb,f};
}
static P pixel(P origin,P ray,float px,UInt seed,float& depth,unsigned short& obj){
 Hit primary=trace(origin,ray,60);depth=primary.t;obj=(unsigned short)(primary.id+1);
 if(primary.id<0)return {189,201,211};
 P pos=origin+ray*primary.t;
 Surface s=shadeData(primary.id,pos,ray,primary.t*px,false);
 float grazing=1-sat(-dot(ray,s.N)),g2=grazing*grazing;
 float f=s.Ks+(1-s.Ks)*g2*g2*grazing*(1-.61f*s.rough);
 P base=s.albedo;if(s.Ks==0.f)return base;
 P reflect=ray-s.N*(2*dot(s.N,ray));
 bool floor=pos.y<.018f&&s.N.y>.8f;
 P h;
 if(s.Ks>.05f||grazing>.48f||floor){
  auto bounce=trace(pos+s.N*.0004f,reflect,31.f,primary.id);
  if(bounce.id>=0){
   auto surface=shadeData(bounce.id,pos+s.N*.0004f+reflect*bounce.t,reflect,(primary.t+bounce.t)*px*2,true);
   h=surface.albedo;
   if(h.x>291)h=h*(floor?.69f:.92f);
  }else h={194,200,205};
  h=mix(h,P{157,168,177}*s.ambient,sat(s.rough*1.97f-.025f));
 }else {
  float direct=sat(.5f+reflect.y*.5f);
  h=mix(P{98,110,123},P{213,220,225},direct)*s.ambient;
 }
 if(reflect.y>.04f){
  // Broad soft reflections of the luminous rows.
  float rz=pos.z+reflect.z*(5.21f-pos.y)/reflect.y;
  float dist=ab(fract((rz-.866f)*.5f+.5f)-.5f);
  float amount=sat(1-dist/(.06f+s.rough*.44f))*sat(reflect.y*3.f);
  h=h+P{84,86,87}*(amount*s.ambient);
 }
 if(s.Ks>.21f)h=h*P{.97f,.991f,1.01f};
 if(s.Ks<.05f)f*=.64f;
 if(floor)f*=.574f;
 // Work in a linear-light approximation. Retain detail in white enamel and bright steel.
 P ret=normalizeSrgb(mix(base*base,h*h,sat(f)));
 return ret;
}
constexpr int TILE=256;
static Byte frame[TILE*TILE*4];
static float zdata[TILE*TILE];
static unsigned short objectIds[TILE*TILE];
PUBLIC Byte* rgbOut(){return frame;}
PUBLIC float* depthOut(){return zdata;}
PUBLIC unsigned short* idOut(){return objectIds;}
static P origin,rightAxis,front,upAxis;
static int W,H;
static float scale;
PUBLIC void camera(int w,int h,float x,float y,float z,float sinA,float cosA,float sinP,float cosP,float zoom){
 W=w;H=h;origin={x,y,z};scale=1.f/(low(w*.905f,h*.735f)*zoom);
 rightAxis={cosA,0,-sinA};front={-sinA*cosP,-sinP,-cosA*cosP};upAxis=cross(rightAxis,front);
}
inline Byte film(float c){
 c=(c-139)*1.07f+139;
 if(c>223)c=223+32*(1-1/(1+(c-223)/35));
 return (Byte)high(0,low(255,c+.5f));
}
PUBLIC void render(int x0,int y0,int w,int h,int samples){
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){
  int x=x0+i,y=y0+j,index=i+j*w;
  UInt seed=hash32(x+y*W);
  P color=unif(0);
  float sx=x+.5f-W*.5f,sy=H*.5f-y-.5f;
  P d=front+rightAxis*(sx*scale)+upAxis*(sy*scale);
  for(int k=0;k<samples;k++){
   float dx=samples==1?0:samples==2?(k?.241f:-.241f):((k*3)%4-1.5f)*.25f;
   float dy=samples==1?0:samples==2?(k?.218f:-.218f):(k-1.5f)*.25f;
   P D=d+rightAxis*(dx*scale)+upAxis*(dy*scale);
   float len=root(dot(D,D)),t;unsigned short id;
   P value=pixel(origin,D*(1.f/len),scale,seed+k,t,id);
   color=color+value;
   if(!k){objectIds[index]=id;zdata[index]=len/t;}
  }
  float lens=1.018f-.126f*(sq(sx/W)+sq(sy/H))*2.2f;
  color=color*(lens/samples)+unif((rand01(seed)-.5f)*2.64f);
  frame[4*index]=film(color.x*.993f);
  frame[4*index+1]=film(color.y);
  frame[4*index+2]=film(color.z*1.009f);
  frame[4*index+3]=255;
 }
}
