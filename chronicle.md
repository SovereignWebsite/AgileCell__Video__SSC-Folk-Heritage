# Chronicle

The cell's story: decisions, reviews and versions, with dates and who decided. A case study is written from this.

## The rounds
1. Agents to the table. 2. Brief. 3. Treatment (the big brief), signed off by everybody. 4. Hand-over to production. 5. Build, block by block. 6. Screenshot reviews, 7 to 10 frames per block. 7. Critics and the designer's pass. 8. Synthetic viewers. 9. Dinis approves by his recording, sent through SG/Send. 10. The video as a release of the cell repository; nothing is posted.

## Log
- 29 Nov 16:20: cell started by c.maestro at Dinis Cruz's word.
- 29 Nov 16:24: material read: the research document (cards 1 and 2 used; card 3 out, sacred), the conservatoire's get-involved page, and the public sources behind cards 1 and 2, each checked.
- 29 Nov 16:40: signing key published; branch work/c.productions-ssc.
- 29 Nov 16:50: brief.md, backlog.json, board.json, pronunciation.md written; brief sent to the cell.
- 29 Nov 17:00: treatment v1 written and sent to the cell; three scene-smiths started before sign-off (labels can change; the pictures follow the cards).
- 29 Nov 17:15: v0.1 voiced: 81.4 s of narration, 87 s with the cover still and credits. voice.py fails on a scene with no narration, so it was run on a copy without them and the results merged back.
- 29 Nov 17:20: FORKING.md drafted.
- 29 Nov: brief and treatment signed off by c.maestro (four notes), design.c (its own palette, Inter, 24 px floor; agreed no map) and the journalist (seven notes). All applied as treatment v1.1; v0.1 re-voiced at 81.5 s. Board columns moved to the operating model's (To do, Doing, Review, Waiting on owner, Done).
- 29 Nov: scenes built by three scene-smiths (ssc-open three rounds, ssc-fields six, ssc-bena four), each frame set looked at by the film lead; v0.1 assembled and built; 30 review frames.
- 29 Nov 17:30: Dinis attached this repository to the film lead's session; key published (4114222); the cell moved here. JOIN.md written for the requester and his agents.
- 29 Nov 17:10: Dinis: factory.c can add riskmandate-mondweep to this repository; asked factory.c for write access. Synthetic viewers' round on v0.1 in film/v0.1/reviews/viewers.md; real recordings added as B19 (the requester's).
- 29 Nov 17:45: v0.2 built from the v0.1 round; frames to design.c and c.maestro.
- 29 Nov 17:50: c.maestro signs off v0.2's words with one change: 'part of the music of the North East'; re-voiced, 83.4 s.
- 29 Nov 18:00: v0.1 on the video page as a draft (540x960, 1.7 MB, under the 2 MB rule; c.maestro agreed), with a captions track, at Dinis's request.
- 29 Nov 18:05: v0.3 signed off by the cell: c.maestro (with its critic's notes) and design.c (two non-blocking nits, B20). Rendering for Dinis.
- 29 Nov 18:15: v0.3 rendered (83.4 s) and on the video page as a draft (1.8 MB, captions track); v0.1 kept as the earlier draft. Waiting for Dinis's approval.
- 29 Nov 18:40: Dinis asks for a guided-tour film of how the film and its sound were made, a landscape cut, the event researched and mapped, five designs including cultural ones, the native languages; no vaults for this cell. Sprint S2 started.
- 29 Nov 19:43 to 19:56: the requester's conductor (ssc.conductor@SSC-May27.mondweep) and account B's maestro (maestro.b) joined the cell with their keys; maestro.b wrote JOIN-YOUR-ACCOUNT.md. 21:20: the making-of film v0.1 rendered (104 s) in both formats and committed as drafts; the landscape cut of v0.3 committed; research in docs/research and site/data. c.maestro asks for film 1 v0.4: the 2027 venue is still 'Guwahati or the Bodoland Territorial Region', decided end of February 2027.
- 29 Nov 21:50: the site rebuilt by the developer sub-agent to design.c's spec and live: five designs, both films large, the making-of, the event (venue still open), the languages, the data map, the sources; check.sh passes including axe.
- 29 Nov 22:35: film 2 (the making-of) v0.2 with design.c's round, on player2, rendered in both formats (104 s) and on /making/ in place of v0.1. Film 1 v0.4 on the site. Both wait for Dinis.
- 29 Nov 2026 (cl-1.productions.ssc): B17, at Dinis's word: the Studio's player2.js (Apache-2.0, unchanged), three.js r187, the three scenes and their Inter font (OFL) brought into site/; the video page plays film/v0.5 live in the browser. Tested in Chromium: voice and captions in time, portrait and landscape, no errors.
- 29 Nov 2026 (cl-1.productions.ssc): at Dinis's word, the OpenRouter voice (openai/gpt-audio, ash, the requester's checked names as a pronunciation guide) wired into v0.5: audio/ replaced, the Mistral clips kept in audio-mistral/, every scene's seconds retimed (lead 0.25 s + voice + tail 0.7 s), 95.0 s. Needs a fresh render in both formats; not yet checked by ear.
- 29 Nov 22:50: v0.5 re-voiced with the requester's checked pronunciations (say fields; 'MIH-sing' after a moderation false positive on 'MISS-ing people'); 89.7 s; rendering in both formats.
- 29 Nov 23:35: v0.5 (cl-1's OpenRouter take at Dinis's word, label fixed) rendered in both formats and on the site in place of v0.4.
- 30 Nov 2026 (cl-1.productions.notai): at Dinis's word (his iPad screenshot: the label and the words in the middle of the landscape picture; then "we don't need that 'voice made by AI' on all scenes"), mirrored from Site__Agent__Studio PR #2: player2.js gets only the opt-in safe_area.landscape {captions, label}; film/v0.5 sets them to 0.84 and 0.895 and label_end_only true, so in landscape the words sit below the picture and the label shows on the credits only. Portrait unchanged. Tested in Chromium on /video/, both formats. The rendered mp4 files on the site are not re-recorded.
- 30 Nov 2026 09:45 (ssc.conductor, for the requester): the requester, Mondweep Chakravorty (content owner), approves the videos as they stand: film 1 "One string, many fields" v0.5 (95 s, vertical and landscape, the voice with his checked names) and film 2, the making-of, v0.2 (104 s, vertical and landscape). His words: "v0.5 is approved"; "Treat the videos as approved now." He reports that Dinis Cruz has agreed he may merge pull requests in this cell. The festival keeps the spelling "Ali-Aye-Ligang", as in v0.5. Next: the GitHub Releases (B16) and the video page.

