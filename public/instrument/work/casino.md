# Casino redesign: case study by Eduardo de Souza

> A casino lobby made of widgets. Operators can rearrange it in a back office our team built, without waiting for a developer.

## Key facts

- Goal: Let operators run their own lobby
- Status: Working React demo
- My role: Led two designers, designed core widgets, reviewed the back office
- Built as: One template, any operator's brand
- Result: Finding a game is nearly 60% faster
- Title: Product Design Manager
- Company: WA Technology
- Team: 2 designers, 1 product owner, 1 developer
- Page: https://www.eduardodesouza.me/work/casino?from=ai

## Screens

- **Every widget opens with the same header.** Two lobby widgets, one above the other: a video spotlight with three games beside it, then a numbered top 10 row. Both open with the same header, a title and two arrows.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/spotlight.webp
- **Game rows come in five shapes.** The five shapes a game row can take, each filled with game art: single square, double square, single wide, double wide and vertical.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/rows.webp
- **Jackpots get a widget of their own.** The jackpots widget: diamond, gold, silver and bronze cards, each with its prize and three games.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/jackpots.webp
- **A themed widget breaks up the rows.** A themed widget, with a large 3 Witches banner and smaller game tiles over a painted night forest, above a plain row of new games.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/themed.webp
- **The lobby in its default theme.** The lobby on a phone in the default teal theme: a jackpot widget with four prize tiers, then a top 10 row.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/theme-teal.webp
- **The same lobby in another brand.** The same lobby in a yellow and purple theme.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/theme-yellow.webp
- **Casino search: "olym" returns slots, not Olympique Marseille.** Casino search on a phone. Typing "olym" finds two games, Gates of Olympus 1000 and 1000 Olympus Rivals. One search for the whole site would mix them with Olympique Marseille, a football club.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/search-casino.webp
- **Sports search finds matches and leagues.** Sportsbook search on a phone. Typing "Galatasaray" shows their next two matches with odds, then three competitions.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/search-sports.webp
- **Filters explain volatility in plain words.** The game filter on a phone, open over the lobby, with tabs for provider, volatility and RTP. Volatility is explained in plain words: low means frequent wins and smaller payouts.
  - Image: https://www.eduardodesouza.me/instrument/media/casino/filter.webp

## Compared with the legacy casino

- **Nearly 60% faster to find a game**
- Tested by our design and product team.
- **Search helps before you type.** One tap shows recently played and featured games. Results then appear with each letter.
- **Less waiting.** The whole casino loads much faster than before, so players reach a game sooner.
- **Easier to scan.** Each game's name and provider sit outside the artwork, which our tests found easier to scan.
- **Themed rows of games.** Moving sideways with an arrow was a flaw in the legacy casino. Themed rows of thumbnails fixed it.

## Be the operator

Our back office lets operators change the lobby without a developer. Here is a small version to try. On the page, a visitor can reorder 5 lobby widgets (Top 10 games, New this week, Something wicked, Jackpots, Video spotlight) or switch them off, and the lobby follows.

## What shaped it

- **Breaking up the wall of thumbnails.** Most casino lobbies are an endless grid of games. Video spotlights, jackpot cards and top 10 rows let operators surface key games without burying them.
- **Separate searches for casino and sports.** People look for a game and a match in different ways, so we split the search. It also helps results load faster.
- **Desk research set the direction.** Direct player testing wasn't possible in this market, so we audited leading casino lobbies to benchmark navigation, search and filtering.
- **One component at a time.** We worked in sprints, mostly in Figma, and a developer built every component in React with Claude Code.

## Author

Eduardo de Souza, Senior Product Designer, now at Poligon. Ireland / Remote Europe.

Across all his work at WA Technology, not this project alone: launched with 20+ operator brands, 7M+ players reached.

- All work and contact: https://www.eduardodesouza.me/?from=ai
- X: https://x.com/tiodu
- GitHub: https://github.com/tiodu
- LinkedIn: https://www.linkedin.com/in/eduardo-freire-de-souza-74643231/
