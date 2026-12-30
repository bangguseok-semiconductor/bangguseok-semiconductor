# 장갑을 한 번에 쓱: 이미 계산한 장면을 새 속도로 다시 골라 영상(위 색, 아래 모양)으로
import numpy as np,subprocess,pickle
from PIL import Image,ImageFilter
from scipy.interpolate import PchipInterpolator as PC
from scipy.ndimage import grey_dilation,gaussian_filter
KD=[(0,25.5),(.5,23.5),(1.05,14.5),(1.35,12.6),(1.75,11.9),(2.25,7.2),(2.55,6.2),(2.85,5.9),(3.3,2.6),(3.55,2.0),(3.8,1.8),(4.25,0),(6.8,0)];dd=PC(*zip(*KD));D=np.array([float(dd(f/24)) for f in range(2,103)])
seq=[]
for i in range(39):
  u=i/38;e=u*u*(3-2*u);e=.55*e+.45*(1-(1-u)**2.2)*1.0;seq.append(2+int(np.argmin(np.abs(D-(D[0]*(1-e)+0)))))
seq=[2]*1+seq[1:]+list(range(102,172));seq=seq[:109];print(len(seq),seq[:40])
p=subprocess.Popen('ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s 1280x1440 -r 30 -i - -c:v libx264 -preset slow -crf 20 -g 6 -bf 0 -pix_fmt yuv420p -movflags +faststart -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709 /home/claude/bf/public/models/gowning/glove.mp4'.split(),stdin=subprocess.PIPE)
for f in seq:
  c=np.asarray(Image.open(f'fr/f_{f:03d}.png').convert('RGB')).astype(float);a=np.asarray(Image.open(f'ms/m_{f:03d}.png').getchannel('A')).astype(float)/255
  # 테두리에 남은 옛 배경색을 안쪽 색으로 덮기
  s=(a>.97).astype(float);k=gaussian_filter(s,2.2)+1e-4;b=np.stack([gaussian_filter(c[...,q]*s,2.2)/k for q in range(3)],-1);far=(k<.02)[...,None];b=np.where(far,205,b);c=np.where((a>.97)[...,None],c,b)
  C=Image.fromarray(c.clip(0,255).astype(np.uint8)).resize((1280,720),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,70,2));M=Image.fromarray((a*255).astype(np.uint8)).resize((1280,720),Image.LANCZOS)
  S=Image.new('RGB',(1280,1440));S.paste(C,(0,0));S.paste(Image.merge('RGB',(M,M,M)),(0,720));p.stdin.write(S.tobytes())
p.stdin.close();p.wait()
