from PIL import Image,ImageDraw,ImageFont
import glob,subprocess
def F(s,b=1):
  import os
  for p in ['/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'%('Bold' if b else 'Regular'),'/usr/share/fonts/truetype/noto/NotoSansKR-Bold.ttf']:
    if os.path.exists(p): return ImageFont.truetype(p,s,index=1)
  return ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}','sans:bold'],text=True),s)
S=Image.new('RGB',(1024,1024),'#f2f3f1');d=ImageDraw.Draw(S)
# 0..160 에어샤워 간판
d.rectangle((0,0,1024,160),fill='#f2f3f1');d.rectangle((0,0,170,160),fill='#20497c');d.text((85,80),'AS',font=F(88),fill='white',anchor='mm');d.text((205,66),'AIR SHOWER',font=F(72),fill='#22303a',anchor='lm');d.text((205,126),'에어샤워  /  CLEANROOM ENTRY',font=F(30),fill='#5b6a74',anchor='lm')
# 170..330 갱의실
d.rectangle((0,170,1024,330),fill='#f2f3f1');d.rectangle((0,170,170,330),fill='#20497c');d.text((85,250),'01',font=F(88),fill='white',anchor='mm');d.text((205,236),'GOWNING ROOM',font=F(72),fill='#22303a',anchor='lm');d.text((205,296),'갱의실  /  CLASS 1000',font=F(30),fill='#5b6a74',anchor='lm')
# 340..460 출구
d.rectangle((0,340,512,460),fill='#17734d');d.text((256,398),'CLEANROOM',font=F(66),fill='white',anchor='mm')
# 340..460 오른쪽: 주의
d.rectangle((520,340,1024,460),fill='#f7f7f4');d.rectangle((520,340,1024,372),fill='#e08a1e');d.text((772,355),'CAUTION',font=F(24),fill='white',anchor='mm');d.text((772,415),'한 번에 한 문만 열려요',font=F(36),fill='#22303a',anchor='mm')
# 470..990 착용 순서 안내판
d.rectangle((0,470,1024,1024),fill='#f7f8f7');d.rectangle((0,470,1024,540),fill='#20497c');d.text((40,505),'방진복 착용 순서',font=F(40),fill='white',anchor='lm');d.text((984,505),'GOWNING PROCEDURE',font=F(24),fill='#c7d4e3',anchor='rm')
for i,(a,b) in enumerate((('헤어캡','HAIR CAP'),('마스크','MASK'),('방진복','COVERALL'),('후드','HOOD'),('장갑','GLOVES'),('부츠','BOOTS'))):
  x=40+(i%3)*325;y=570+(i//3)*225;d.rectangle((x,y,x+300,y+200),outline='#c9d0d4',width=3,fill='white');d.ellipse((x+20,y+20,x+80,y+80),fill='#20497c');d.text((x+50,y+49),str(i+1),font=F(36),fill='white',anchor='mm');d.text((x+20,y+125),a,font=F(44),fill='#22303a',anchor='lm');d.text((x+20,y+170),b,font=F(24),fill='#7b8890',anchor='lm')
S.save('signs.png');S.save('/home/claude/room/signs.webp',quality=88)
