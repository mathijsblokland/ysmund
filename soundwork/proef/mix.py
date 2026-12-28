"""Makes the sounds of Ysmund (the trial mixes, soundwork/proef/*.mp3) out of free recordings. Every sound is a stack of short recordings, cut,
pitched and mixed; what is in it stands here and in soundwork/proef/herkomst.md.

    mkdir pakketten && cd pakketten            # two packages with CC0 recordings
    npm pack game-sound-effects@0.2.6 && npm pack @fastmotion/sfx@0.7.0      # unpack them as gse/ and fm/
    python3 soundwork/proef/mix.py <folder with gse/ and fm/> [only this sound]    # needs numpy, scipy and ffmpeg
"""
import numpy as np, subprocess, sys, os
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
R=44100; P=sys.argv[1]; ONLY=sys.argv[2:]; A=P+'/gse/package/public/sounds/'; B=P+'/fm/package/sounds/'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__))); USED={}; NOW=[None]
import glob
rng=np.random.default_rng(7); LOG=[]
def load(n):
    LOG.append(n)
    p=A+n+'.mp3' if '/' in n else glob.glob(B+'**/'+n+'.flac',recursive=True)[0]
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).astype(float)
def pitch(x,f): n=int(len(x)/f); return np.interp(np.arange(n)*f,np.arange(len(x)),x)
def filt(x,kind,hz): return sosfilt(butter(4,hz,kind,fs=R,output='sos'),x)
def fade(x,i=.005,o=.05):
    x=x.copy(); a=int(i*R); b=min(len(x),int(o*R)); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b); return x
def cut(x,s,e,o=.05): return fade(x[int(s*R):int(e*R)],.005,o)
def norm(x,p=.8): return x/(np.abs(x).max()+1e-9)*p
def rms(x,t=.05): return x*(t/(np.sqrt((x**2).mean())+1e-9))
def room(x,s=1.2,w=.3,lp=4000):
    n=int(s*R); ir=filt(rng.standard_normal(n)*np.exp(-6*np.arange(n)/n),'low',lp); ir/=np.sqrt((ir**2).sum()); y=np.concatenate([x,np.zeros(n)]); c=fftconvolve(x,ir); y[:len(c)]+=w*c; return y
def mix(*L,dur=None):
    n=int(dur*R) if dur else max(int(t*R)+len(x) for x,t,_ in L); y=np.zeros(n)
    for x,t,g in L:
        i=int(t*R)
        if i>=n: continue
        m=min(len(x),n-i); y[i:i+m]+=x[:m]*g
    return y
def loop(x,dur,xf=1.0):          # one seamless bed out of a short recording
    f=int(min(xf,len(x)/R/3)*R); w=np.sqrt(np.linspace(0,1,f)); n=int(dur*R); y=np.zeros(n+len(x)); i=0
    u=x.copy(); u[:f]*=w; u[-f:]*=w[::-1]
    while i<n: y[i:i+len(u)]+=u; i+=len(u)-f
    y[:len(y)-n]+=y[n:]; return y[:n]
def wrap(L,dur):                 # events that may run over the end come back at the start
    n=int(dur*R); y=np.zeros(n)
    for x,t,g in L: np.add.at(y,(int(t*R)+np.arange(len(x)))%n,x*g)
    return y
class Shelf(dict):
    def __setitem__(s,k,v): USED[k]=sorted(set(LOG)|(SHARED if k.startswith('amb') else set())); LOG.clear(); dict.__setitem__(s,k,v)
