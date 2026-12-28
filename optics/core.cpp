// This core runs natively for light baking, and in each local WebAssembly worker for the final view.
// Units are metres. World up is Y, and the local dimensions follow Three.js matrices.
#ifdef __wasm__
#define PUBLIC extern "C" __attribute__((visibility("default")))
#else
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#define PUBLIC extern "C"
#endif
typedef unsigned char Byte;
typedef unsigned int UInt;
constexpr int MAX=15000, WIDTH=2048, HEIGHT=3200;
inline float sq(float x){return x*x;}
inline float low(float a,float b){return a<b?a:b;}
inline float high(float a,float b){return a>b?a:b;}
inline float sat(float x){return high(0.f,low(1.f,x));}
inline float root(float x){return __builtin_sqrtf(x);}
inline float ab(float x){return __builtin_fabsf(x);}
inline float fract(float x){return x-__builtin_floorf(x);}
struct P{
 float x,y,z;
 float& operator[](int i){return (&x)[i];}
 float operator[](int i)const{return (&x)[i];}
 P operator+(P b)const{return {x+b.x,y+b.y,z+b.z};}
 P operator-(P b)const{return {x-b.x,y-b.y,z-b.z};}
 P operator*(P b)const{return {x*b.x,y*b.y,z*b.z};}
 P operator*(float b)const{return {x*b,y*b,z*b};}
 P operator-()const{return {-x,-y,-z};}
};
inline float dot(P a,P b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline P unit(P a){return a*(1.f/root(high(dot(a,a),1e-20f)));}
inline P cross(P a,P b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline P mini(P a,P b){return {low(a.x,b.x),low(a.y,b.y),low(a.z,b.z)};}
inline P maxi(P a,P b){return {high(a.x,b.x),high(a.y,b.y),high(a.z,b.z)};}
inline P abs3(P a){return {ab(a.x),ab(a.y),ab(a.z)};}
inline P unif(float a){return {a,a,a};}
inline P mix(P a,P b,float t){return a+(b-a)*t;}
inline P reciprocal(P v){return {1/(v.x==0?1e-20f:v.x),1/(v.y==0?1e-20f:v.y),1/(v.z==0?1e-20f:v.z)};}
struct Item {
 P pos,d,axis[3],extent;
 int type,color,sticker;
 bool aligned;
 P local(P v) const {return {dot(v,axis[0]),dot(v,axis[1]),dot(v,axis[2])};}
 P world(P v) const {return axis[0]*v.x+axis[1]*v.y+axis[2]*v.z;}
};
struct Node{P lo,hi;int start,end,left,right;};
struct Hit{float t;int id;};
static Item items[MAX];
static Node tree[MAX*2];
static int ids[MAX],nn,n;
static float src[MAX][44];
static Byte atlas[WIDTH*HEIGHT];
PUBLIC float* storage(){return &src[0][0];}
PUBLIC Byte* lights(){return atlas;}
static int build(int a,int b,int depth){
 int id=nn++;Node& q=tree[id];q.lo=unif(1000);q.hi=unif(-1000);
 P mn=q.lo,mx=q.hi;
 for(int l=a;l<b;l++){
  Item& o=items[ids[l]];q.lo=mini(q.lo,o.pos-o.extent);q.hi=maxi(q.hi,o.pos+o.extent);
  mn=mini(mn,o.pos);mx=maxi(mx,o.pos);
 }
 q.start=a;q.end=b;q.left=q.right=-1;
 if(b-a<=3||depth>=42)return id;
 P span=mx-mn;
 int k=span.x>span.y?0:1;if(span[k]<span.z)k=2;
 float center=(mn[k]+mx[k])*.5f;
 int mid=a;
 for(int l=a;l<b;l++)if(items[ids[l]].pos[k]<center){int r=ids[mid];ids[mid]=ids[l];ids[l]=r;mid++;}
 if(mid<=a||mid>=b)mid=(a+b)/2;
 q.left=build(a,mid,depth+1);q.right=build(mid,b,depth+1);
 return id;
}
PUBLIC int setup(int count){
 if(count>MAX||count<1)return -1;
 n=count;nn=0;
 for(int i=0;i<n;i++){
  float* a=src[i];Item& o=items[i];o.type=(int)a[0];o.color=(int)a[1];o.sticker=(int)a[2];
  o.pos={a[16],a[17],a[18]};o.extent=unif(0);
  for(int j=0;j<3;j++){
   float* m=a+4+j*4;P b={m[0],m[1],m[2]};float l=high(1e-7f,root(dot(b,b)));
   o.axis[j]=b*(1.f/l);
   float f=o.type==0?.5f:o.type==1?(j==1?.5f:1.f):j==2?.046f:1.046f;
   o.d[j]=f*l;
   o.extent=o.extent+abs3(b)*f;
  }
  o.aligned=(o.type==0&&ab(o.axis[0].x)>.9999999f&&ab(o.axis[1].y)>.9999999f);
  ids[i]=i;
 }
 build(0,n,0);return nn;
}
inline float box(P a,P b,P inv,float limit){
 P p=a*inv,q=b*inv,m=mini(p,q),M=maxi(p,q);
 float lo=high(high(m.x,m.y),m.z),hi=low(low(M.x,M.y),M.z);
 return hi>=high(.00005f,lo)&&lo<limit?high(lo,0.f):1e8f;
}
inline float hitItem(const Item& o,P start,P ray,P inv,float best){
 P p=start-o.pos;
 if(o.aligned)return box(-o.d-p,o.d-p,inv,best);
 p=o.local(p);
 P r=o.local(ray);
 if(o.type==0)return box(-o.d-p,o.d-p,reciprocal(r),best);
 if(o.type==2){
  // Short sphere tracing interval, bounded by the torus' oriented envelope.
  float t=box(-o.d-p,o.d-p,reciprocal(r),best);
  const float g=o.d.z,R=o.d.x-g;
  for(int m=0;m<15&&t<best;m++){
   P h=p+r*t;
   float dist=root(sq(root(h.x*h.x+h.y*h.y)-R)+sq(h.z))-g;
   if(dist<.00018f)return t;t+=dist;
   if(ab(h.z)>g+.0002f)return 1e8f;
  }
  return 1e8f;
 }
 float u=p.x*r.x+p.z*r.z,k=sq(r.x)+sq(r.z)+1e-18f,m=sq(p.x)+sq(p.z)-sq(o.d.x);
 float disc=sq(u)-k*m;
 if(disc<0)return 1e8f;
 float D=root(disc),iv=1/(r.y==0.f?1e-20f:r.y);
 float h1=(o.d.y-p.y)*iv,h2=(-o.d.y-p.y)*iv;
 float l=high((-u-D)/k,low(h1,h2)),h=low((-u+D)/k,high(h1,h2));
 return l<=h?l:1e8f;
}
inline Hit trace(P start,P ray,float maxT,int avoid=-1){
 P inv=reciprocal(ray);Hit hit={maxT,-1};
 int stk[64],sp=0,idx=0;
 float distances[64];
 for(;;){
  Node& q=tree[idx];
  if(q.left!=-1){
   Node& A=tree[q.left];Node& B=tree[q.right];
   float l=box(A.lo-start,A.hi-start,inv,hit.t),r=box(B.lo-start,B.hi-start,inv,hit.t);
   if(l<hit.t||r<hit.t){
    if(l<hit.t&&r<hit.t){stk[sp]=l<r?q.right:q.left;distances[sp++]=high(l,r);}
    idx=l<r?q.left:q.right; continue;
   }
  }else{
   for(int j=q.start;j<q.end;j++){
    int id=ids[j];if(id==avoid)continue;
    float t=hitItem(items[id],start,ray,inv,hit.t);
    if(t>.00003f&&t<hit.t)hit={t,id};
   }
  }
  while(sp>0&&distances[sp-1]>=hit.t)--sp;
  if(sp==0)break;idx=stk[--sp];
 }
 return hit;
}
inline UInt hash32(UInt x){
 x ^= x>>16; x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;
}
inline float rand01(UInt h){return (hash32(h)>>8)*(1.f/16777216.f);}

