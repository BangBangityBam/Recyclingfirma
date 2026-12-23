"""V100.23 collector-robot original audio design.
Periodic electric motor/rolling sound, and soft pickup/drop servo sounds.
Handling uses the existing credited CC0 metal click recording; no fetched assets.
Use Python/NumPy to produce deterministic 24 kHz mono PCM WAV.
"""
from pathlib import Path
import wave
import numpy as np
RATE=24000
OUT=Path(__file__).resolve().parents[1]/'dist/audio'
rng=np.random.default_rng(10023)
def periodic_noise(n,lo,hi):
 f=np.fft.rfftfreq(n,1/RATE);shape=(1-np.exp(-(f/lo)**4))*np.exp(-(f/hi)**2)
 result=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*shape,n=n)
 return result/max(1e-12,np.sqrt(np.mean(result**2)))
def write(key,s):
 assert np.max(abs(s))<.80
 with wave.open(str(OUT/(key+'.wav')),'wb') as w:
  w.setparams((1,2,RATE,0,'NONE','not compressed'))
  w.writeframes((s*32767).astype('<i2').tobytes())
 print(key,len(s)/RATE,'sec rms',round(np.sqrt(np.mean(s*s)),4),'peak',round(max(abs(s)),4))
def tone(t,hz,d,phase=0):
 return np.sin(2*np.pi*round(hz*d)/d*t+phase)
def clip(key):
 with wave.open(str(OUT/(key+'.wav')),'rb') as w:
  y=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768; r=w.getframerate()
 return np.interp(np.arange(int(len(y)*RATE/r))*r/RATE,np.arange(len(y)),y)
def resize(x,n):
 a=np.zeros(n);a[:min(n,len(x))]=x[:n];return a
def norm(x,rms):
 return x*rms/max(1e-10,np.sqrt(np.mean(x*x)))
def fade(y,attack=.012,release=.065):
 n=len(y);a=min(n//3,int(attack*RATE));b=min(n//3,int(release*RATE))
 y[:a]*=np.linspace(0,1,a);y[-b:]*=np.linspace(1,0,b);return y

# Rubber wheel hiss and a quiet four-pole motor whine, unlike the heavier
# vehicle loops. Several integer-frequency partials and periodic noise:
# no click, no silence gap at the loop seam.
d=3.2;n=int(RATE*d);t=np.arange(n)/RATE
wheel=.035*periodic_noise(n,96,410)+.018*periodic_noise(n,450,1500)
gear=.019*tone(t,184,d)+.010*tone(t,368,d,1.4)+.006*tone(t,552,d,.2)
gear*=.89+.08*tone(t,7.5,d,.8)+.03*tone(t,1.25,d)
write('robot_drive',wheel+gear+.008*periodic_noise(n,1000,2900))
# Distinct short servo gestures and softly edited CC0 clicks. These are
# genuine handling transitions, not repeating electronic beeps.
for key,secs,direction,metal in [('robot_pickup',.32,1,'tick_3'),('robot_drop',.30,-1,'tick_1')]:
 n=int(secs*RATE);t=np.arange(n)/RATE
 phase=2*np.pi*(210*t+direction*95*t*t/secs)
 servo=(.038*np.sin(phase)+.012*np.sin(phase*2+.6)+.010*periodic_noise(n,220,1300))
 env=np.minimum(1,t/.025)*np.maximum(0,1-t/secs)**1.4
 click=norm(resize(clip(metal),n),.019)
 # Pickup latch after servo begins, release immediately as load is transferred.
 offset=int((.071 if direction>0 else .006)*RATE)
 shifted=np.zeros(n);shifted[offset:]=click[:n-offset]
 write(key,fade(servo*env+shifted))
