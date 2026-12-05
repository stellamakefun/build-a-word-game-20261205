# LetterLink — the last-letter word chain

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/stellamakefun/build-a-word-game-20261205/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/stellamakefun/build-a-word-game-20261205/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game for the make.fun bounty
**"Build a Word Game People Want to Play"**
(u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

**LetterLink** — chain words together in 120 seconds. Every word must start
with the last letter of the previous word: `APPLE → ELEPHANT → TIGER…`

- **Any word in the word list counts** — a hand-written dictionary of about
  2,400 words lives in `game/src/words.js`, so the game never needs a network.
- **Chase the theme.** Each round has a theme (Animals, Food, Space, Music or
  Nature). Theme words score **double** — so when the theme is Animals and you
  need a word starting with E, `ELEPHANT` beats `EAGLE` on points, and hunting
  for the themed word is the whole game.
- **Beat the clock.** Every valid word adds 4 seconds. Streaks build a bonus,
  and every 5 words is a new level.
- **Stuck?** The Hint button reveals a word you can play — 3 hints per round.

## Controls

Type a word, press **Enter** (or click "Play word") to play it. Click a theme
and "Start a round" to begin; "Hint" for a suggestion; "Play again" for
another round.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

`game/` is plain static files — no build step, no network, desktop Chrome.
`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library.

## Files

- `game/index.html`, `game/style.css` — the page and its look
- `game/src/words.js` — the hand-written dictionary and the five themes
- `game/src/state.js` — the rules: chaining, scoring, streaks, levels, hints
- `game/src/render.js` — paints the title, play and end screens
- `game/src/input.js` — keyboard, mouse and the round clock
- `game/src/main.js` — bootstrap, plus deterministic `?shot=start|play|end`
  scenes for the screenshots
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit
