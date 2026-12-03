# HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
# Monta i video: fotogrammi + voce (v/*.wav) + musica (variabile MUS nel file), a -14 LUFS.
import json, subprocess, sys, os
S=os.path.dirname(os.path.abspath(__file__)); MUS='/home/user/lemomo-ai/lemo-opuscar/films/horizon-presentazione/music/score.wav'
os.makedirs(S+'/out',exist_ok=True)
inizi={'1-lancio':15,'2-terreno':150,'3-rotta':165,'4-senza-internet':114,'5-semplice':178}
for k in json.load(open(S+'/clips.json')):
    j=json.load(open(f'{S}/fr/{k}.json')); D=j['durata']
    cmd=['ffmpeg','-loglevel','error','-y','-framerate','24','-i',f'{S}/fr/{k}/%05d.jpg','-ss',str(inizi[k]),'-t',str(D),'-i',MUS]
    fc=[f'[1:a]volume=0.5,afade=t=in:d=0.6,afade=t=out:st={D-1.2}:d=1.2[m]']; mix='[m]'
    for i,t in enumerate(j['tempi']):
        cmd+=['-i',f"{S}/v/{t['id']}.wav"]; fc.append(f"[{i+2}:a]adelay={int(t['t']*1000)}:all=1,volume=1.6[v{i}]"); mix+=f'[v{i}]'
    fc.append(f"{mix}amix=inputs={len(j['tempi'])+1}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
    cmd+=['-filter_complex',';'.join(fc),'-map','0:v','-map','[a]','-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-profile:v','high','-r','24',
          '-c:a','aac','-b:a','192k','-t',str(D),'-movflags','+faststart',f'{S}/out/video-{k}.mp4']
    subprocess.run(cmd,check=True); print(k,D,os.path.getsize(f'{S}/out/video-{k}.mp4')//1024,'kB')
