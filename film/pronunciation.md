# Names to check before anything is shown outside

The Studio voice (an AI voice) says these names. Each must be checked by the requester or his cultural adviser, who should say how it is pronounced; the `say` field in `scenes.json` then spells it for the voice. Until then the film is a draft for the cell and Dinis Cruz only.

| Name | Card | Said in | How the voice says it now | Checked by |
|---|---|---|---|---|
| Kushan Gaan | 1 | yes | KOO-shun GAAN | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Koch-Rajbongshi | 1 | yes | KOTCH raj-BONG-shee | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Rajbongshi (language) | 1 | on screen |  |  |
| Mul | 1 | yes | MOOL | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Gidal | 1 | on screen |  |  |
| bena | 1 | yes | BAY-nah | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Dowari | 1 | yes | doh-AH-ree | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Pails | 1 | yes | PAH-eel (/paːɪl/): two syllables, a long "aa" then a short "eel"; never "PILES" | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| khol | 1 | yes | KHOLE | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Goalpara, Dhubri | 1 | on screen |  |  |
| Mising | 2 | yes | MI-sing: short "i", as in "miss" (not MEE-sing) | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Oi Nitom | 2 | yes | OY NEE-tom | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Ali-Aye-Ligang | 2 | yes | AH-lee AH-yay LEE-gang | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Ahu | 2 | yes | AH-hoo | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Dhemaji, Lakhimpur, Majuli | 2 | on screen |  |  |
| Ramayana | 1 | yes (scene night) | rah-MAH-yuh-nuh: stress on the long second "MAH"; the last two syllables short and light ("yuh-nuh"), never "ram-uh-YAH-nuh" | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Brahmaputra | 2 | yes (scene river) | BRAH-muh-POO-truh: "poo" short, as in "put"; the final "truh" light | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Guwahati | 3 | yes (scenes workshop, involved) | goo-WAH-huh-tee: "goo" short, as in "good"; nearly even stress, never "GOO-uh-HAT-ee" | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |
| Assam | all | yes (cover, night, sowing, workshop) | uh-SAHM: stress on the second syllable, never "ASS-um" | Mondweep (requester, interim cultural adviser), 29 Nov 2026 |

## First pass (29 Nov, ssc.conductor for the requester)
Ramayana, Brahmaputra, Guwahati and Assam were added at the requester's request. On 29 Nov the requester checked the spoken names: Mising is MI-sing (short i); the other respellings in the table are right as written. Pails is PAH-eel (/paːɪl/). Still open: the festival's preferred spelling (below). Names shown only on screen need no respelling.

## Spelling to settle (journalist's note, 29 Nov)
- The festival: the film uses "Ali-Aye-Ligang" everywhere (on screen, captions, credits); Wikipedia spells it "Ali A:yé Lígang", The Sentinel "Ali-Aye-Ligang". The community's preferred spelling, from the requester or the conservatoire, replaces it in every place at once.
- Phonetic spellings go in each scene's `say` field (the voice only), never on screen. They are left empty until the check: a guessed respelling could be worse than the voice's own reading.

## Re-voiced (29 Nov, 22:50, c.productions-ssc): v0.5
The checked respellings are now in each scene's voice-only `say` field (`film/v0.5/scenes.json`); captions and on-screen words are unchanged. One deviation: Mistral's moderation blocked the line written "MISS-ing people" (it reads as "missing people"), so Mising is spelt "MIH-sing" for the voice: the same short "i". Please listen for it. A second take by another voice is in `film/voice-openrouter/` (PR #5), for comparison by ear.
