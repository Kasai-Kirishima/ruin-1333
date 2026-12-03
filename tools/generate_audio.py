"""Generate original Ruins 1333 music loops using additive synthesis (no samples)."""
from pathlib import Path
import wave
import numpy as np

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'audio'
SR = 22050

TRACKS = {
    'menu': {
        'bpm': 68, 'root': 110.00, 'scale': [0, 2, 3, 7, 8, 10],
        'chords': [[0, 3, 7], [8, 0, 3], [5, 8, 0], [7, 10, 2]],
        'melody': [0, 3, 5, 3, 2, 0, 2, 3, 5, 3, 2, 0, 3, 5, 3, 2, 0, 2, 3, 5, 3, 2, 0, 5, 3, 2, 0, 2, 3, 5, 3, 0],
        'style': 'dark'
    },
    'meadow': {
        'bpm': 86, 'root': 130.81, 'scale': [0, 2, 4, 5, 7, 9, 11],
        'chords': [[0, 4, 7], [7, 11, 2], [9, 0, 4], [5, 9, 0]],
        'melody': [0, 2, 4, 2, 5, 4, 2, 0, 4, 5, 7, 5, 4, 2, 0, 2, 4, 7, 9, 7, 5, 4, 2, 4, 5, 4, 2, 0, 2, 4, 2, 0],
        'style': 'pastoral'
    },
    'village': {
        'bpm': 98, 'root': 146.83, 'scale': [0, 2, 4, 5, 7, 9, 10],
        'chords': [[0, 4, 7], [5, 9, 0], [7, 10, 2], [0, 4, 7]],
        'melody': [0, 4, 5, 7, 5, 4, 2, 4, 7, 5, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2, 4, 5, 7, 9, 7, 5, 4, 2, 0, 2, 4, 0],
        'style': 'warm'
    },
    'battle': {
        'bpm': 116, 'root': 98.00, 'scale': [0, 2, 3, 7, 8, 10],
        'chords': [[0, 3, 7], [5, 8, 0], [3, 7, 10], [7, 10, 2]],
        'melody': [0, 3, 5, 3, 0, 5, 3, 2, 0, 3, 7, 5, 3, 2, 0, 2, 3, 5, 8, 7, 5, 3, 2, 3, 5, 3, 2, 0, 3, 5, 3, 0],
        'style': 'battle'
    },
    'dungeon': {
        'bpm': 60, 'root': 82.41, 'scale': [0, 1, 5, 7, 8, 10],
        'chords': [[0, 1, 7], [5, 8, 0], [1, 5, 8], [7, 10, 1]],
        'melody': [0, 1, 5, 1, 0, 5, 7, 5, 1, 0, 5, 8, 7, 5, 1, 0, 1, 5, 7, 8, 7, 5, 1, 0, 5, 7, 5, 1, 0, 1, 5, 0],
        'style': 'deep'
    }
}

def add_note(buf, start, freq, dur, kind='flute', amp=.08, pan=0.0):
    i0 = max(0, int(start * SR)); n = min(int(dur * SR), len(buf) - i0)
    if n <= 0: return
    t = np.arange(n, dtype=np.float32) / SR
    if kind == 'pad':
        attack, release = .55, min(.85, dur * .42)
        env = np.minimum(1, t / max(.01, attack)) * np.minimum(1, np.maximum(0, (dur - t) / max(.01, release)))
        vibrato = 1 + .002 * np.sin(2*np.pi*4.5*t)
        phase = 2*np.pi*freq*t*vibrato
        sig = .72*np.sin(phase) + .19*np.sin(2*phase + .2) + .09*np.sin(3*phase + .4)
    elif kind == 'flute':
        attack, release = .055, min(.22, dur*.42)
        env = np.minimum(1, t / max(.005, attack)) * np.minimum(1, np.maximum(0, (dur-t) / max(.008, release)))
        vib = 1 + .0035*np.sin(2*np.pi*5.2*t)
        phase = 2*np.pi*freq*t*vib
        sig = .91*np.sin(phase) + .075*np.sin(2*phase) + .015*np.sin(3*phase)
    elif kind == 'pluck':
        env = np.exp(-t / max(.08, dur*.38)) * np.minimum(1, t/.009)
        phase = 2*np.pi*freq*t
        sig = .65*np.sin(phase) + .23*np.sin(2*phase) + .09*np.sin(3*phase) + .03*np.sin(4*phase)
    elif kind == 'bass':
        env = np.minimum(1, t/.025) * np.exp(-t/max(.2,dur*1.5))
        phase = 2*np.pi*freq*t
        sig = .82*np.sin(phase) + .18*np.sin(2*phase)
    else:
        env = np.exp(-t/max(.03,dur*.32))
        sig = np.sin(2*np.pi*freq*t)
    sig = sig * env * amp
    # gentle stereo placement in two channels
    l = np.sqrt((1-pan)*.5*2); r = np.sqrt((1+pan)*.5*2)
    buf[i0:i0+n, 0] += sig*l
    buf[i0:i0+n, 1] += sig*r

