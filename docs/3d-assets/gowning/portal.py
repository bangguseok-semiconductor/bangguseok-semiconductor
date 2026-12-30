import asyncio,base64,io
from PIL import Image
from playwright.async_api import async_playwright
B='http://127.0.0.1:4180/'
JS='''async([w,h])=>{const m=await import('/src/fabscope/engine/mesh.ts'),g=await import('/src/fabscope/engine/gpu.ts'),r=await import('/src/fabscope/engine/render.ts');
const V={floor:1,id:'PECVD-300',detail:false,part:'',removed:[],exploded:0,xray:false,cut:false,oht:true,utility:-1,fp:true,access:-1};const c=document.createElement('canvas');const k=g.gpuWalk(c,m.make(V),m.make({...V,car:14.68}),V);
for(let i=0;i<300&&!k.lit();i++)await new Promise(r=>setTimeout(r,100));const cam={...r.home(),walk:true,at:[-7.55,1.62,1.18],yaw:-1.245,pitch:-.061,zoom:1.27};k.render(cam,m.make({...V,car:14.68}),w,h,false);const u=c.toDataURL('image/png');k.dispose();return u}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,w,h in(('wide',1920,1080),('tall',1000,1900)):
      pg=await b.new_page(viewport={'width':1200,'height':900});pg.set_default_timeout(200000);await pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith((B,'data:','blob:')) else r.abort());await pg.goto(B+'fab.html');await pg.evaluate("document.getElementById('root').remove()")
      u=await pg.evaluate(JS,[w,h]);im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB');print(n,im.size);im.resize((w,h),Image.LANCZOS).save(f'/home/claude/bf/public/models/gowning/line_{n}.webp',quality=86,method=6);await pg.close()
    await b.close()
asyncio.run(main())