SHARED=set(); S=Shelf()
k='casino-audio/'
S['card_flip']=mix((norm(load(k+'card-slide-3')),0,.7),(norm(load(k+'card-place-2')),.11,.9))
S['card_shuffle']=norm(load(k+'card-shuffle'))
S['coins']=mix((filt(norm(load('rpg-audio/handleCoins')),'low',6500),0,1),(norm(load('rpg-audio/handleSmallLeather')),.05,.5))
S['page']=norm(load('rpg-audio/bookFlip2'))
wh=lambda f,p: norm(pitch(load(f),p))
S['atk_dagger']=mix((wh('whoosh-fast-soft',1.15),0,.5),(norm(load('rpg-audio/knifeSlice')),.05,.9))
S['atk_blade']=mix((norm(load('rpg-audio/drawKnife2')),0,.35),(wh('whoosh-fast-hard',.85),.18,.9),(norm(load('impact-sounds/impactMetal_medium_001')),.36,.35))
S['atk_axe']=mix((wh('whoosh-medium-hard',.65),0,.9),(norm(pitch(load('opengameart/wood_chop-2'),.7)),.4,.8),(norm(load('impact-deep-hard')),.4,.7))
S['atk_bow']=mix((norm(pitch(load('rpg-audio/creak2'),1.5))[:int(.45*R)],0,.4),(norm(cut(load('opengameart/arrow-1'),0,1.2,.5)),.45,1))
fire=load('opengameart/campfire-1'); 
burst=filt(rng.standard_normal(int(1.3*R)),'low',900); t=np.arange(len(burst))/R; burst*=np.minimum(t/.06,1)*np.exp(-3.2*t)
S['atk_fire']=mix((norm(burst),0,.8),(wh('whoosh-slow-hard',.7),0,.5),(norm(cut(fire,2,3.3,.6)),.1,.6))
S['atk_frost']=room(mix((norm(load('opengameart/ice-1')),0,.9),(norm(pitch(load('opengameart/ice-3'),1.2)),.14,.7),(norm(load('impact-sounds/impactGlass_light_002')),.05,.25)),.8,.25,7000)
S['foe_wolf_attack']=mix((norm(pitch(load('opengameart/dog-2'),.72)),0,.9),(norm(pitch(load('opengameart/roar-2'),1.25)),.02,.45))
S['foe_bear_attack']=room(mix((norm(pitch(load('opengameart/roar-1'),.72)),0,1),(norm(pitch(load('opengameart/roar-3'),.6)),.08,.5)),.7,.18,2500)
S['foe_hollow_attack']=room(mix((norm(filt(pitch(load('opengameart/zombie-2'),.8),'low',3500)),0,.8),(norm(load('opengameart/ice-2')),.25,.5)),1.6,.4,3500)
# ambience, 20 seconds, seamless
D=20
brown=np.cumsum(rng.standard_normal(R*24)); brown=filt(brown,'high',35)
LOG.clear(); wind=loop(load('opengameart/wind-1'),D,1.5); wind2=loop(load('opengameart/wind-2'),D,1.5)
SHARED|={'opengameart/wind-1','opengameart/wind-2'}; LOG.clear()
def ev(n,t,g,p=1,r=None):
    x=norm(pitch(load(n),p)); x=room(x,*r) if r else x; return (x,t,g)
waves=[(filt(fade(norm(pitch(load(f'opengameart/ocean_wave-{i}'),.8)),.5,.8),'low',5000),t,g) for i,t,g in [(1,0,.22),(4,3.1,.26),(2,6.4,.2),(1,8.3,.25),(3,11.4,.22),(4,13.6,.25),(1,16.7,.2)]]
S['amb_harbour']=rms(filt(wind,'low',1200),.02)+wrap(waves+[ev('opengameart/seagull-2',4.5,.05,1,(1.5,.6,3000)),ev('opengameart/seagull-4',13,.04,1,(1.5,.6,3000)),ev('rpg-audio/creak1',7.4,.07,.7),ev('rpg-audio/creak3',15.5,.06,.65)],D)
S['amb_tavern']=rms(loop(fire,D,2),.035)+rms(filt(loop(load('opengameart/crowd-1'),D,2),'low',900),.022)+wrap([ev('opengameart/dishes-2',3,.05),ev('impact-sounds/impactPlank_medium_001',6.2,.06,.8),ev('opengameart/pour-1',10,.04),ev('casino-audio/dice-throw-1',14,.06),ev('rpg-audio/doorClose_2',17.2,.04,.9,(1,.4,1500))],D)
S['amb_icewood']=rms(wind,.03)+rms(filt(wind2,'low',500),.02)+wrap([ev('freesound/owl-1',4,.05,.9,(2.2,.8,2500)),ev('opengameart/twig_snap-1',9,.06),ev('impact-sounds/footstep_snow_002',9.6,.05),ev('freesound/wolf_howl-1',12,.045,.95,(2.5,1,1800))],D)
S['amb_mine']=rms(loop(filt(brown,'low',140),D,2),.03)+rms(filt(wind2,'low',300),.012)+wrap([ev('freesound/drip-1',.8,.09,.9,(2.8,.8,3500)),ev('freesound/drip-2',7.2,.08,.8,(2.8,.8,3500)),ev('freesound/drip-4',12.5,.09,.85,(2.8,.8,3500)),ev('rpg-audio/creak2',10,.05,.55,(2.5,.7,1500)),ev('impact-sounds/impactMining_001',16.4,.04,.8,(3,1.2,1200))],D)

