# Being found: search and AI answers

How Baithak gets found in Google, Bing, ChatGPT and the rest. Read this before adding a page or changing titles.

## Who we're writing for

Based on Google autocomplete for India (December 2026). Autocomplete shows what people type, not how many, so check it against Search Console once there is data.

| Who | What they type | Where they should land |
| --- | --- | --- |
| Friends who saw a game on Reels | imposter game one phone, imposter game with 3 people, blind ranking generator | The game's page |
| People who know the brand, not us | games like taboo, wavelength, codenames, 5 second rule, family feud | The game's page, which says "If you know Taboo…" |
| Someone mid-game who needs words | imposter game words list hindi, tough movies for dumb charades, pictionary words hard | `/words/…` |
| Hosts planning ahead | kitty party games without material, office party games without props, sangeet games | `/games/for/…` |
| Small or stuck groups | games for 3 people at home, games to play in train | `/games/for/small-groups`, `/games/for/train-and-road-trips` |

The best openings are the Indian ones. "Imposter game" alone is held by app stores and older sites. Hindi and Bollywood word lists, dumb charades and kitty parties are mostly thin blog posts.

## Where things live

- `src/lib/gameGuides.ts`: each game's search title, description, other names and questions.
- `src/lib/wordLists.ts`: the `/words` pages, built from the same words the games use.
- `src/lib/occasions.ts`: the `/games/for` pages.
- `src/lib/seo.ts`: metadata and structured data.
- `src/lib/search.test.ts`: checks lengths, duplicates and links. A new game fails the tests until it has a guide.

## Rules

1. One page per need, not per phrase. "Imposter for 3 players" is a question on the Imposter page, not a page. Google treats a page per variation as [scaled content abuse](https://developers.google.com/search/docs/essentials/spam-policies#scaled-content).
2. Answer in the first sentence, then explain.
3. Only claim what the game does today. Numbers come from the data.
4. Other companies' names are for comparison ("Taboo-style"), with the small print from `BrandNote`.
5. There is no separate trick for AI answers. [Google says](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) its AI features use the normal index and ignore `llms.txt`. We keep ours because other tools may read it.
6. `HowTo` markup was retired by Google in Sept 2023 and is omitted. Google retired `FAQPage` rich results for all sites in May 2026; existing `FAQPage` markup stays for non-Google engines, while the visible Q&As are written answer-first for people and AI answers.
7. Every rendered `<title>` (including ` | Baithak`) stays within 60 characters (`metaTitle <= 50`), and every `metaDescription` stays between 120 and 160 characters (enforced in `src/lib/search.test.ts`).

## To do outside the code

- [ ] Deploy, then add the site to [Search Console](https://search.google.com/search-console). For the HTML tag method, set `GOOGLE_SITE_VERIFICATION` and redeploy.
- [ ] Submit `/sitemap.xml`, and request indexing for `/`, Imposter, Dumb Charades and their two word lists.
- [ ] In Search Console, check that the site is included in "Search generative AI features".
- [ ] Add it to [Bing Webmaster Tools](https://www.bing.com/webmasters) (it can import from Search Console, or set `BING_SITE_VERIFICATION`).
- [ ] Get real links: the GitHub repo's website field, Product Hunt, and Reddit threads where someone asks for exactly this. No bought links.
- [ ] Decide on a domain of its own before links build up. Moving later means redirects and a dip.
- [ ] Get advice on using "Pictionary" and "The Weakest Link" as game titles. They are trademarks.

## Each month

In Search Console, sort queries by impressions. Seen a lot but rarely clicked: improve that page's title. Ranking 8 to 20: answer that query better on the page. Shown for something we don't cover: add a question, or a page if it is a new need.
