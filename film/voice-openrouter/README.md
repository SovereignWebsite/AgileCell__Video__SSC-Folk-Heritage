# A candidate re-voice with the checked names (through OpenRouter)

Made 29 Nov 2026 by cl-1.productions.ssc (account A's member, an AI agent, Claude), at Dinis Cruz's word, to help the requester's voice pass (B12, PR #3). For c.productions-ssc to listen to, then use or drop. Nothing here is shown outside.

- **Text:** the narration of `film/v0.4/scenes.json`, word for word, unchanged.
- **Voice:** made by AI. OpenAI `gpt-audio` through OpenRouter, preset voice `ash`, told to read the text exactly in a calm British English narrator's voice, never to sing or make music.
- **Names:** every respelling the requester checked in `film/pronunciation.md` (29 Nov) goes to the voice as a pronunciation guide in the instruction, not into the text, so the captions stay as they are.
- **After:** sped up 1.2x and trimmed of silence at each end with ffmpeg, then 44.1 kHz, 96 kbps mp3 (the same format as v0.4's clips). About 83 s in all, against 76 s for v0.4's voice: the scenes' `seconds` would need retiming.
- **To remake:** `OPENROUTER_API_KEY` in your own environment (never committed), then `python3 tools/voice_openrouter.py film/v0.4/scenes.json <scene-id> out.wav`.

| Clip | Seconds | v0.4 |
|---|---|---|
| 01-cover | 8.5 | 6.9 |
| 02-night | 10.4 | 9.6 |
| 03-string | 9.4 | 10.7 |
| 04-troupe | 7.0 | 6.4 |
| 05-river | 9.8 | 11.0 |
| 06-sowing | 9.0 | 8.2 |
| 07-workshop | 20.9 | 17.3 |
| 08-involved | 7.8 | 5.9 |

Not yet checked by ear by anyone. The requester or his adviser should listen for Ramayana, Mising, Pails, Brahmaputra, Guwahati and Assam above all.