I='impact-sounds/'; O='opengameart/'
# --- cards and menu
S['test_good']=mix((norm(load(I+'impactPlank_medium_000')),0,.9),(norm(load('impact-medium-soft')),.01,.6),(norm(load('rpg-audio/handleSmallLeather2')),.06,.35))
S['test_bad']=mix((norm(pitch(load(I+'impactPlank_medium_003'),.75)),0,.9),(norm(load(O+'twig_snap-2')),.12,.5))
rise=filt(rng.standard_normal(int(1.1*R)),'low',1500); u=np.linspace(0,1,len(rise)); rise*=u**2.5
S['level_up']=room(mix((norm(rise),0,.35),(norm(pitch(load(O+'drum-1'),.7)),1.05,.9),(norm(load('cinematic-drum-big')),1.05,.6),(norm(cut(fire,4,6.2,1.4)),1.1,.4)),1.5,.2,2500)
S['drink']=mix((norm(load(O+'pop-1')),0,.4),(norm(load(O+'drink-1')),.25,.9),(norm(load('casino-audio/chip-lay-1')),1.1,.3))
# --- places
S['amb_town']=rms(filt(wind,'low',900),.03)+wrap([ev(O+'hammer-1',3.2,.03,.9,(1.8,.8,1500)),ev(O+'hammer-1',4.1,.03,.9,(1.8,.8,1500)),ev(O+'hammer-1',5.05,.025,.92,(1.8,.8,1500)),ev(O+'crow-1',9.5,.03,1,(2,.8,2200)),ev(I+'footstep_snow_000',12.4,.045),ev(I+'footstep_snow_001',13,.045),ev(I+'footstep_snow_003',13.6,.04),ev(I+'footstep_snow_004',14.2,.035),ev('rpg-audio/doorClose_1',17.5,.03,.85,(1.2,.6,1400))],D)
big=[(filt(fade(norm(pitch(load(O+f'ocean_wave-{i}'),.55)),.9,1.2),'low',3500),t,g) for i,t,g in [(1,0,.3),(4,5.2,.36),(1,10.4,.28),(4,15.3,.34)]]
S['amb_coast']=rms(wind,.035)+wrap(big+[ev(O+'seagull-3',8,.03,.95,(1.8,.8,2500))],D)
S['amb_pass']=rms(loop(pitch(load(O+'wind-2'),.8),D,2),.05)+rms(filt(wind,'high',900),.012)
S['amb_ruin']=rms(filt(loop(load(O+'water_flow-1'),D,1),'low',1100),.012)+rms(loop(filt(pitch(load(O+'wind-2'),.6),'low',450),D,2),.03)+wrap([ev('freesound/drip-3',2,.08,.85,(3,.9,3000)),ev('freesound/drip-1',10,.07,.75,(3,.9,3000)),ev('rpg-audio/creak3',15,.035,.5,(3,1,1200))],D)
S['amb_hall']=rms(filt(loop(fire,D,2),'low',2500),.012)+rms(filt(wind,'low',350),.014)+wrap([ev('rpg-audio/bookFlip1',5,.03,.95,(1.6,.5,3000)),ev('rpg-audio/creak1',11,.025,.6,(2,.8,1500)),ev('rpg-audio/doorClose_3',16.4,.02,.8,(2.5,1,900))],D)
bel=filt(rng.standard_normal(int(1.6*R)),'band',[200,1100]); bel*=np.sin(np.linspace(0,np.pi,len(bel)))**2
S['amb_forge']=rms(filt(loop(fire,D,2),'low',3000),.03)+wrap([(norm(bel),t,.045) for t in (0,3.4,6.8,10.2,13.6,17)]+[ev(O+'hammer-3',t,.05,.9,(1.2,.5,3000)) for t in (4.6,5.5,6.4,12,12.9,13.8)],D)
S['amb_beacon']=rms(loop(pitch(fire,.85),D,2),.045)+rms(filt(wind,'low',700),.03)+wrap([(x,t,g*.4) for x,t,g in big],D)
dr=loop(filt(brown,'low',95),D,2); lf=.55+.45*np.sin(2*np.pi*np.arange(D*R)/R/10)
S['amb_silence']=rms(dr*lf,.045)+rms(loop(filt(pitch(load(O+'wind-1'),.45),'low',300),D,2),.018)+wrap([ev(O+'ice-2',4.5,.035,.7,(3.5,1.2,2500)),ev(O+'ice-4',13.5,.03,.6,(3.5,1.2,2500))],D)
# --- blows
S['atk_spear']=mix((wh('whoosh-fast-medium',1),0,.9),(norm(pitch(load('rpg-audio/creak3'),1.6))[:int(.2*R)],0,.25))
S['atk_blunt']=mix((wh('whoosh-medium-medium',.6),0,.9),(norm(load('rpg-audio/cloth2')),0,.3))
hum=filt(rng.standard_normal(int(.7*R)),'band',[90,420]); hum*=np.linspace(0,1,len(hum))**2
S['atk_magic']=room(mix((norm(hum),0,.8),(norm(filt(cut(fire,6,6.5,.3),'high',900)),.62,.5),(norm(load('impact-deep-soft')),.64,.9)),.8,.25,3000)
S['atk_throw']=mix((wh('whoosh-fast-soft',.9),0,.6),(norm(load(I+'impactGlass_medium_001')),.36,.8),(norm(load(O+'splash-2')),.4,.4),(norm(filt(load(O+'hiss-1'),'low',5000))[:int(.6*R)],.45,.2))
S['atk_blast']=room(mix((norm(load('sci-fi-sounds/explosionCrunch_002')),0,.7),(norm(load('sci-fi-sounds/lowFrequency_explosion_000')),0,.8),(norm(load(I+'impactGlass_heavy_002')),.12,.25)),.9,.2,2000)
S['atk_block']=mix((norm(load(I+'impactWood_heavy_001')),0,.9),(norm(load(I+'impactMetal_light_001')),.01,.3))
S['atk_miss']=mix((wh('whoosh-fast-medium',.9),0,.7),(norm(load(I+'footstep_snow_002')),.22,.5))
puff=filt(rng.standard_normal(int(.9*R)),'low',1400)*np.exp(-4*np.linspace(0,1,int(.9*R)))
S['atk_smoke']=mix((norm(load(O+'pop-3')),0,.4),(norm(puff),.03,.6),*[(norm(load(I+f'footstep_snow_00{k}')),.5+.17*k,.5-.07*k) for k in range(4)])
S['heal']=mix((norm(load(O+'breath-1')),0,.6),(norm(load('rpg-audio/cloth3')),.35,.7),(norm(cut(fire,8,9,.6)),.5,.2))
S['hit_body']=mix((norm(load(I+'impactPunch_heavy_001')),0,.9),(norm(load('rpg-audio/cloth1')),.02,.3))
S['hit_armour']=mix((norm(load(I+'impactMetal_heavy_001')),0,.5),(norm(load(I+'impactPunch_medium_001')),0,.9))
S['hit_ice']=mix((norm(load(I+'impactMining_002')),0,.6),(norm(load(O+'ice-1')),.01,.8))
# --- enemies: attack, hurt, end
fall=lambda n: norm(pitch(load(I+n),.75))
S['foe_wolf_hurt']=norm(pitch(load(O+'dog-3'),1.05))[:int(.6*R)]
S['foe_wolf_end']=mix((norm(pitch(load(O+'dog-3'),.8))[:int(.7*R)],0,.6),(fall('footstep_snow_001'),.55,.6),(fall('impactSoft_heavy_001'),.6,.8))
S['foe_bear_hurt']=norm(pitch(load(O+'roar-3'),.8))[:int(1.1*R)]
S['foe_bear_end']=mix((norm(pitch(load(O+'roar-4'),.55)),0,.8),(fall('impactSoft_heavy_002'),1.1,1),(fall('footstep_snow_003'),1.15,.5))
ticks=lambda n,gap,p: mix(*[(norm(pitch(load(I+f'impactGeneric_light_00{k%5}'),p+.08*(k%3))),k*gap+(.01*(k*7%3)),.5) for k in range(n)])
S['foe_crawler_attack']=mix((ticks(9,.055,1.5),0,.8),(norm(filt(load(O+'hiss-2'),'high',700))[:int(.9*R)],.25,.6))
S['foe_crawler_hurt']=mix((norm(filt(pitch(load(O+'hiss-3'),1.3),'high',900))[:int(.45*R)],0,.7),(norm(load(O+'squish-1')),.02,.6))
S['foe_crawler_end']=mix((ticks(8,.11,1.2),0,.6),(norm(load(O+'squish-3')),.1,.6),(fall('impactPlank_medium_002'),.95,.5))
S['foe_hollow_hurt']=room(mix((norm(pitch(load(O+'zombie-4'),.9))[:int(.7*R)],0,.7),(norm(load(O+'ice-3')),.02,.7)),.8,.25,3500)
S['foe_hollow_end']=room(mix((norm(filt(pitch(load(O+'zombie-3'),.65),'low',2500)),0,.6),(norm(pitch(load(O+'ice-4'),.8)),.7,.9),(norm(load(I+'impactMining_003')),.75,.4)),1.4,.35,3000)
suck=filt(rng.standard_normal(int(.9*R)),'low',700); suck*=np.linspace(0,1,len(suck))**3
S['foe_silence_attack']=room(mix((norm(suck),0,.7),(norm(load('bass-sub-drop-short')),.88,.8),(norm(load(O+'ice-2')),.9,.5)),2,.4,2000)
S['foe_silence_hurt']=room(mix((norm(filt(pitch(load(O+'wind-2'),1.7),'band',[250,1400]))[:int(1.2*R)]*np.sin(np.linspace(0,np.pi,int(1.2*R))),0,.8),(norm(load(O+'ice-3')),.1,.5)),1.6,.4,2500)
S['foe_silence_end']=room(mix((norm(pitch(load(O+'ice-1'),.55)),0,.9),(norm(pitch(load(O+'ice-4'),.5)),.25,.9),(norm(load('boom-hit-soft')),.05,.6),(fade(norm(cut(wind,0,2.6)),1,1.3),.9,.5)),1.8,.3,3000)
S['foe_lamplighter_attack']=mix((norm(hum),0,.9),(norm(burst),.6,.8),(norm(load(I+'impactGlass_light_001')),.62,.25))
S['foe_lamplighter_end']=room(mix((norm(load(I+'impactGlass_heavy_001')),0,.8),(norm(load(I+'impactGlass_heavy_003')),.12,.6),(norm(puff),.15,.4)),1.2,.25,3500)

