// 라인의 빛을 한 번 계산해 두는 프로그램. g++ -O3 -march=native -ffast-math -fopenmp bake.cpp -o bake && ./bake scene.txt light.ppm light.raw
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstdint>
#include <vector>
#include <algorithm>
#include <cstring>
#include <omp.h>
using namespace std;
struct V { float x, y, z; };
static inline V operator+(V a, V b){ return {a.x+b.x,a.y+b.y,a.z+b.z}; }
static inline V operator-(V a, V b){ return {a.x-b.x,a.y-b.y,a.z-b.z}; }
static inline V operator*(V a, float s){ return {a.x*s,a.y*s,a.z*s}; }
static inline V operator*(V a, V b){ return {a.x*b.x,a.y*b.y,a.z*b.z}; }
static inline float dot(V a, V b){ return a.x*b.x+a.y*b.y+a.z*b.z; }
static inline V norm(V a){ return a*(1/sqrtf(dot(a,a)+1e-20f)); }
static inline V cross(V a, V b){ return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x}; }
struct Piece { int t; V c, ax[3]; float h[3]; V alb; V emit; uint32_t id; int color; float lo[3], hi[3]; };
struct Node { float lo[3], hi[3]; int l, r, a, n; };
static vector<Piece> P; static vector<int> ord; static vector<Node> N;
struct Rng { uint64_t s; float f(){ s ^= s<<13; s ^= s>>7; s ^= s<<17; return (float)((s*2685821657736338717ull)>>40)*(1.f/16777216.f); } };
static int build(int a, int b){
  Node n; for(int k=0;k<3;k++){n.lo[k]=1e9;n.hi[k]=-1e9;} for(int i=a;i<b;i++)for(int k=0;k<3;k++){n.lo[k]=min(n.lo[k],P[ord[i]].lo[k]);n.hi[k]=max(n.hi[k],P[ord[i]].hi[k]);}
  int id=N.size(); n.a=a;n.n=b-a;n.l=n.r=-1;N.push_back(n); if(b-a<=2) return id;
  float best=1e30; int ba=-1,bc=0; vector<float> R(b-a+1);
  auto area=[](float*l,float*h){float x=h[0]-l[0],y=h[1]-l[1],z=h[2]-l[2];return x*y+y*z+z*x;};
  for(int ax=0;ax<3;ax++){ sort(ord.begin()+a,ord.begin()+b,[&](int i,int j){return P[i].lo[ax]+P[i].hi[ax]<P[j].lo[ax]+P[j].hi[ax];});
    float l[3]={1e9,1e9,1e9},h[3]={-1e9,-1e9,-1e9}; for(int i=b-1;i>a;i--){for(int k=0;k<3;k++){l[k]=min(l[k],P[ord[i]].lo[k]);h[k]=max(h[k],P[ord[i]].hi[k]);}R[i-a]=area(l,h);}
    for(int k=0;k<3;k++){l[k]=1e9;h[k]=-1e9;} for(int i=a+1;i<b;i++){for(int k=0;k<3;k++){l[k]=min(l[k],P[ord[i-1]].lo[k]);h[k]=max(h[k],P[ord[i-1]].hi[k]);}float c=area(l,h)*(i-a)+R[i-a]*(b-i);if(c<best){best=c;ba=ax;bc=i;}} }
  sort(ord.begin()+a,ord.begin()+b,[&](int i,int j){return P[i].lo[ba]+P[i].hi[ba]<P[j].lo[ba]+P[j].hi[ba];});
  int l=build(a,bc),r=build(bc,b); N[id].l=l;N[id].r=r;N[id].n=0; return id; }