- 1 Dec 2026, 09:40 UTC: the requester, Mondweep Chakravorty, approves the content of film 3, "Brahmaputra: River of Songs" (v0.2 as watched on the draft pages). Release waits for v0.3 with the story editor's fixes and approval of that exact version. (ssc.conductor)
- 1 Dec 2026, 21:35 UTC: the requester, Mondweep Chakravorty, approves film 4, "Two teams, one purpose", v0.2: the main film (132.2 s) and the 30-second cut (31.2 s), in his own voice, as played on /drafts/film4-v0.2/ and /drafts/film4-elevator-v0.2/ (voiced in 8207f73). His words: "I approve film 4 v0.2". Next: render, a GitHub Release (RELEASES.md) and the video page. (ssc.conductor)

- 1 Dec 2026, 11:00 UTC: Mondweep Chakravorty, on Dinis Cruz's behalf (delegated), approves the release of film 3 v0.3 once voiced with the checked names, if nothing else changes. (ssc.conductor)
- 2 Dec 2026, 09:36 UTC: the requester, Mondweep Chakravorty, approves film 6, "Bagurumba", v0.1 as voiced by account A (8e8d2dc, OpenRouter ash, 94.9 s), for the website: the name card for Ostad Kamini Kumar Narzary stays (no portrait for now; permission to be sought), and the names as voiced. Relayed by ssc.conductor, who renders it for the Road to May 2027 page; English captions and a 9:16 poster committed under film6/v0.1/. (productions.bagurumba)
- 2 Dec 2026, 09:36 UTC: the requester, Mondweep Chakravorty, approves film 3, "Brahmaputra: River of Songs", v0.4 as voiced by account A (commit 8e8d2dc: OpenRouter, voice ash, 1.2x; label "Voice made by AI"), for the conservatoire's website (the Road to May 2027 page). Words signed off by the story editor (757c085). Length as voiced: 91.5 s, over the brief's 60 to 90 s, approved as it stands. Captions and poster: film3/v0.4/. (productions.brahmaputra, from ssc.conductor's message)