if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); rows=[]
    for k,x in S.items():
        if ONLY and k not in ONLY: continue
        amb=k.startswith('amb'); x=np.nan_to_num(x)
        if amb: x=np.tanh(x/np.sqrt((x**2).mean())*.07); x=np.concatenate([x,x[:R]])     # one second extra: the game fades one round into the next
        else:
            nz=np.nonzero(np.abs(x)>.01*np.abs(x).max())[0]; x=fade(norm(x[max(0,nz[0]-60):nz[-1]+400],.85),.002,.04)
            if len(x)>2.6*R: x=fade(x[:int(2.6*R)],.002,.8)
        p=f'{OUT}/{k}.mp3'; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-map_metadata','-1','-b:a','64k' if amb else '80k',p],input=x.astype(np.float32).tobytes(),check=True)
        sp=np.abs(np.fft.rfft(x))**2; top=np.sort(sp)[-5:].sum()/sp.sum(); rows.append((k,len(x)/R,np.sqrt((x**2).mean()),top,os.path.getsize(p)//1024))
    for r in rows: print('%-24s %5.2fs rms %.3f toon %3.0f%% %4dKB'%(r[0],r[1],r[2],r[3]*100,r[4]))
    if not ONLY:
        K=('casino-audio/','impact-sounds/','rpg-audio/','sci-fi-sounds/')
        def src(n): return ('Kenney' if n.startswith(K) else 'Freesound' if n.startswith('freesound/') else 'OpenGameArt' if '/' in n else 'SFX Kit')+': `'+n.split('/')[-1]+'`'
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'herkomst.md'),'w') as f:
            f.write('# Herkomst van de geluiden\n\nGemaakt door `soundwork/proef/mix.py`. Alle opnames komen uit twee pakketten die ze als [CC0](https://creativecommons.org/publicdomain/zero/1.0/) aanbieden: vrij te gebruiken, ook in een spel dat je verkoopt, zonder naam te noemen.\n\n- **Kenney:** [kenney.nl](https://kenney.nl), zelf uitgegeven als CC0. Zeker.\n- **OpenGameArt en Freesound:** via [game-sound-effects 0.2.6](https://www.npmjs.com/package/game-sound-effects). Dat pakket zegt dat alles CC0 is, maar noemt niet per bestand de maker. Kijk dit na voordat Ysmund verkocht wordt.\n- **SFX Kit:** van Wyzowl, via [@fastmotion/sfx 0.7.0](https://www.npmjs.com/package/@fastmotion/sfx), met CC0-verklaring.\n\n| Geluid | Gemaakt van |\n|---|---|\n')
            for k in S: f.write(f"| `{k}` | {', '.join(src(n) for n in USED[k]) or 'alleen berekende ruis'} |\n")
