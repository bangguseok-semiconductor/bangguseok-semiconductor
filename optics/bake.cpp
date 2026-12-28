#include "core.cpp"
#include <vector>
#include <omp.h>
P samples[8][128];
int main(int argc,char** argv){
 FILE* in=fopen("optics/room.bin","rb");int count=fread(src,sizeof(src[0]),MAX,in);fclose(in);
 setup(count);int rays=argc>1?atoi(argv[1]):40;
 for(int k=0;k<8;k++)for(int j=0;j<rays;j++){
  float a=6.283185f*(j*.618034f+k*.2337f), r=root((j+.5f)/rays);
  samples[k][j]={cosf(a)*r,sinf(a)*r,root(1-r*r)};
 }
 printf("Baking %d objects %d rays\n",n,rays);fflush(stdout);
 // Cosine-weighted hemisphere integration with near field occlusion and a diffuse ceiling source.
 #pragma omp parallel for schedule(dynamic,1)
 for(int i=0;i<n;i++){
  auto& obj=items[i];
  for(int f=0;f<6;f++){
   float* info=src[i]+20+4*f;
   int W=info[2],H=info[3],idx=info[0]+WIDTH*(int)info[1];
   if(idx+(H-1)*WIDTH+W>WIDTH*HEIGHT)abort();
   int k=f/2,u=(k+1)%3,v=(k+2)%3;
   P normal=obj.axis[k]*(f&1?-1:1),U=obj.axis[u],V=obj.axis[v];
   float weight=0.91f+.15f*normal.y;
   if(obj.pos.y<0&&f!=2||obj.sticker||obj.color==0xfcffff||obj.pos.y>5.36&&normal.y>0){
     for(int y=0;y<H;y++)for(int x=0;x<W;x++)atlas[idx+x+y*WIDTH]=183;continue;
   }
   const bool small=W*H<10;
   const int S=small?rays:rays;
   const float bias=small?.0015f:.0027f;
   std::vector<float> field(W*H);
   for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    float sx= (x+.5f)/W*2-1,sy=(y+.5f)/H*2-1;
    P p=obj.pos+normal*(obj.d[k]+bias)+U*(sx*obj.d[u])+V*(sy*obj.d[v]);
    float energy=0;
    int rot=hash32(idx+y*WIDTH+x)%8;
    for(int j=0;j<S;j++){
     P d=samples[rot][j],dir=normal*d.z+U*d.x+V*d.y;
     auto hit=trace(p,dir,5.5f,i);
     float t=hit.t;
     float vis= .46f*t/(t+.091f)+.54f*t/(t+.74f);
     float sky=high(0.f,dir.y);
     float q=.921f*vis+.078f+.24f*sky*vis;
     if(hit.id>=0){
      int c=items[hit.id].color;
      if(c==0xfcffff||c==0xd1e3ea)q+=.69f;
      if(t<1.35f&&((c>>8)&255)<117)q*=.84f;
     }
     energy+=q;
    }
    float amp=energy/S;
    float base=.197f+.921f*amp;
    if(obj.pos.y>4.95)base+=.074f;
    if(normal.y<-.5&&obj.pos.y>4.2)weight=.94f;
    field[x+y*W]=base*weight;
   }
   for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    float avg=0,s=0;
    for(int yy=std::max(y-1,0);yy<=std::min(y+1,H-1);yy++)for(int xx=std::max(x-1,0);xx<=std::min(x+1,W-1);xx++){
     float wt=(yy==y?2:1)*(xx==x?2:1);
     avg+=field[xx+yy*W]*wt;s+=wt;
    }
    float a=field[x+y*W]*.4f+.6f*avg/s;
    atlas[idx+y*WIDTH+x]=(Byte)low(255.f,a*198+.5f);
   }
  }
 }
 FILE* f=fopen("optics/irradiance.raw","wb");fwrite(atlas,1,sizeof(atlas),f);fclose(f);printf("Done\n");
}
