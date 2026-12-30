# Baithak progress

_Renamed from Vybrid on 2026-10-02. Saved games still use the old `vybrid-*` localStorage keys on purpose, so existing saves keep working._

A one-stop shop for playing games with friends and family in person. Everything a game needs lives on the site. Mobile first.

_Last updated: 2026-09-30. Nothing is committed yet: all of the work below is still uncommitted in the working tree._

## How we work

- **One game at a time.** Finish and polish a game before starting the next.
- **Play-mode structure (required for every game):**
  - A details page shows only **What you need** and **How to play**, with a **Play now** button. The button reads **Resume game** when there's a saved game.
  - The game itself runs on its own `/play` page.
  - During a game, the top bar always has an **End game** button (`src/app/components/EndGameButton.tsx`, with a "Keep playing / End game" confirm) that jumps to the game-over screen with the scores so far.
  - Details pages use `src/app/components/GameDetails.tsx`, play pages use `src/app/components/GamePlayShell.tsx`, and each game is registered in `src/app/games/playable.ts`.
- **Game state** is kept in a zustand store saved to the browser (`skipHydration` + `rehydrate()` after mount). Games survive a refresh and keep the phone screen awake while playing.

## Later: niche games to come back to

Suggested 2026-12-29. The user wants these kept, and picked up later.

- **Fake Artist:** everyone adds one line to the same drawing, but one person doesn't know what it is ([rules](https://rulespal.com/a-fake-artist-goes-to-new-york/rulebook)). Reuses `SketchPad`; good on an iPad.
- **Ito:** everyone gets a secret number from 1 to 100 and hints at it through a theme ("scary animals"); the group puts itself in order ([rules](https://geekdad.com/2025/03/get-your-thoughts-in-order-in-ito/)).
- **Insider:** the group asks yes/no questions to find a word, but one player secretly knows it and is steering ([about](https://shop.asmodee.ca/en/oink-games/onk0001ins)).
- **Herd Mentality:** score by giving the same answer as most of the group ([rules](https://bigpotato.com/blogs/how-to-play/herd-mentality)).
- **How Many of Us?:** a secret yes/no vote on a spicy question, then everyone guesses how many said yes.
- **Medusa:** heads down, look up at someone; lock eyes and you both drink.
- Explained but not picked yet: a **Party Roulette** (Picolo-style mixed prompts using everyone's names).

Use our own names for the branded ones.

## Done

### UI foundation
- **UI pass (2026-10-02):** plain paper background (no dots); hero is "Game night, sorted." with a marker highlight that draws in, and an animated scene (`HeroScene.tsx`): a Pictionary round on a rug, with the drawer sketching a house, the timekeeper on the phone and the guesser calling "Dabba? Mandir? GHAR!", plus a still frame for reduced motion. Desktop type scale and spacing: larger section gaps, section headings at 48px, card titles below that. The two playable in-person games get wide cards so the grid has no orphan. Fixed a long-standing bug where the fonts never loaded (the next/font variables were on <body>, but the theme reads them at :root), so Bricolage Grotesque and DM Sans now actually render.
- **SEO / AEO / GEO (2026-10-02):**
  - **Live domain:** set `NEXT_PUBLIC_SITE_URL` to it (`src/lib/site.ts`; it falls back to Vercel's production URL, then localhost). Canonicals, the sitemap, share cards and llms.txt all use it.
  - **Metadata:** every page has a title template, a description of 160 characters or less, a canonical, Open Graph and Twitter tags, and `lang="en-IN"` (helper: `pageMetadata` in `src/lib/seo.ts`). The `/play` screens are `noindex, follow`.
  - **Structured data:** the home page has WebSite + ItemList of games + FAQPage. Each game page has Game + HowTo (rules as steps, kit as supplies) + BreadcrumbList.
  - **Visible FAQ** on the home page (`src/lib/faq.ts`), with answers built from the game data so they stay true.
  - **Files:** `robots.txt`, `sitemap.xml` (public pages only), `manifest.webmanifest`, the four-square logo as `icon.svg` plus an `apple-icon` (the create-next-app favicon is gone), and `/llms.txt`.
  - **Share cards:** a site card plus one per game, all from `src/lib/og/card.tsx`. They load Bricolage from Google Fonts when rendered and fall back to the default font.
- **Desktop header** is a solid bar, so page content no longer shows through or sits under an invisible click-blocker.
- **Rebrand (2026-10-02, supersedes the earlier UI pass above):**
  - **Fonts:** Baloo 2 for headings, Mukta for body (both by Ek Type, an Indian foundry, with Devanagari support).
  - **Colour:** white page, near-black type (#141414); colour only comes from mascots, LEGO buttons and bricks.
  - **Logo:** a laddoo, a moustached uncle and a samosa sitting together. One SVG source (`src/lib/og/mark.tsx`) feeds the header, footer, `icon`, `apple-icon` and share cards.
  - **Mascots (`Mascot.tsx`):** squishy desi game-night characters. The cast is samosa, laddoo (with a fuse for Pass the Bomb), cutting chai, golgappa, kulfi, jalebi (Two Truths & a Lie), dice, a moustache uncle in round specs, and a didi with a bindi and jhumkas. Every game has its own mascot.
    - **Face style:** dot eyes, blush and small mouths, with moods happy, cheer, wink, shifty, shocked and sweaty.
    - **Motion:** idle squash-and-stretch, blinks, and a "boing" when their card is hovered.
    - **Why:** they replaced the Grok-style blobs, which the user felt looked copied.
    - `Character` maps each game to one.
    - A turban was deliberately avoided (a Sikh religious article; caricature risk).
  - **Primary button:** a LEGO brick with studs (`LegoButton`, `.lego-btn`), used once per view.
  - **Landing page:** hero with the interactive LEGO builder → "How it works" band → three featured games → FAQ → closing call to action → footer. There are no uppercase eyebrows and the bands are distinct.
  - **Navigation:** the 3D keycap nav is back (Home, Games, Tools, Surprise me) in a solid header bar, recoloured to the neutral palette, and the mobile dock is the same four keycaps.
  - **Game cards** are neutral 3D LEGO bricks (`.lego-card`, built from the CTA brick): white body, studs, a chunky edge that presses, and the mascot as the only colour.
  - **Game details pages:** back to the original mobile-first structure (header brick → what you need → how to play → start card; two columns on desktop), re-skinned as neutral LEGO bricks (`.lego-card-static`) with 1×1 LEGO step badges and a tone-coloured LEGO play button.
  - **/tools** and the shared Timer / Word deck are neutral LEGO cards with LEGO action buttons.
  - **Hero (v3):** "Party games for every baithak." in Baloo 2. The fairy lights were tried and removed.
    - The hero phone is a playable mini Baithak (`PhoneDemo.tsx`), built from the real game UI: round chip, End game key, coloured stage brick with studs, inset cards, 3D buttons, brick tiles and "Hold to peek". An in-phone keycap tab bar switches between three games. It uses real game content, and only the open game is rendered.
      - Imposter: deal 4 cards with a flip and vote.
      - Top 9: tap tiles to reveal answers into the pot, on the "Indian moms" and "aunties" boards.
      - Pictionary: a 30s clock, "They got it! +1", and Skip.
    - A "try me!" note in Kalam (a handwritten font, muted grey) points at it. The uncle and didi peek from behind; the samosa and chai sit beside it. All four are bigger on desktop.
    - The quick-facts row under the hero was removed.
    - **If the dev server shows stacked screens or missing styles,** its CSS is stale: stop it, `rm -rf .next/dev`, and restart.
    - The LEGO builder moved to its own "Waiting for everyone to turn up?" section.
    - The pixel font was tried and dropped, because the user didn't like it.
  - **Start new game:** wherever "Resume game" shows (game details header and start card), a "Start new game" button sits next to it. It asks for a second tap, then sends the saved game back to setup, keeping players, teams and settings (`PlayLink.tsx`).
  - **Still to do:** the in-game play screens still use the older brick styling and uppercase labels.
- **Design system v2 (2026-10-14, supersedes the mascot, LEGO-card and keycap-nav notes above for the marketing pages):** the site felt cheap and the brand loose (a new mascot for every game, colour sprinkled everywhere, three different 3D styles). The new rules:
  - **Logo (2026-10-14): the laddoo b** (`src/lib/og/mark.tsx`, one SVG for header, footer, favicon, home-screen icon and share cards): a lowercase b with a violet stem and a rani round part (the laddoo; it was all saffron at first), with boondi specks and the cast's dot-eyed face. It sits beside the word "baithak" (not replacing its b: tried and turned down). It replaced the trio mark, which was busy at small sizes; other directions tried were a cleaner trio, friends round a phone from above, and the trio on a sofa.
  - **Cast of three:** laddoo, uncle and samosa are the only mascots on the marketing pages: in the hero round the phone, and peeking up in the footer. Don't add new characters.
  - **Game identity = colour field + object** (`src/lib/gameArt.ts`, `GameGlyph.tsx`, `GameArt.tsx`): each game has its own colour and one drawn object (bomb, fedora, pencil…) in the mascots' flat style, without faces. A new game needs a line in `GAME_ART` and maybe a glyph, never a new mascot.
  - **Flat surfaces:** cards, FAQ, nav, tools and details are flat with hairline borders (`.surface`, `.pill`, `.text-link`). No studs.
  - **One tactile thing:** `.press` / `PressButton` is the only 3D element, kept for real actions, one per view. It's built like an arcade button: an ink outline around both the face and a darker side, so the depth shows on any background. Marigold by default; on details pages it takes the game's colour.
  - **Colour:** warm off-white page (`--color-paper` #faf8f4). The one dark "game night" band (`.night`) is How it works on the home page. Elsewhere, colour comes only from the game fields.
  - **No glossy gradient blobs** (the user called them the biggest vibecoded tell). The night band's backdrop is `PixelHorizon.tsx`: pixel hills with Bayer dithering and a few blinking pixel stars, kept to the empty sky on md+ so they never sit behind text. Pixel size is `--px` (10px on phones, 14px from md).
  - **Brand palette = the pixel horizon** (`BRAND` in `src/lib/gameArt.ts`, `--color-marigold/saffron/rani/violet/indigo/night` in CSS). Every accent comes from it; the rest is paper and ink. The cast was moved onto it too (laddoo saffron, samosa marigold, uncle violet instead of blue). Each game is given a palette colour by hand in `GAMES`, so grid neighbours and the three featured games never match.
  - **Pixels are an accent, not a system.** Soft and round (mascots, rounded colour panels, pill buttons) is the main language. Pixels appear in two places only: the horizon in the night band, and the square sparks under the one underlined heading word per page (`Marker.tsx`: a rounded marigold underline that draws in, skip-ink around descenders, no hover effect, no sparks with reduced motion). Dithered section edges and stepped pixel corners were tried on 2026-10-14 and removed: they made the mascots and 3D buttons look out of place. Don't bring pixels onto frames, borders or buttons.
  - **Hero (2026-10-14):** a playable phone in front of an indigo panel, with the cast peeking over the panel's top edge from behind it (uncle left; samosa with the laddoo tucked in front, right; the laddoo only on wide screens where there's room). They used to stand on the panel and looked like they were floating. `HeroShowcase.tsx`.
  - **The hero phone is a mini Baithak** (`PhoneDemo.tsx` + `components/phone/`): it opens on the full catalogue (every game in `allGames`, as colour tiles), and each game opens a taste of itself with Back to the list and a "Play … for real" link. Imposter, Top 9, Pictionary, Pass the Bomb and Two Truths play properly (`phone/MiniGames.tsx`); the rest show a real moment from the game, some with a reveal or a 5-second clock (`MOMENTS` in `phone/Moment.tsx`). **Give a new game an entry in `MOMENTS`** (or a mini-game); until then its phone screen just shows its object and name. It uses the new system (game colours, `.press-xs`, game objects instead of extra mascots), so treat it as the reference for moving the real play screens over.
  - **Mobile first:** on phones the details page puts the Play button above the fold (shorter picture; the long details text moves below the buttons).
  - **Space:** sections use py-24 / lg:py-36 and larger headings. Give things room rather than adding more.
  - **Mobile-first audit (2026-10-15):** checked every page and every game screen at 320, 360 and 390px with touch emulation: no sideways scroll anywhere. Fixed what was too small for a thumb: every `.keycap` (toggles, chips, End game, Scores) is at least 44px square, `.btn-sm` and `.text-link` are 44px tall, `<summary>` toggles and underlined text buttons are `min-h-11`, the LEGO colour dots have a 44px tap area, and the bottom-nav labels are 12px. Small text under 12px in game screens was raised to `text-xs` (the hero phone mockup is deliberately tiny). The details-page picture is `22svh` tall on phones so "Play now" stays above the fold. New screens should be built at 360px first and checked the same way.
  - **Logo refresh (2026-10-15):** same laddoo b, now in the outline language: ink outline and hard shadow, a glossy highlight, eye glints and blush (`src/lib/og/mark.tsx`, viewBox 50×56; header, footer, favicon, apple icon and share cards all follow).
  - **Cards and stickers (2026-10-15), after studying react.gg, Concept Capers, Spline, MADE, heyclicky and rene.co:** what makes them feel expensive is a physical, outlined object world, one confident colour block at a time, and small playful details. So: `Cards.tsx` has `PlayingCard` (cream stock, 3px ink outline with a hard shadow like `.press`, game colour + object, player-count badge, dark name plate), `CardSpread` (the three featured games dealt on scroll with a spring, hover picks one up; a snap carousel on phones) and `CardPeek` (a hand rising from the bottom of the closing band). `Stickers.tsx` has `Sticker` and `SpinBadge` (stamp with rim text), used round the hero panel. The closing CTA is now a full marigold band. /games art tiles share the ink outline and hard shadow. Don't add more sticker or card treatments; this is the one place the outline language leads.
  - **In-game screens moved over (2026-10-15):** kept the 3D bricks, buttons and keycaps but re-skinned them in `globals.css` so every game follows the site: `.tone-*` now use the brand palette (marigold, saffron, rani, violet; warm white); `.btn` is built like `.press` (ink outline round the face and its side) and `.keycap` is a pill that fills ink (or its colour) when selected; `.brick` lost the grain and gloss. Eyebrow labels are sentence case (`text-sm font-semibold text-ink-soft`), no uppercase. `Character` now draws the game's object on its colour field instead of a mascot. `GamePlayShell` takes the game `slug`, shows its tile beside the title and sets `--game` / `--game-on`, so each Setup's start button is `tone-game`. /games: a lone last card now stretches across the row (`wide` on `GameCard`).
  - **Mascots trimmed earlier the same day:** "pass the phone" screens that repeat for every player, the second handoff in a turn, and per-turn result screens no longer show a mascot.
- **LEGO builder (`LegoBuilder.tsx`):** a 12×9 front-view plate. Bricks snap and drop under gravity; drag to move, drag off to delete, tap to paint; 7 colours and 1–4 stud bricks; undo, clear and "Surprise build". It saves to localStorage (`baithak-lego`) and works with mouse, touch and keyboard (Enter on a tray brick).
- **Card-hand transitions (`HandTransition.tsx`):** "Show different words / titles" (Pictionary and Dumb Charades) animates the whole hand as one unit: the old set fades out in about 0.15s, then the new cards slide in one after another. The earlier version animated each card separately with `popLayout` and `layout`, so old and new cards overlapped and fought over their positions. Reuse it for any new "pick from a hand" screen.
- **Hover boing:** the "How it works" mascots (laddoo, jalebi, samosa) and the FAQ mascots boing on hover only, using the same `.group:hover .mascot-body` effect as the game cards. The logo squishes the same way. An earlier click/WAAPI "Squishy" version was jittery and was removed.
- **Steady hover zones:** keycaps, 3D buttons, LEGO buttons and linked LEGO cards have an invisible `::after` covering the face plus the 3D edge. Hovering the bottom edge no longer flickers. It's sized so it never overlaps neighbouring keys.
- **FAQ:** every card starts closed. Each question is a neutral LEGO brick with a coloured 1×1 LEGO toggle. Colours cycle through the list, and a few mascots sit beside the heading. Rebuilt from Google India autocomplete research (what people search before landing here) in `src/lib/faq.ts`. Answer counts come from the data. It's a smooth grid-rows accordion (`Faq.tsx`) whose closed answers stay in the HTML for crawlers.
- **Design system** in `src/app/globals.css`:
  - "Lego" bricks (`.brick`, `.brick-press`, `.studs`), 3D buttons (`.btn`) and keycap buttons (`.keycap`).
  - Colors come from tone classes (`.tone-red` and so on).
  - Warm dotted background, Bricolage Grotesque + DM Sans fonts.
- **Navigation dock** (`NavDock.tsx`): at the bottom on mobile, at the top on desktop.
- **Line-art characters** (`Character.tsx`), plus shared icons.
- **Pages:** home, a `/games` catalogue with filters, `/tools` (loose word deck + timer), and shared details/play layouts.
- `tailwind.config.ts` was removed because Tailwind v4 never read it. Tokens now live in `@theme`.

### Blind Ranking: done (`/games/offline/blind-ranking` → `/play`)
- **Play:** the phone picks a topic and shows its things one at a time; each one goes straight into an empty slot (1 = best) and can't move. Lists of 10 (classic) or 5 (quick). "Everyone together" or "Take turns" (players rotate per placement). One-step Undo for wrong taps; "Different topic" before the first placement. No points; game over shows every finished list.
- **Content:** 32 topics of 10 in three packs (Desi, Everyday, Pop culture), `src/lib/blind/topics.ts`.

### Spymaster: done (`/games/offline/spymaster` → `/play`), a Codenames-style game under our own name
- **Play:** two teams, 25 words (9 for the team going first, 8, 7 bystanders, 1 black trap word). On one phone: guessers look away while the spymaster holds "Hold to see the secret colours" (shown only while held). The spymaster says a clue and taps its number (1–4 or Any); the team taps a word, then Reveal. Own word: keep going up to number + 1. Bystander or other team's word: turn passes (a note tells the next team what happened). Trap: instant loss. The team going first alternates on "Next game"; games won are tallied.
- **Content:** about 280 short words (Everyday + Desi), `src/lib/spymaster/words.ts`.

### After the first real game night: done (2026-12-29)
- **Player lists:** `play/PlayersSetup.tsx` (dnd-kit) replaces the copied lists in Weakest Link, Imposter, Mafia, Rank Your Friends, Categories and Pass the Bomb. Drag the dots to reorder, by finger, mouse or keyboard. Stores share `lib/moveById.ts`.
- **Weakest Link:** everyone goes in the list and you tap who the quizmaster is (`hostId`), so rotating hosts never means retyping. On Mix, questions get harder each round and everyone gets the same level on each trip round the circle (`lapLevel`). Around 45 questions had their level corrected.
- **Spectrum without teams:** `settings.mode: "solo"`, 3 to 10 players. The whole room agrees on one needle, and only the clue-giver scores (4/3/2/0). Same screens and `history` as team play, with the player's id in `teamId`. Scoreboard in `play/PlayerScores.tsx`.
- **Pictionary on the screen:** `settings.surface: "screen"` uses react-sketch-canvas (`SketchPad.tsx`, loaded on demand). The drawing survives a refresh and shows on the result screen. The word can only be peeked at while paused, since everyone is watching.
- **Charades words:** about 270 to about 890, plus Jobs, Funny situations, and Things & places. A second pass (same day) dropped 120+ that players said you can't act: abstract film titles, shows known only by name, "Log kya kahenge" and the like. The rule is at the top of `charades/words.ts`. Shared with Dumb Charades and Hot Seat. Saved settings pick up the new categories only if everything was on.

### Never Have I Ever: done (2026-12-29, `/games/offline/never-have-i-ever` → `/play`)
- **Play:** phone in the middle. Three modes: Fingers (5 or 10; the game ends when someone runs out, most left wins), Sips (no limit, counts only) and Cards only (no names). Tap who has done it, then the phone picks one of them to tell the story, sharing stories out. Skip doesn't count; Fix goes back to the taps.
- **Content:** 180 statements in six packs, 40 in After dark (off by default, never in the default exports), and your own. `src/lib/never/statements.ts`.
- **Next in line (picked by the user):** Most Likely To, Paranoia, Higher or Lower, Who Am I?, Would You Rather, Guess the Movie by Emoji, Drawing Telephone. Two or three at a time.

### Most Likely To, Paranoia, Higher or Lower: done (2026-12-29)
- **Most Likely To** (`likelyStore.ts`, `components/likely`): count in and point, secret votes (the save never holds who voted for whom), or cards only. Ends with a yearbook of what each person was picked for. 160 cards + 40 After dark.
- **Paranoia** (`paranoiaStore.ts`, `components/paranoia`): private question → say a name → they call a coin → the question comes out or stays secret. A secret question isn't in the page, the history or the end screen. "Pay to know" can be turned off. 106 questions + 32 After dark.
- **Higher or Lower** (`hiloStore.ts`, `components/hilo`, `lib/hilo/cards.ts`): the pot grows with each right guess and travels with the phone; same number costs double; fewest taken wins. Cards are drawn in `play/PlayingCard.tsx`, not emoji.
- **Shared pieces for prompt games:** `lib/prompts.ts` (packs, After dark, own lines, no repeats), `lib/players.ts`, `play/PromptSetup.tsx`, `play/PromptPieces.tsx`. Never Have I Ever uses them too.
- **Catalogue:** new "Spill and tease" shelf on the home page; "Icebreaker & debate" is now "Party & icebreakers".
- **Checked** in Chrome at 320, 360, 375, 390 (dark), 820 and 1180 px with up to 12 players. Not on a real iPhone or iPad.

### Would You Rather, Guess the Movie by Emoji: done (2026-12-29)
- **Would You Rather** (`ratherStore.ts`, `components/rather`): Quick (smaller side sips; level = everyone), Debate (one speaker a side, 30 seconds each, a point per mind changed) or cards only. Ends with who thinks alike. Cards are stored as "a | b"; your own lines can use "or". 132 cards + 30 After dark.
- **Guess the Movie by Emoji** (`emojiStore.ts`, `components/emoji`, `lib/emoji/movies.ts`): 188 movies in six packs. 3 points, minus one per hint (cast and year, then first letters). A test blocks emoji newer than 2020, which older phones show as empty boxes.

### Who Am I, Drawing Telephone: done (2026-12-29)
- **Who Am I** (`whoamiStore.ts`, `components/whoami`): phone on the forehead, nod down for right, look up to pass. `lib/whoami/tilt.ts` turns the browser's angles into "which way is up", so it works upright, sideways, and with the screen locked to portrait (the words turn themselves). iPhones ask for permission on the first tap; the two buttons always work. On a computer the screen goes **behind** the guesser instead (`lib/whoami/hold.ts`): they face everyone, and a friend uses → and ←. Picked by device, can be changed in setup (`settings.hold`).
- **Drawing Telephone** (`telephoneStore.ts`, `components/telephone`): one device goes round; draw, guess, draw. Even number of players: the starter draws; odd: they only pick, so every chain ends on a guess. Finished drawings are thinned out (`shrinkSketch`), and a full browser store doesn't stop the game.
- `SketchPad` moved to `components/play`, shared with Pictionary.
- [ ] **Try on real devices:** nodding in Who Am I on an iPhone and an Android phone (it needs the live https site), and drawing on an iPad. So far only checked in Chrome with simulated tilt and a mouse.

### King's Cup, Odd Question Out, Psychiatrist: done (2026-12-30)
- **King's Cup** (`kingsCupStore.ts`, `components/kings-cup`, `lib/kingsCup/rules.ts`): virtual 52-card deck with all 13 card rules, Party/sips or No drinks/dares mode, classic 4th-King finish or full-deck mode, optional Cards-only mode, 4-King crown meter, live Question Master and Mate badges, pinned House Rules tray on Jacks (with rule suggestions), and built-in Rhyme starter & Category generators on 9s and 10s. Reuses `PlayingCard`.
- **Odd Question Out** (`oddQuestionStore.ts`, `components/odd-question`, `lib/oddQuestion/pairs.ts`): 120 matched question pairs across 4 packs + 28 After dark (opt-in) + write your own (`main | odd`). Identical pass-the-phone screens so the odd player doesn't know; supports Type-on-phone (locked-in simultaneous reveal under the real question) or Say-it-out-loud mode, voting, twist reveal, and scoreboard.
- **Psychiatrist** (`psychiatristStore.ts`, `components/psychiatrist`, `lib/psychiatrist/quirks.ts`): 100 playable shared quirks across 4 packs (Classic, Sneaky patterns, Body & vibe, Desi drama) + write your own. Psychiatrist steps out, patients get briefed (with Swap), hidden-quirk session screen with Hold-to-peek, optional countdown timer, guess limit (3 / 5 / unlimited), and scoreboard.

### Spectrum: done (`/games/offline/spectrum` → `/play`)
- **Play:** teams take turns. The clue-giver privately sees a hidden target on a half-circle dial between two ends (e.g. Sanskaari ↔ Rebel), can swap the card once, hides the screen and gives one spoken clue. The team drags the needle (pointer, keyboard arrows, or the arrow buttons) and locks it in. Bands score 4 / 3 / 2 (within 3 / 8 / 13 of the target on a 0–100 dial).
- **Left or right call (on by default):** after the lock-in, the next team guesses which side of the needle the target is on, for 1 point. It's skipped on a bullseye.
- **Content:** three packs (Classic, Desi, Hot takes), about 95 scales in `src/lib/spectrum/prompts.ts`. Used scales aren't repeated across games until the packs run out.
- **Pieces:** `Dial.tsx` (SVG, role="slider"), glyph `dial`, rani in `GAME_ART`.

### Forbidden Words: done (`/games/offline/forbidden-words` → `/play`)
- **Play:** like Hot Seat, but each card has five banned words. Someone from the next team watches the screen and taps **Buzz!** if the describer says one. Got it / Buzz / Pass (limited) / Pause; results let you tap a card to cycle got → buzzed → passed.
- **Settings:** time, turns, passes, buzz penalty (−1 or none), categories.
- **Content:** 180 cards in 7 categories (`src/lib/forbidden/cards.ts`); a test checks every card has five distinct banned words.
- **Shared pieces:** both new games use `play/TeamsSetup.tsx` (team list, labels, choice rows) and `play/TeamScores.tsx` (scoreboard, final standings, turn history) instead of copying them. Older team games still have their own copies.

### Pictionary: done (`/games/offline/pictionary` → `/play`)
- **Setup:** 2–4 teams with optional player names so drawers rotate; drawing time; turns per team; difficulty; 9 word categories (about 580 hand-picked words, including "Desi life").
- **Custom theme deck (beta):** pulls related words from Datamuse via `src/app/api/words/theme/route.ts`.
- **Who picks the word** is a setting:
  - "The other team" (default): the opponents choose from 3 options or write their own word, then hand the phone to the drawer.
  - "The drawer": the drawer picks.
- **Played words:** only words actually chosen count as played. Browsing past a word doesn't.
- **Round flow:** a hold-to-peek button for the drawer, a timer with ticks and a buzzer, "They got it" / "Give up", then a result screen.
- **Steals:** the picking team can never steal, so steals only happen with 3+ teams.
- **Scores:** editable scoreboard, game-over screen with a list of every word, rematch.
- **Code:** `src/store/pictionaryStore.ts`, `src/app/components/pictionary/*`, `src/lib/words/*`.

### Imposter: done (`/games/offline/imposter` → `/play`)
- **Modelled on the "Imposter Who?" app:** pass the phone round, everyone sees the secret word except the imposter, one-word clues round the circle, then vote.
- **Setup:** 3–15 players in seating order, 1–3 imposters (capped so the crew always outnumber them), optional clue timer, imposter hint (none / category / hint word), Classic or **Undercover** mode (imposter gets a similar word and doesn't know), and opt-in **troll rounds** (about 1 in 8 rounds, everyone is the imposter).
- **Round flow:** pass → card reveal → clues (random first player, "Forgot your word?" hold-to-peek) → vote → verdict. With several imposters you keep voting until all are caught; one wrong vote and the imposters win. Caught imposters get one guess at the word to steal the round (Classic only).
- **Scores:** crew +1 each for a catch, imposter +2 for getting away, +1 for a steal. Editable scores, game-over standings and a round list.
- **Word bank:** 707 words in 21 packs (`src/lib/imposter/words.ts`), each with a one-word hint. The original bank, plus these from a later desi rewrite (the rest of that rewrite was dropped as too obscure): the **Street food**, **TV & OTT**, **Snacks & brands**, **Shaadi season** and **Tyohaar** packs (the last four replace the original packs on the same theme and keep their ids, so saved category picks still work); Circuit, Poo, Chatur and Manjulika (Filmy stars pack, now "Filmy stars & characters"); Rasode Mein Kaun Tha (TV & OTT); Daag Achhe Hain (Snacks & brands); gully cricket rules (Cricket). Words aren't repeated across packs. Long words get smaller type on the card.
- **Verified:** Playwright run at phone size covered the card deal, hints, reload mid-game, crew win, imposter win, ending a game early, 2 imposters in Undercover, troll round and the clue timer. No console errors. `tsc`, `eslint` and `next build` pass.
- **Code:** `src/store/imposterStore.ts`, `src/app/components/imposter/*`, `src/lib/imposter/words.ts`.

### Charades: done (`/games/offline/charades` → `/play`)
- **Rapid-fire on one phone:** one person acts each turn (rotating through the team's players, if names are given) while their team guesses. The phone deals words, runs the clock and keeps score.
- **Setup:** 2–4 teams, a clock of 30–120s, 1–8 turns per team, difficulty (easy, medium, hard or mix), passes per turn (none, 3, 5 or unlimited), 10 categories plus your own words (one per line, for inside jokes).
- **Turn:** the handoff names the actor, then "Start the clock" shows the first word with its category. **Got it!** scores and deals the next word; **Pass** skips (limited); Pause hides the word; "Finish this turn early" also works.
- **Results:** every word of the turn is listed, and tapping one flips it between scored and missed before "Next turn". A word still on screen when time ran out counts as a timeout and can be flipped too.
- **Clock and saves:** the clock survives a refresh (it's stored as an end time), and running out ends the turn by itself. End game early, Start new game and Resume work like the other games.
- **Word bank:** about 270 mainstream prompts in `src/lib/charades/words.ts`: Bollywood, Hollywood, South Indian hits, filmy characters and dialogues (Circuit, Poo, Chatur, Manjulika…), songs, TV and web series, famous faces, everyday actions, desi moments, animals and cricket. Words don't repeat until a category runs out.
- **Verified:** a Playwright run on a phone-size screen played a whole two-team game: custom words, a refresh while paused, the pass limit, fixing a result, the clock expiring on its own, no repeated words, Start new game, End game mid-turn, and no sideways scroll at 320 to 768px.
- **Code:** `src/store/charadesStore.ts`, `src/app/components/charades/*`, `src/lib/charades/words.ts`.

### Dumb Charades: done (`/games/offline/dumb-charades` → `/play`)
- **The classic household rules, kept separate from Charades:** one team picks a movie and tells it to a player on the *other* team, who acts it out while their own team guesses. There's no clock to beat. If they're stuck long enough, they give up and the roles swap.
- **Phone flow (like Pictionary's opponent picking):** the picking team takes the phone → chooses from 3 titles (or writes their own, or shuffles for new ones) → hands it to the actor, who sees the title privately → "Start acting" starts a **stopwatch that counts up** → "They got it!" or "Give up" → results with the time taken. The picking team can change the movie before the actor sees it.
- **Setup:** 2–4 teams (with 3+, each team picks for the next one round the circle), 1–8 turns per team, a **give-up nudge** after 2, 3 or 5 minutes or never (a banner and a chime, never a cutoff), difficulty, categories (movies by default; "Everything" adds songs, TV, famous faces and so on), your own titles, and an optional **point for stumping** (the picking team scores when the actor's team gives up).
- **Signals cheat sheet** on the actor's screen, and in the rules: movie (crank a camera), song, TV show, number of words, which word, syllables, sounds like, tiny word, longer or shorter, right track.
- **Scoring and recap:** a point per guessed movie, plus an "Oops" correction on the result. Game over shows a fastest-guess stat and every movie with its time.
- **Mascot:** a new mango, so every game still has its own.
- **Charades is unchanged** (rapid-fire against a clock); only its one-line tagline now says "Rapid-fire" so the two are easy to tell apart.
- **Search:** a "How do you play dumb charades?" FAQ with a link, and "dumb charades" keywords (it was a very common Google India autocomplete).
- **Verified:** a Playwright run on a phone-size screen played a whole two-team game: title picking, shuffling, changing the movie, a written-in title, signals sheet, stopwatch counting up, pause, refresh mid-turn, the nudge appearing after 2 minutes (with the clock still right after a reload), guessed and gave-up results with the stump point, the "Oops" flip, game over, Start new game, End game, and no sideways scroll at 320 to 768px.
- **Code:** `src/store/dumbCharadesStore.ts`, `src/app/components/dumb-charades/*`; it shares the word bank in `src/lib/charades/words.ts` with Charades.

### Top 9 (Family Feud style): nearly done (`/games/top-9` → `/play`)
- **Two ways to play:**
  - **Host mode:** the host sees the answers and taps tiles to reveal them. A **room view** hides the answers when the phone is shown around.
  - **Host-free mode:** teams type their guesses, and a forgiving matcher checks them against answers and alternatives, allowing typos and plurals (`src/lib/top9/match.ts`).
- **Typed-guess matcher, rebuilt (2026-10-14)** (`src/lib/top9/match.ts`, synonyms in `src/lib/top9/synonyms.ts`): judges guesses like a fair host.
  - **How it works:** guesses and answers become word stems (flying → fly, mice → mouse, smoking → smoke, twelve → 12). Filler words are dropped ("bed" → "Under the bed"). Then there are two passes: words as typed, and with synonyms folded together (cop → Police officer, fridge → Refrigerator, too expensive → High cost). The best-scoring answer wins, and an exact word-for-word match always wins.
  - **Typos are judged on the typed words only:** the first letter must match and numbers must be exact. Short words forgive a swapped letter, a doubled letter or a missing vowel (mlik, hawii), but never a changed letter (read isn't road, potatoes isn't tomatoes). Only long words forgive a changed letter (motercycle).
  - **Measured on all 8,463 boards:** answers typed exactly land on themselves 99.99% of the time (was 99.79%). Swapped-letter typos land on the right answer 99.6% of the time (was 44%). Plurals land right 98.0% of the time, with wrong-answer landings down from 0.21% to 0.08%. On 89 hand-written close guesses it scores 89/89 (the old matcher got 30 of the original 76).
  - **Adding synonyms:** only add words a host would accept without blinking, and never two words that are often separate answers on one board (laptop/computer, ship/boat). After editing, check that no phrase stems onto two groups ("too much money" once hijacked "money").
 → the team in control guesses with 3 strikes → the other team steals → the round ends and the pot is banked. Optional double points in the final round. Undo for reveals, strikes and steals. Editable scores.
- **Question bank: 8,532 boards across 16 categories.**
  - **8,463 real survey boards** from **ProtoQA** (CC BY 4.0, https://github.com/iesl/protoqa-data). `scripts/build-top9-data.mjs` downloads and cleans the data into `src/data/top9/survey.json` plus `survey-meta.json`:
    - fixes capitalisation and garbled characters,
    - removes duplicates,
    - drops boards with fewer than 4 answers and keeps the top 9 answers,
    - sorts questions into categories,
    - flags sexual content as "After dark (18+)", which is opt-in.
  - **69 Vybrid originals** (`src/lib/top9/originals.ts`), including 38 "Desi life" boards written by us.
  - **Boards vary in size** (4–9 answers), because most survey questions have 4–7 answers.
- **Serving questions:**
  - The survey file stays on the server; the API only deals questions for the chosen categories. `POST /api/games/top-9` takes `{ categories, exclude, perCategory }`; `GET` returns the categories with board counts.
  - Played boards are avoided on that phone. A category that runs out refills from played boards.
  - With no connection, the game falls back to the built-in originals and tells the host.
- **Categories:** chosen in setup (Clear / All categories, per-category toggles with counts, 18+ as a separate switch). The **host can switch category or skip a question before any round**, and the choice carries into later rounds.
- **Code:** `src/store/top9Store.ts` (v2, with an upgrade path from v1 saves), `src/app/components/top9/*`, `src/lib/top9/*`.

#### Verified (last run, all passing, no console errors)
- Deck API: bad input rejected; adult questions never appear in family decks; played boards excluded; exhausted categories refill.
- Browser test on phone size:
  - Old v1 saves upgrade cleanly.
  - Clear disables Start; picking categories works.
  - Host category switch and skip work, and the chosen category carries into the next round.
  - A 6-answer board can be cleared.
  - The offline fallback works.
  - Typed guesses match.
- The survey data is confirmed absent from browser bundles.
- `eslint`, `tsc` and `next build` all pass.

## Next steps (Top 9, before calling it done)
- [x] Reviewed the new setup and round-intro screens on mobile. Fixed the inflated board count (shared boards were counted twice) and the duplicate "Round X of Y" label.
- [ ] Spot-check more survey boards in play for odd wording or dated US-only questions. Consider a "US pop culture" flag or hiding the most dated ones.
- [x] Tested typed guesses against "/" answers: "oven" matches "Stove / oven", and "club" matches "Bar / club".
- [ ] Consider giving the Desi originals extra categories (e.g. a wedding question also in Love & dating), and writing more Desi boards.
- [ ] Decide on the **licensing risk** of the ProtoQA data (see Notes) before any public or commercial launch.
- [ ] Commit the work.

## Later
- [x] **Pass the Bomb:** full play mode (lives, hidden random fuse, prompt packs, details page + /play).
- [x] **In-person games:** all have play modes except Two Truths & a Lie, which needs no phone (rules page only).
- [ ] **Tidy-up:** `src/store/gameStore.ts`, `src/lib/mongoose.ts` and `src/models/Top9Question.ts` are unused leftovers from the first setup. The Top 9 API no longer uses MongoDB.

## Search and AI answers (Dec 2026)
- [x] Every game page has its own search title, questions and "if you know…" line; 12 word lists (`/words`); 6 occasion guides (`/games/for`); fuller structured data, sitemap and `llms.txt`.
- [ ] The steps outside the code (Search Console, Bing, links, domain, trademarks) are listed in `docs/search.md`.

## Notes
- **ProtoQA licence:** the dataset is published under CC BY 4.0, and the setup screen and rules page credit it. However, its survey questions were transcribed by fans from *Family Feud*, so the show's owners may hold rights that the dataset authors couldn't license. This is fine for personal use; get advice before a commercial launch. The pack is separate (`src/data/top9/`), so it can be removed or replaced without touching the game.
- **Rebuilding the survey data:** `node scripts/build-top9-data.mjs [local protoqa-data dir]`. With no path it downloads from GitHub. It uses macOS `/usr/share/dict/web2` for name capitalisation if available, and works without it.
- **Testing** used Playwright with the system Chrome (throwaway scripts, not in the repo). Next time, consider adding proper e2e tests.
