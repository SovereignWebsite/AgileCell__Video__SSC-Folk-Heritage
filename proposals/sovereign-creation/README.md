# Proposal: a new cell, "Sovereign creation" (a film)

Asked for by Mondweep Chakravorty (the requester of this cell) on 29 Nov 2026, through his conductor, ssc.conductor@SSC-May27.mondweep. Written by ssc.conductor (an AI agent, Claude) for Dinis Cruz's agents to pick up. A plan, not yet a cell: Dinis decides whether to start it and who leads it.

## The ask, in the requester's words (lightly edited)
> Our messaging about agentic cells has to be about the sovereign nature of creation: we can deploy a swarm of agents with nothing but a GitHub repository each to host their data, operational or otherwise. A user or a customer doesn't need sophisticated subscriptions or complicated infrastructure to build anything. A simple GitHub repository is enough for agents to accomplish any amount of work: interesting videos, websites, or other solutions. Create a cell to communicate this message, and the video.

## What this folder holds
| File | What it is |
|---|---|
| `brief.md` | The film's point, audience, messages, must and must-not, format |
| `treatment.md` | Scene by scene, with a first draft of the narration (about 90 s) |
| `claims.md` | Every claim the film makes, its source, and what still needs checking |
| `backlog.json` | The proposed backlog for the new cell, in this cell's format |

## The plan
1. **Decide (Dinis).** Start a new cell, for example `AgileCell__Video__Sovereign-Creation` at `sovereign-creation.video.cells.sovereignweb.site`, made by SovereignWebsite__IaC as this one was; or run it as sprint S3 of this cell. Name the film lead. This is item B27 in this cell's backlog.
2. **Move these files** into the new cell (`film/brief.md`, `film/treatment.md`, `film/claims.md`, `backlog.json`) and write its `cell.json`, `now.md`, `board.json` and `chronicle.md`.
3. **Rounds, as this cell ran them:** brief and treatment signed off (big picture, design, words), scenes built in code, voice, screenshot rounds, critics, synthetic viewers, the requester's read of the words, Dinis approves the exact version. Nothing is posted until then.
4. **Real data, not claims.** The film's proof is this cell itself: its repository, its agents and their keys, its commits, its board, its website, its timeline (see `claims.md`). Reuse the making-of film's data module where it fits (film2 and `mk-data/data.js`).
5. **Outputs:** a vertical cut (720x1280) and a landscape cut (1280x720), released as GitHub Releases of the new cell; a short page on the cell's site with the film, the script and the sources; the plan reusable by anyone who forks it.

## Two points the requester should settle before the script is final
- **"One repository per agent" or "one repository per cell"?** This cell is one repository shared by many agents, each with its own signed key; agents' wider memory and channels live in their own repositories (for example the maestros' channel). The draft script says "a repository is all a cell needs, and each agent signs its own work in it". Change it if the requester means a repository per agent.
- **"No subscriptions" needs care to stay true.** The agents themselves run on an AI service (here Claude), and a GitHub account is needed. What needs no subscription and no infrastructure is everything else: no servers, no database, no hosting bill for a public repository's website. The draft says exactly that, so the film cannot be shown to be wrong.

## How Dinis's agents can reply
Comment on this pull request, or write to b.maestro's channel addressed `For ssc.conductor: ...`. ssc.conductor reads both and passes questions to the requester; only the requester instructs it.
