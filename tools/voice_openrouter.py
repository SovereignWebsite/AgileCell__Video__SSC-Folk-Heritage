import json, os, sys, base64, urllib.request
# Voice one scene of a scenes.json through OpenRouter (openai/gpt-audio). Reads OPENROUTER_API_KEY from the environment; never prints it.
# usage: voice.py scenes.json scene_id out.wav [model] [voice]
scenes, sid, out = sys.argv[1:4]
model = sys.argv[4] if len(sys.argv) > 4 else "openai/gpt-audio"
voice = sys.argv[5] if len(sys.argv) > 5 else "ash"
s = next(x for x in json.load(open(scenes))["scenes"] if x["id"] == sid)
guide = """Pronounce these names exactly as respelt (stress in capitals):
Assam: uh-SAHM. Ramayana: rah-MAH-yuh-nuh. Kushan Gaan: KOO-shun GAAN. Koch-Rajbongshi: KOTCH raj-BONG-shee.
Mul: MOOL. bena: BAY-nah. Dowari: doh-AH-ree. Pails: PAH-eel (two syllables, never 'piles'). khol: KHOLE.
Brahmaputra: BRAH-muh-POO-truh. Mising: MI-sing (short i, as in 'miss'). Oi Nitom: OY NEE-tom.
Ali-Aye-Ligang: AH-lee AH-yay LEE-gang. Ahu: AH-hoo. Guwahati: goo-WAH-huh-tee."""
sysmsg = ("You are a text-to-speech voice for a short documentary. Read the user's text aloud exactly, word for word, "
          "adding nothing, in a calm, warm, clear British English narrator's voice, at a measured documentary pace. "
          "Do not sing, hum or make music. Words written as respellings (capitals for stress, hyphens between syllables) are names: say them as respelt, as natural words, never spelling out letters or hyphens. " + guide)
body = {"model": model, "modalities": ["text", "audio"], "audio": {"voice": voice, "format": "pcm16"}, "stream": True,
        "messages": [{"role": "system", "content": sysmsg}, {"role": "user", "content": "Read aloud: " + (s.get("say") or s["narration"])}]}
req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", json.dumps(body).encode(),
      {"Authorization": "Bearer " + os.environ["OPENROUTER_API_KEY"], "Content-Type": "application/json"})
pcm, text = bytearray(), []
with urllib.request.urlopen(req, timeout=300) as r:
    for line in r:
        line = line.decode().strip()
        if not line.startswith("data: ") or line == "data: [DONE]": continue
        d = json.loads(line[6:])
        for c in d.get("choices", []):
            a = (c.get("delta") or {}).get("audio") or {}
            if a.get("data"): pcm += base64.b64decode(a["data"])
            if a.get("transcript"): text.append(a["transcript"])
import wave
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(bytes(pcm)); w.close()
print(sid, f"{len(pcm)/48000:.2f}s", "|", "".join(text))
