"""Original simulated rain and thunder sound effects for Recyclingfirma."""
import random,math,wave,array
from pathlib import Path
audio=Path('dist/audio');rate=22050
def write(name,data,amplitude):
 peak=max(1,max(map(abs,data)));gain=amplitude/peak
 with wave.open(str(audio/(name+'.wav')),'wb') as w:
  w.setparams((1,2,rate,0,'NONE','not compressed'))
  w.writeframes(array.array('h',(int(a*gain) for a in data)).tobytes())
r=random.Random(714);n=rate*4;raw=[];slow=0
for i in range(n):
 white=r.uniform(-1,1);slow=.93*slow+.07*white;raw.append(.58*white+.8*slow)
k=1984
for i in range(k):
 t=i/k;raw[i]=raw[n-k+i]*(1-t)+raw[i]*t
write('rain',raw[:-k],14000)
r=random.Random(911);samples=[];low=0;mid=0;N=rate*5
for i in range(N):
 t=i/rate;white=r.uniform(-1,1);low=.989*low+.011*white;mid=.93*mid+.07*white
 env=(1-math.exp(-t*38))*math.exp(-t*1.02)
 boom=.6*math.sin(2*math.pi*(27*t+2*math.sin(t*2.5)))*math.exp(-t*.85)
 samples.append((4.5*low+.65*mid+boom)*env*max(0,min(1,(5-t)*3)))
write('thunder',samples,22000)
