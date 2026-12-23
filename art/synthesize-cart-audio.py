"""Original procedural caster sounds, no external recordings/samples.
Run from project root with Python + NumPy; output mono PCM WAV at 44.1 kHz.
"""
from pathlib import Path
import wave
import numpy as np

RATE = 44100
OUT = Path(__file__).resolve().parents[1] / 'dist/audio'
rng = np.random.default_rng(10001)

def noise(n, low, high):
    f = np.fft.rfftfreq(n, 1/RATE)
    shape = (1 - np.exp(-(f/low)**4)) * np.exp(-(f/high)**2)
    s = np.fft.rfft(rng.standard_normal(n)) * shape
    s[0] = 0
    result = np.fft.irfft(s, n=n)
    return result / np.sqrt(np.mean(result**2))

def write(name, samples):
    samples = np.clip(samples, -.99, .99)
    with wave.open(str(OUT / (name+'.wav')), 'wb') as wav:
        wav.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        wav.writeframes((samples*32767).astype('<i2').tobytes())

# Periodic filtered noise avoids discontinuity when the caster loop repeats.
# A broad wheel-on-concrete texture, with short, irregularly spaced caster taps.
duration=6
n=RATE*duration
t=np.arange(n)/RATE
roll=.054*noise(n,78,610)*(.83+.13*np.sin(2*np.pi*(15/duration)*t)+.04*np.sin(2*np.pi*t/duration))
roll+=.012*noise(n,500,1500)
for when,level in [(0.42,.028),(.94,.016),(1.58,.030),(2.73,.019),(3.21,.024),(4.56,.032),(5.56,.017)]:
    start=int(when*RATE)
    nclick=int(.10*RATE)
    u=np.arange(nclick)/RATE
    envelope=np.sin(np.pi*np.minimum(1,u/.013)/2)**2 * np.exp(-u/.018)
    click=level*envelope*noise(nclick,160,1800)
    roll[(start+np.arange(nclick))%n]+=click
write('cart',roll)

# Brief dry axle creak (no sharp piercing whistle). This is triggered very
# sparingly according to traveled distance, never embedded in the roll loop.
n=int(.23*RATE)
t=np.arange(n)/RATE
phase=2*np.pi*(565*t + 105*t*t/.23 + 14*np.sin(2*np.pi*8*t)/(2*np.pi*8))
env=np.sin(np.pi*t/.23)**1.8
texture=(.76*np.sin(phase)+.17*np.sin(2*phase)+.09*noise(n,650,1600))
creak=.095*env*texture
write('cart_squeak',creak)
