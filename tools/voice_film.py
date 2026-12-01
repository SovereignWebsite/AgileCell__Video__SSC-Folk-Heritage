#!/usr/bin/env python3
# Voice a whole film version through OpenRouter, in one go:
#   python3 tools/voice_film.py <film dir>/<version>          e.g.  python3 tools/voice_film.py film3/v0.3
# For every scene with narration: voices its `say` field (or its narration) with tools/voice_openrouter.py, speeds it
# up 1.2x and trims silence (ffmpeg), writes <dir>/audio/NN-<id>.mp3, sets the scene's `audio` and `seconds`
# (lead 0.25 + clip + tail 0.7, unless the scene sets its own lead or tail) and the film's `voice` block, then prints
# the total. Needs OPENROUTER_API_KEY in your own environment (never committed) and ffmpeg. By cl-1.productions.ssc.
import json, os, subprocess, sys, tempfile, glob
from concurrent.futures import ThreadPoolExecutor

ver_dir = sys.argv[1].rstrip('/')
here = os.path.dirname(os.path.abspath(__file__))
path = os.path.join(ver_dir, 'scenes.json')
film = json.load(open(path))
todo = [s for s in film['scenes'] if (s.get('narration') or '').strip()]
os.makedirs(os.path.join(ver_dir, 'audio'), exist_ok=True)
for old in glob.glob(os.path.join(ver_dir, 'audio', '*.mp3')): os.remove(old)
tmp = tempfile.mkdtemp()

def voice(i_s):
    i, s = i_s
    wav = os.path.join(tmp, s['id'] + '.wav')
    out = subprocess.run([sys.executable, os.path.join(here, 'voice_openrouter.py'), path, s['id'], wav], capture_output=True, text=True)
    if out.returncode: raise SystemExit(f"{s['id']}: {out.stderr[-400:]}")
    mp3 = os.path.join(ver_dir, 'audio', f"{i:02d}-{s['id']}.mp3")
    trim = 'silenceremove=start_periods=1:start_threshold=-50dB'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', f'atempo=1.2,{trim},areverse,{trim},areverse', '-ar', '44100', '-b:a', '96k', mp3], check=True)
    return s['id'], out.stdout.strip()

with ThreadPoolExecutor(6) as ex:
    for sid, said in ex.map(voice, list(enumerate(todo, 1))): print(said[:160])

dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
for i, s in enumerate(todo, 1):
    s['audio'] = f"audio/{i:02d}-{s['id']}.mp3"
    s.setdefault('lead', 0.25); s.setdefault('tail', 0.7)
    s['seconds'] = round(s['lead'] + dur(os.path.join(ver_dir, s['audio'])) + s['tail'], 2)
film['voice'] = {**{k: v for k, v in film.get('voice', {}).items() if k not in ('status',)}, 'made_by_ai': True, 'provider': 'OpenRouter', 'model': 'openai/gpt-audio',
                 'voice': 'ash (a stock preset)', 'speed': 1.2, 'script': 'tools/voice_film.py', 'from': "each scene's say field where set, else its narration"}
open(path, 'w').write(json.dumps(film, indent=1, ensure_ascii=False) + '\n')
total = sum(s['seconds'] for s in film['scenes'])
print(f"{ver_dir}: {len(todo)} lines voiced, {total:.1f} s in all")