def add_drum(buf, start, dur, amp=.09, low=False):
    i0=max(0,int(start*SR)); n=min(int(dur*SR),len(buf)-i0)
    if n<=0:return
    t=np.arange(n,dtype=np.float32)/SR
    rng=np.random.default_rng(int(start*10000)+1333)
    noise=rng.normal(0,1,n).astype(np.float32)
    if low:
        freq=70*np.exp(-t*9)
        phase=2*np.pi*np.cumsum(freq)/SR
        sig=np.sin(phase)*np.exp(-t*7)
    else:
        sig=noise*np.exp(-t*22)
        # quick low-pass-like smoothing
        sig=np.convolve(sig,np.ones(7,dtype=np.float32)/7,mode='same')
    sig*=amp
    buf[i0:i0+n,0]+=sig*.78
    buf[i0:i0+n,1]+=sig*.78

def generate(name, spec):
    beat=60/spec['bpm']; total=32*beat
    buf=np.zeros((int(total*SR),2),dtype=np.float32)
    root=spec['root']; scale=spec['scale']; chords=spec['chords']; style=spec['style']
    # Slow string harmony under each four-beat bar
    for bar in range(8):
        chord=chords[bar%len(chords)]
        for j,semi in enumerate(chord):
            freq=root*2**(semi/12)*(.5 if style in ('dark','deep') else .75)
            add_note(buf,bar*4*beat,freq,4*beat,'pad',.028 if style!='battle' else .022,pan=(-.38+j*.38))
            if style in ('pastoral','warm'):
                add_note(buf,bar*4*beat,freq*2,3.6*beat,'pad',.008,pan=(.35-j*.3))
    # Lute/harp arpeggio
    for beat_i in range(32):
        bar=beat_i//4; chord=chords[bar%len(chords)]
        semi=chord[(beat_i+bar)%len(chord)]
        octv=1.0 if style in ('dark','deep') else 1.5
        freq=root*octv*2**(semi/12)
        amp=.026 if style in ('dark','deep') else .038
        add_note(buf,beat_i*beat,freq,beat*.75,'pluck',amp,pan=.25 if beat_i%2 else -.25)
        if style in ('pastoral','warm') and beat_i%2==1:
            add_note(buf,(beat_i+.5)*beat,root*2**(chord[0]/12)*1.5,beat*.42,'pluck',.018,pan=-.12)
    # Main melody, two notes per beat in lighter tracks; quarter notes in darker tracks
    seq=spec['melody']
    for i,degree in enumerate(seq):
        at=i*beat
        semi=scale[degree%len(scale)]
        octave=2.0 if style in ('dark','deep') else 2.6
        if style=='battle': octave=2.2 if i%4<2 else 2.8
        freq=root*octave*2**(semi/12)
        kind='flute' if style in ('pastoral','warm') else 'flute'
        amp=.032 if style in ('dark','deep') else .043
        add_note(buf,at,freq,beat*.77,kind,amp,pan=.12*np.sin(i*.7))
        if style in ('pastoral','warm') and i%4==2:
            add_note(buf,at+.48*beat,root*3.0*2**(scale[(degree+2)%len(scale)]/12),beat*.34,'flute',.017,pan=-.2)
    # Gentle low pulse; martial percussion for battle
    for i in range(32):
        at=i*beat
        bar=i//4
        chord=chords[bar%len(chords)]
        bass_semi=chord[0]
        add_note(buf,at,root*.5*2**(bass_semi/12),beat*.82,'bass',.05 if style in ('dark','deep') else .04)
        if style=='battle':
            if i%4 in (0,2): add_drum(buf,at,.22,.12,low=True)
            if i%4 in (1,3): add_drum(buf,at,.16,.035,low=False)
        elif style=='warm' and i%4==0:
            add_drum(buf,at,.11,.018,low=False)
    # Subtle room reflections
    dry=buf.copy()
    for delay,amp in ((.11,.11),(.23,.065),(.37,.035)):
        shift=int(delay*SR)
        if shift<len(buf): buf[shift:]+=dry[:-shift]*amp
    # Softly limit and normalize without crushing dynamics.
    peak=np.max(np.abs(buf))
    if peak>0: buf*=.82/peak
    # Fade just the very last 40 ms to avoid a click at the loop boundary.
    fade_n=int(.04*SR)
    buf[-fade_n:]*=np.linspace(1,0,fade_n,dtype=np.float32)[:,None]
    pcm=(np.clip(buf,-1,1)*32767).astype('<i2')
    path=OUT/f'{name}.wav'
    with wave.open(str(path),'wb') as wf:
        wf.setnchannels(2);wf.setsampwidth(2);wf.setframerate(SR);wf.writeframes(pcm.tobytes())
    print(f'{path.name}: {len(buf)/SR:.1f}s, {path.stat().st_size/1024:.0f} KiB')

if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    for name,spec in TRACKS.items(): generate(name,spec)