// 부딪힌 거리. any=true면 막혔는지만
static inline bool strike(const Piece&p, V o, V d, float&far, int&face){
  if(p.t==2) return false;
  V q=o-p.c; float l[3]={dot(q,p.ax[0]),dot(q,p.ax[1]),dot(q,p.ax[2])}, r[3]={dot(d,p.ax[0]),dot(d,p.ax[1]),dot(d,p.ax[2])};
  if(p.t==0){ float n=-1e9,f=1e9; int fa=0; for(int k=0;k<3;k++){ float i=1/(fabsf(r[k])<1e-9f?1e-9f:r[k]), a=(-p.h[k]-l[k])*i,b=(p.h[k]-l[k])*i; int s=1; if(a>b){swap(a,b);s=0;} if(a>n){n=a;fa=k*2+s;} f=min(f,b);} if(n<=f&&n>1e-5f&&n<far){far=n;face=fa;return true;} return false; }
  float a=r[0]*r[0]+r[2]*r[2],b=l[0]*r[0]+l[2]*r[2],D=b*b-a*(l[0]*l[0]+l[2]*l[2]-p.h[0]*p.h[0]); if(D<0||a<1e-9f)return false; float s=sqrtf(D),i=1/(fabsf(r[1])<1e-9f?1e-9f:r[1]),y1=(-p.h[1]-l[1])*i,y2=(p.h[1]-l[1])*i,lo=min(y1,y2),c=(-b-s)/a,n=max(c,lo),f=min((s-b)/a,max(y1,y2));
  if(n<=f&&n>1e-5f&&n<far){far=n; if(lo>c) face=r[1]>0?3:2; else {float X=l[0]+r[0]*n,Z=l[2]+r[2]*n; face=fabsf(X)>fabsf(Z)?(X<0?1:0):(Z<0?5:4);} return true;} return false; }
static int trace(V o, V d, float&far, int&face, bool any){
  float inv[3]={1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z)},O[3]={o.x,o.y,o.z}; int st[64],top=0,hit=-1; st[top++]=0;
  auto slab=[&](const Node&n){float a=0,b=far;for(int k=0;k<3;k++){float u=(n.lo[k]-O[k])*inv[k],v=(n.hi[k]-O[k])*inv[k];a=max(a,min(u,v));b=min(b,max(u,v));}return a<=b?a:1e9f;};
  while(top){ const Node&n=N[st[--top]]; if(n.n){ for(int i=n.a;i<n.a+n.n;i++) if(strike(P[ord[i]],o,d,far,face)){hit=ord[i]; if(any) return hit;} continue; }
    float a=slab(N[n.l]),b=slab(N[n.r]); if(a<b){ if(b<1e8f)st[top++]=n.r; if(a<1e8f)st[top++]=n.l; } else { if(a<1e8f)st[top++]=n.l; if(b<1e8f)st[top++]=n.r; } }
  return hit; }
static bool inside(V p){ int st[64],top=0; st[top++]=0; while(top){const Node&n=N[st[--top]]; if(p.x<n.lo[0]||p.y<n.lo[1]||p.z<n.lo[2]||p.x>n.hi[0]||p.y>n.hi[1]||p.z>n.hi[2])continue; if(n.n){for(int i=n.a;i<n.a+n.n;i++){const Piece&q=P[ord[i]];V l=p-q.c;float x=dot(l,q.ax[0]),y=dot(l,q.ax[1]),z=dot(l,q.ax[2]); if(q.t==0&&fabsf(x)<q.h[0]&&fabsf(y)<q.h[1]&&fabsf(z)<q.h[2])return true; if(q.t==1&&fabsf(y)<q.h[1]&&x*x+z*z<q.h[0]*q.h[0])return true;}}else{st[top++]=n.l;st[top++]=n.r;}} return false; }
struct Lamp { V c,u,v,n; float area; V e; }; static vector<Lamp> L;
static V hemi(V n, float a, float b){ float r=sqrtf(a),t=6.2831853f*b; V h=fabsf(n.y)<.9f?V{0,1,0}:V{1,0,0},u=norm(cross(h,n)),v=cross(n,u); return u*(r*cosf(t))+v*(r*sinf(t))+n*sqrtf(max(0.f,1-a)); }
const int W=4096, GAP=1; const float FD=64, FX=12, FZ=8;
struct Rect{int x,y,w,h;}; static vector<Rect> R; static vector<V> E, D; static vector<uint8_t> ok; static int H;
static inline V radiosity(int id,int face,V p){ // 튕겨 나오는 빛
  const Piece&q=P[id]; if(q.emit.x>0) return {0,0,0};
  int x,y;
  if(p.y<.02f&&face==2){ const Rect&r=R[0]; x=r.x+min(r.w-1,max(0,(int)((p.x+FX)*FD))); y=r.y+min(r.h-1,max(0,(int)((p.z+FZ)*FD))); }
  else { const Rect&r=R[1+id*6+face]; if(!r.w) return {0,0,0}; V l=p-q.c; int b=face>>1,u=(b+1)%3,v=(b+2)%3; float s=dot(l,q.ax[u])/(2*q.h[u])+.5f,t=dot(l,q.ax[v])/(2*q.h[v])+.5f; x=r.x+min(r.w-1,max(0,(int)(s*r.w))); y=r.y+min(r.h-1,max(0,(int)(t*r.h))); }
  return E[y*W+x]*q.alb; }
