# 비교 영상 만들기: python3 tools/etch-compare/render.py [preview|all]   (저장소 맨 위에서 실행)
import asyncio,base64,os,subprocess,sys,tempfile,time
from playwright.async_api import async_playwright
NAMES=['icp','ccp','dry','wet','sf6','hbr','c4f8','c4f6','ash','soak'];FPS=24;LEN={'icp':4,'ccp':4,**{n:7 for n in NAMES[2:]}};OUT='public/fabscope/etch'
mode=sys.argv[1] if len(sys.argv)>1 else 'all';only=sys.argv[2].split(',') if len(sys.argv)>2 else NAMES
async def main():
  sv=subprocess.Popen(['npx','vite','--port','5198','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True);time.sleep(5)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
      pg=await b.new_page(viewport={'width':960,'height':800});pg.on('pageerror',lambda e:print('오류',e))
      await pg.goto('http://127.0.0.1:5198/tools/etch-compare/index.html');await pg.wait_for_function('window.ok',timeout=120000)
      for n in only:
        k=NAMES.index(n);d=tempfile.mkdtemp();N=LEN[n]*FPS
        for i in ([int(N*.05),int(N*.35),N-1] if mode=='preview' else range(N)):
          r=await pg.evaluate(f'shot({k},{i/FPS})');open(f'{d}/{i:04d}.png','wb').write(base64.b64decode(r['img'].split(',')[1]))
        print(n,r['tags'],d,flush=True)
        if mode=='preview':continue
        subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',f'{d}/%04d.png','-c:v','libx264','-preset','veryslow','-crf','25' if n in('icp','ccp','dry','wet') else '28','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{OUT}/{n}.mp4'],check=True)
        still=0 if n in('icp','ccp') else N-1
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{d}/{still:04d}.png','-q:v','4',f'{OUT}/{n}.jpg'],check=True)
      await b.close()
  finally:os.killpg(sv.pid,15)
asyncio.run(main())
