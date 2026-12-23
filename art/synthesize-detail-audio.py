"""V100.22 original machine sound design + edited CC0 clips already in dist/audio.
Only source samples are the repository's credited CC0 boots, gravel and metal impacts.
No web, music or proprietary sample used. Deterministic PCM mono, 24 kHz.
"""
from pathlib import Path
import wave
import numpy as np

RATE = 24000
OUT = Path(__file__).resolve().parents[1] / 'dist/audio'
rng = np.random.default_rng(10022)

def periodic_noise(n, lo, hi):
    freq = np.fft.rfftfreq(n,1/RATE)
    shape = (1-np.exp(-(freq/lo)**4))*np.exp(-(freq/hi)**2)
    sample = np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*shape,n=n)
    return sample / max(1e-12,np.sqrt(np.mean(sample**2)))

def loop_data(seconds):
    n=int(RATE*seconds)
    return n,np.arange(n)/RATE

def tone(t,hz,seconds,phase=0):
    # integer periods across seam
    exact=round(hz*seconds)/seconds
    return np.sin(2*np.pi*exact*t+phase)

def envelope(y, attack=.005, release=.035):
    n=len(y);a=min(n//3,int(attack*RATE));r=min(n//3,int(release*RATE))
    if a:y[:a]*=np.linspace(0,1,a)
    if r:y[-r:]*=np.linspace(1,0,r)
    return y

def write(name,a,peak=.80):
    a=np.asarray(a)
    maximum=max(abs(a))
    if maximum>peak:a=a*(peak/maximum)
    with wave.open(str(OUT/(name+'.wav')),'wb') as f:
        f.setparams((1,2,RATE,0,'NONE','not compressed'))
        f.writeframes((np.clip(a,-.99,.99)*32767).astype('<i2').tobytes())
    print(name, f'{len(a)/RATE:.2f}s rms {np.sqrt(np.mean(a*a)):.3f} peak {max(abs(a)):.3f}')

def read(name):
    with wave.open(str(OUT/(name+'.wav')),'rb') as f:
        a=np.frombuffer(f.readframes(f.getnframes()),'<i2')/32768
        fs=f.getframerate()
    return np.interp(np.arange(int(len(a)*RATE/fs))*fs/RATE,np.arange(len(a)),a)

def resize(a,n):
    b=np.zeros(n);b[:min(len(a),n)]=a[:n];return b

def filtered(a,lo,hi):
    f=np.fft.rfftfreq(len(a),1/RATE)
    return np.fft.irfft(np.fft.rfft(a)*(1-np.exp(-(f/lo)**4))*np.exp(-(f/hi)**2),n=len(a))

def norm_rms(a,rms):
    return a*(rms/max(np.sqrt(np.mean(a*a)),1e-9))

# Tyre contact independent of engine pitch: soft road roar, low rumble and
# irregular fine grain. No rhythmic loop reset transient.
seconds=3.2;n,t=loop_data(seconds)
tire=.045*periodic_noise(n,40,260)+.040*periodic_noise(n,250,1380)+.012*periodic_noise(n,1250,3500)
tire*=.91+.05*tone(t,.94,seconds)+.045*tone(t,1.56,seconds,.9)
write('vehicle_tire',tire)

# Industrial diesel carrier: low combustion pulses and mechanical texture,
# deliberately lower and more subdued than the small road pickup.
seconds=3.2;n,t=loop_data(seconds)
f=39.0
pulse=(.07*tone(t,f,seconds)+.035*tone(t,2*f,seconds,.4)+.017*tone(t,3*f,seconds,1.2)+.009*tone(t,5*f,seconds,.9))
base=.025*periodic_noise(n,36,460)+.007*periodic_noise(n,490,1400)
carrier=(pulse+base)*(.92+.04*tone(t,.62,seconds)+.035*tone(t,2.19,seconds,1.7))
write('crane_drive',carrier)

# Hoist motor: mid-body winding tone, hydraulic flow and quiet motor wind.
seconds=2.4;n,t=loop_data(seconds)
hoist=.045*periodic_noise(n,170,1000)+.011*periodic_noise(n,920,3200)+.024*tone(t,156,seconds)+.012*tone(t,312,seconds,1.0)+.006*tone(t,468,seconds,.4)
hoist*=.91+.06*tone(t,4.2,seconds)+.03*tone(t,.83,seconds,1.6)
write('crane_hoist',hoist)
# Slew/extension is lower and more granular, not the same sample pitch-shifted.
slew=.038*periodic_noise(n,65,420)+.013*periodic_noise(n,390,1100)+.019*tone(t,91,seconds)+.009*tone(t,182,seconds,1.4)
slew*=.91+.07*tone(t,6.25,seconds)+.02*tone(t,1.25,seconds,.4)
write('crane_slew',slew)

# Pavement feels firmer than gravel; use real CC0 boot transients, combine
# a light, short textured gravel scuff, and retain separate concrete samples.
for i in range(4):
    base=read('step_'+str(i*2));n=int(.36*RATE)
    step=norm_rms(filtered(resize(base,n),55,4500),.016)
    grit=norm_rms(filtered(resize(read('gravel_'+str(i)),n),480,5400),.0033)
    write('asphalt_step_'+str(i),envelope(step+grit))
    # On top of scrap, heel still strikes but secondary, damped metal ticks
    # express the loose sheet/fragment contact. No reverberation when still.
    metal=norm_rms(filtered(read('tick_'+str(i)),240,5200),.007)
    scrap=norm_rms(filtered(resize(base,n),70,3600),.011)
    offset=round((.035+.013*i)*RATE);end=min(n-offset,len(metal));scrap[offset:offset+end]+=metal[:end]
    write('scrap_step_'+str(i),envelope(scrap))

# Real CC0 clicks make the moment of claw closure sound physically definite.
# A short mechanical clack for release and a distinct, weightier contact.
n=int(.45*RATE)
hit=resize(read('bin_light'),n);release=resize(read('tick_1'),n)
clang=resize(read('tick_3'),n)
contact=norm_rms(filtered(hit,70,4300),.040)+norm_rms(filtered(clang,200,4800),.016)
write('claw_contact',envelope(contact))
write('claw_release',envelope(norm_rms(filtered(release,170,4400),.025)))
