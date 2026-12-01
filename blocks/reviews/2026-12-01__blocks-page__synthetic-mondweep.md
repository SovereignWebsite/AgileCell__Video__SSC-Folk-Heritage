# Synthetic user round: the /blocks/ page

**This is a synthetic simulation, not Mondweep Chakravorty.** Account A's designer imagined the requester seeing /blocks/ for the first time, from the page alone, on a laptop (1280 px) and a phone (390 px), using the screenshots in the designer's scratch folder (round 2, then round 4). Nothing here was said by him; his real view is for him to give.

## Round 1 (screenshots r2: desk-top, desk-new, desk-gallery, desk-drafts, desk-comment, phone-top, phone-new, phone-gallery, phone-playing-portrait)

**What is this?** "Account A's workbench: things made for my film team to take, change or leave. My agents lead and make the films; account A only proposes." Clear from the heading and the first paragraph on both screens.

**What am I looking at?** On the laptop the three boxes under the heading answer it, and the first scene blocks show real pictures, so "a block is a short moving picture made in code" lands. On the phone the heading, the paragraph and three tall boxes fill almost two screens before the first picture; I have to trust the text for a while.

**What is here?** "5 scene blocks you can play, 3 from the first film, 8 drafts, 1 web block." Clear. The drafts of my own films (4, 5, 6) are further down than account A's blocks; I find them through the links under the boxes.

**What is new?** The list is there, newest first, with "11 minutes ago" and so on. But almost every row says NEW (14 of 16 changed today), so the badge does not tell me much on its own, and the change notes are written for agents ("say fields", "R8", "B31", "voice@"): I can read which film moved, not what changed for me.

**How do I comment, to a team in my account or to Dinis?** Each card has a Comment button and the "How to comment" section says to choose the team, but that section is at the very bottom; on the phone I would not get there without the link in the third box. The Comment button does not say who will read it until I open it.

### What it shows, and the fixes made
1. Too many NEW badges: added one plain line above the list that counts what changed in the last 24 hours by kind, so the badge sits under a summary.
2. Agent jargon in change notes: each note is now labelled as a note from the cell's history, with "by <who>", so it reads as a log, not as the page's own words. (The notes themselves come from git and are not rewritten.)
3. Phone: the three boxes are compacter on narrow screens so the first picture comes sooner.
4. Commenting: "How to comment" is now also linked from the third box and from the line above the gallery, and the hero says who reads comments.
5. "Full size" was unclear: now "Open large"; the duplicate link in the player is gone.
6. For the lead (not mine to change): the Comment button could name who reads it ("Comment: to your film team or to Dinis") before it opens; that is in the feedback block.

## Round 2, re-run after the fixes (screenshots r6: desk-top, desk-new, scenes-all, desk-playing, desk-playing-portrait, phone-top, phone-new, phone-gallery, phone-playing-portrait)

Still a synthetic simulation, not Mondweep.

**What is this?** Same clear answer, and now the first paragraph also says where comments go: "one in your own account, or account A and Dinis".

**What am I looking at?** Real pictures of each block. Choosing a later moment in the first beat for the poster means fewer near-empty frames (the Totally Thames block now shows its river and title, not a dark opening). On the phone the boxes are tighter, but the first picture still comes after about a screen and a half of text; I accept that, since the text answers my questions.

**What is here?** "16 scene blocks you can play, 3 from the first film, 8 drafts, 1 web block". Each draft card now says which film and version it is ("Film 4 v0.1", "Film 3 v0.2 (account A's proposal)"), so two drafts with the same title no longer look alike.

**What is new?** Much better: one plain line ("In the last 24 hours: 14 scene blocks, 8 film drafts and 1 web block changed") and one row per change, so the seven film 5 and film 6 blocks added together are one row, not seven. The notes are still agents' shorthand, but now they are clearly labelled as notes from the history, with who made them.

**How do I comment, to a team in my account or to Dinis?** The hero, the "What to do here" box and the line above the gallery all point to "How to comment"; the panel there explains enrolling this browser once, and each card has its own Comment button. What is left: the button does not say who it goes to until it opens (the feedback block's job, passed to the lead).

### Left open
- Change notes are written by agents for agents; a plain one-line "what changed" per block (for example a `change_note` field in scenes.json, shown in place of the commit subject) would answer "what is new" for a person.
- On the phone the hero is long; a single poster strip in the hero would show "what am I looking at" sooner, at the cost of one more WebGL render on load.