static V direct(V p,V n,int ns,Rng&g){ static thread_local vector<float> c; c.resize(L.size()); float sum=0; for(size_t i=0;i<L.size();i++){ V d=L[i].c-p; float r2=dot(d,d)+.05f; d=d*(1/sqrtf(r2)); float w=max(.06f,dot(n,d)+.1f)*max(0.03f,-dot(L[i].n,d)+.05f)*L[i].area*L[i].e.y/r2; if(-dot(L[i].n,p-L[i].c)>0) w=0; sum+=w; c[i]=sum; }
  V a={0,0,0}; if(sum<=0) return a; float off=g.f(); size_t i=0; for(int s=0;s<ns;s++){ float u=(s+off)/ns*sum; while(i<L.size()-1&&c[i]<u)i++; const Lamp&l=L[i]; float pdf=(c[i]-(i?c[i-1]:0))/sum; if(pdf<=0)continue; V q=l.c+l.u*(g.f()*2-1)+l.v*(g.f()*2-1),d=q-p; float r2=dot(d,d),r=sqrtf(r2); d=d*(1/r); float cn=dot(n,d),cl=-dot(l.n,d); if(cn<=0||cl<=0)continue; float far=r-.002f; int f; if(trace(p,d,far,f,true)>=0)continue; a=a+l.e*(cn*cl*l.area/(3.14159265f*max(r2,.002f))/pdf); } return a*(1.f/ns); }
static V gather(V p,V n,int ns,Rng&g){ V a={0,0,0}; float o1=g.f(),o2=g.f(); for(int s=0;s<ns;s++){ float u=fmodf((s+.5f)/ns+o1*.999f,1.f),v=fmodf(s*.61803398875f+o2,1.f); V d=hemi(n,u,v); float far=60; int f=0; int id=trace(p,d,far,f,false); if(id>=0) a=a+radiosity(id,f,p+d*far); } return a*(1.f/ns); }
struct Spot{V p,n;};
static bool spot(int ri,float s,float t,Spot&o){ // 칸 안의 자리 → 장면 속 점
  if(ri==0){ o.p={(s)/FD-FX,.011f,(t)/FD-FZ}; o.n={0,1,0}; return !inside(o.p); }
  const Piece&q=P[(ri-1)/6]; int face=(ri-1)%6,b=face>>1,u=(b+1)%3,v=(b+2)%3; float sg=face&1?-1:1; const Rect&r=R[ri]; float a=(s/r.w*2-1),c=(t/r.h*2-1);
  float l[3]; l[u]=a*q.h[u]*.998f; l[v]=c*q.h[v]*.998f; l[b]=sg*q.h[b]; o.n=q.ax[b]*sg;
  if(q.t==1&&b!=1){ int w=b==0?2:0; l[b]=sg*sqrtf(max(0.f,q.h[0]*q.h[0]-l[w]*l[w])); }
  if(q.t==1&&b==1){ float k=sqrtf(l[0]*l[0]+l[2]*l[2])/q.h[0]; if(k>.99f){l[0]*=.99f/k;l[2]*=.99f/k;} }
  o.p=q.c+q.ax[0]*l[0]+q.ax[1]*l[1]+q.ax[2]*l[2]+o.n*.0015f; return !inside(o.p); }
int main(int ac,char**av){
  FILE*f=fopen(av[1],"r"); int n; if(fscanf(f,"%d",&n)!=1)return 1; float Q=ac>4?atof(av[4]):1; P.resize(n);
  auto lin=[](int c){V v={(c>>16)/255.f,((c>>8)&255)/255.f,(c&255)/255.f};return v*v;};
  for(auto&p:P){ float a[12],e[4]; unsigned id; int col,fin; if(fscanf(f,"%d %f %f %f",&p.t,&p.c.x,&p.c.y,&p.c.z)!=4)return 1; (void)a;
    for(int k=0;k<3;k++){ if(fscanf(f,"%f %f %f %f",e,e+1,e+2,e+3)!=4)return 1; p.ax[k]={e[0],e[1],e[2]}; p.h[k]=e[3]; } if(fscanf(f,"%d %d %u",&col,&fin,&id)!=3)return 1;
    p.id=id;p.color=col;p.alb=lin(col)*.9f; if(fin)p.alb={.35f,.36f,.37f}; p.emit={0,0,0}; if(col==16580607)p.emit={.965f,1,1.02f}; if(col==13755370)p.emit={.25f,.28f,.3f};
    float*c=&p.c.x; for(int k=0;k<3;k++){ float r=0; for(int j=0;j<3;j++)r+=fabsf((&p.ax[j].x)[k])*p.h[j]; p.lo[k]=c[k]-r-1e-4f;p.hi[k]=c[k]+r+1e-4f; } }
  ord.resize(n); for(int i=0;i<n;i++)ord[i]=i; build(0,n);
  // 등: 드러난 면마다 하나씩
  for(auto&p:P) if(p.emit.x>0&&p.t==0) for(int fa=0;fa<6;fa++){ int b=fa>>1,u=(b+1)%3,v=(b+2)%3; V nn=p.ax[b]*(fa&1?-1.f:1.f); float ar=4*p.h[u]*p.h[v]; if(ar<.02f||nn.y>.5f)continue; V c=p.c+nn*(p.h[b]+.0025f); if(inside(c))continue; L.push_back({c,p.ax[u]*p.h[u],p.ax[v]*p.h[v],nn,ar,p.emit}); }
  fprintf(stderr,"%d pieces %zu lamps %zu nodes\n",n,L.size(),N.size());
  // 칸 크기와 보이는 면 고르기
  vector<uint16_t> S((n*6+1)*2,0); S[0]=FX*2*FD; S[1]=FZ*2*FD; R.assign(n*6+1,{0,0,0,0}); long total=0;
  #pragma omp parallel for schedule(dynamic,32) reduction(+:total)
  for(int i=0;i<n;i++){ Piece&p=P[i]; if(p.t==2||p.emit.x>0||p.hi[1]<.02f)continue; Rng g{(uint64_t)i*7919+12345};
    float zone=fabsf(p.c.z), dn=p.c.y>4.2f?20:zone>7.1f||fabsf(p.c.x)>11?24:40;
    for(int fa=0;fa<6;fa++){ int b=fa>>1,u=(b+1)%3,v=(b+2)%3; auto sz=[&](float h){return max(1,min(512,(int)ceilf(2*h*dn-.35f)));}; int w=sz(p.h[u]),h=sz(p.h[v]); if(p.h[u]*p.h[v]*4<.0012f)w=h=1; if(p.t==1&&b!=1){ (b==0?w:h)=min(b==0?w:h,64); }
      int ri=1+i*6+fa; R[ri]={0,0,w,h}; bool seen=false; for(int k=0;k<48&&!seen;k++){ Spot s; if(!spot(ri,g.f()*w,g.f()*h,s))continue; for(int j=0;j<4&&!seen;j++){ float far=60;int q; V d=hemi(s.n,g.f(),g.f()); if(trace(s.p,d,far,q,false)>=0&&far>.03f)seen=true; } }
      if(!seen){R[ri]={0,0,0,0};continue;} S[ri*2]=w;S[ri*2+1]=h; total+=w*h; } }
  R[0]={0,0,S[0],S[1]};
  { vector<int> o; for(size_t i=0;i<R.size();i++)if(S[i*2])o.push_back(i); stable_sort(o.begin(),o.end(),[&](int a,int b){ if(S[a*2+1]!=S[b*2+1])return S[a*2+1]>S[b*2+1]; if(S[a*2]!=S[b*2])return S[a*2]>S[b*2]; return a<b; }); int x=0,y=0,t=0; for(int i:o){ int w=S[i*2]+GAP*2,h=S[i*2+1]+GAP*2; if(x+w>W){y+=t;x=t=0;} R[i]={x+GAP,y+GAP,S[i*2],S[i*2+1]}; t=max(t,h); x+=w; } H=(y+t+15)/16*16; fprintf(stderr,"%zu faces, %ld texels + floor, atlas %dx%d\n",o.size(),total,W,H); }
  if(ac>5) return 0;
  E.assign((size_t)W*H,{0,0,0}); D=E; ok.assign((size_t)W*H,0); vector<V> I=E,T=E;
  vector<pair<int,int>> rows; for(size_t i=0;i<R.size();i++)for(int y=0;y<R[i].h;y++)rows.push_back({(int)i,y});
  { Rng g{99}; for(size_t i=rows.size()-1;i>0;i--)swap(rows[i],rows[(size_t)(g.f()*i)]); }
  double t0=omp_get_wtime();
  auto pass=[&](int ns,bool dir,vector<V>&out){
    #pragma omp parallel for schedule(dynamic,16)
    for(size_t k=0;k<rows.size();k++){ int ri=rows[k].first,y=rows[k].second; const Rect&r=R[ri]; Rng g{(k+1)*0x9E3779B97F4A7C15ull^(uint64_t)ns*977}; g.f();g.f();
      for(int x=0;x<r.w;x++){ size_t at=(size_t)(r.y+y)*W+r.x+x; V a={0,0,0}; int got=0; const int J=4; for(int j=0;j<J;j++){ Spot s; bool good=false; for(int q=0;q<4&&!good;q++) good=spot(ri,x+((j&1)+g.f())*.5f,y+((j>>1)+g.f())*.5f,s); if(!good)continue; got++; a=a+(dir?direct(s.p,s.n,ns/J,g):gather(s.p,s.n,ns/J,g)); }
        if(got){out[at]=a*(1.f/got);ok[at]=1;} } } };
  auto fill=[&](vector<V>&B){ // 다른 물체에 파묻힌 칸은 옆 칸 빛으로 메워요
    #pragma omp parallel for schedule(dynamic,64)
    for(size_t i=0;i<R.size();i++){ const Rect&r=R[i]; if(!r.w)continue; vector<uint8_t> g(r.w*r.h); int bad=0; for(int y=0;y<r.h;y++)for(int x=0;x<r.w;x++){g[y*r.w+x]=ok[(size_t)(r.y+y)*W+r.x+x];bad+=!g[y*r.w+x];} for(int it=0;it<600&&bad&&bad<r.w*r.h;it++){ auto n2=g; for(int y=0;y<r.h;y++)for(int x=0;x<r.w;x++)if(!g[y*r.w+x]){ V a={0,0,0};int c=0; for(int q=0;q<4;q++){int X=x+(q==0)-(q==1),Y=y+(q==2)-(q==3); if(X<0||Y<0||X>=r.w||Y>=r.h||!g[Y*r.w+X])continue; a=a+B[(size_t)(r.y+Y)*W+r.x+X];c++;} if(c){B[(size_t)(r.y+y)*W+r.x+x]=a*(1.f/c);n2[y*r.w+x]=1;bad--;} } g=n2; } } };
  auto smooth=[&](vector<V>&B,int times,float keep){ for(int it=0;it<times;it++){ T=B; const int st=1<<it;
    #pragma omp parallel for schedule(dynamic,64)
    for(size_t i=0;i<R.size();i++){ const Rect&r=R[i]; for(int y=0;y<r.h;y++)for(int x=0;x<r.w;x++){ size_t at=(size_t)(r.y+y)*W+r.x+x; 
      float q[9];int c9=0; for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){int X=x+dx,Y=y+dy; if(X<0||Y<0||X>=r.w||Y>=r.h)continue; q[c9++]=T[(size_t)(r.y+Y)*W+r.x+X].y;} nth_element(q,q+c9/2,q+c9); float mid=q[c9/2];
      V a={0,0,0}; float w=0; for(int dy=-2;dy<=2;dy++)for(int dx=-2;dx<=2;dx++){int X=x+dx*st,Y=y+dy*st; if(X<0||Y<0||X>=r.w||Y>=r.h)continue; V s=T[(size_t)(r.y+Y)*W+r.x+X]; static const float kk[3]={6,4,1}; float k=kk[abs(dx)]*kk[abs(dy)],e=(s.y-mid)/(keep*(mid+.01f)); k*=expf(-e*e)+1e-5f; a=a+s*k;w+=k; } B[at]=a*(1/w); } } } };
  pass(max(8,(int)(160*Q)),true,D); fill(D); smooth(D,3,.16f); fprintf(stderr,"direct %.0fs\n",omp_get_wtime()-t0); E=D;
  for(int b=0;b<4;b++){ pass(max(4,(int)((b<3?24:256)*Q)),false,I); fill(I); smooth(I,4,.25f); for(size_t i=0;i<E.size();i++)E[i]=D[i]+I[i]; fprintf(stderr,"bounce %d %.0fs\n",b,omp_get_wtime()-t0); }
  // 밝기 맞춤: 통로 바닥의 평균을 기준으로
  double m=0;int c=0; for(int y=448;y<576;y++)for(int x=256;x<1280;x++){m+=E[(size_t)(R[0].y+y)*W+R[0].x+x].y;c++;} float ex=(float)(1.0/(m/c)); fprintf(stderr,"aisle %.4f\n",m/c);
  auto enc=[&](float v){return (uint8_t)min(255.f,max(0.f,sqrtf(max(0.f,v*ex))*255/1.6f+.5f));};
  vector<uint8_t> img((size_t)W*H*3,128); for(size_t i=0;i<R.size();i++){const Rect&r=R[i]; if(!r.w)continue; for(int y=-GAP;y<r.h+GAP;y++)for(int x=-GAP;x<r.w+GAP;x++){ V v=E[(size_t)(r.y+min(r.h-1,max(0,y)))*W+r.x+min(r.w-1,max(0,x))]; uint8_t*o=&img[((size_t)(r.y+y)*W+r.x+x)*3]; o[0]=enc(v.x);o[1]=enc(v.y);o[2]=enc(v.z); }}
  f=fopen(av[2],"wb"); fprintf(f,"P6\n%d %d\n255\n",W,H); fwrite(img.data(),1,img.size(),f); fclose(f);
  // 움직이는 물건(천장 운반차 · 웨이퍼 통)이 쓸 공기 중의 빛
  const int nx=49,ny=12,nz=33; vector<float> A(nx*ny*nz*6); vector<uint8_t> G(nx*ny*nz);
  #pragma omp parallel for schedule(dynamic,8)
  for(int i=0;i<nx*ny*nz;i++){ V p={-12+.5f*(i%nx),.02f+.47f*(i/nx%ny),-8+.5f*(i/nx/ny)}; p.x=min(11.7f,max(-11.7f,p.x));p.z=min(7.5f,max(-7.5f,p.z)); Rng g{(uint64_t)i*31337+7}; g.f(); G[i]=!inside(p); if(!G[i])continue; for(int q=0;q<6;q++){ V nn={0,0,0}; (&nn.x)[q>>1]=q&1?-1:1; A[q*nx*ny*nz+i]=(direct(p,nn,96,g)+gather(p,nn,192,g)).y; } }
  for(int it=0;it<20;it++){ auto g=G; for(int z=0;z<nz;z++)for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){ int i=(z*ny+y)*nx+x; if(G[i])continue; int c=0; float a[6]={0}; int o[6][3]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}}; for(auto&d:o){int X=x+d[0],Y=y+d[1],Z=z+d[2]; if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz)continue; int j=(Z*ny+Y)*nx+X; if(!G[j])continue; c++; for(int q=0;q<6;q++)a[q]+=A[q*nx*ny*nz+j];} if(c){for(int q=0;q<6;q++)A[q*nx*ny*nz+i]=a[q]/c; g[i]=1;} } G=g; }
  f=fopen(av[3],"wb"); uint32_t head[8]={(uint32_t)n,(uint32_t)W,(uint32_t)H,(uint32_t)GAP,(uint32_t)nx,(uint32_t)ny,(uint32_t)nz,0}; fwrite(head,4,8,f); for(auto&p:P)fwrite(&p.id,4,1,f); fwrite(S.data(),2,S.size(),f); vector<uint8_t> B(A.size()); for(size_t i=0;i<A.size();i++)B[i]=enc(A[i]); fwrite(B.data(),1,B.size(),f); fclose(f);
  fprintf(stderr,"done %.0fs\n",omp_get_wtime()-t0); }
