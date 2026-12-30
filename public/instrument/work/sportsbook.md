# Sportsbook redesign: case study by Eduardo de Souza

> A white-label sportsbook template built around live betting: find a match, read the odds, place the bet, track it.

## Key facts

- Goal: Make live betting clear on a phone
- My role: Design lead, in Figma and Claude Code
- Built as: White label, any operator's brand
- Result: Time to bet down from 12s to 7s
- Title: Product Design Manager
- Company: WA Technology
- When: Work started in early 2026
- Demo: https://igaming-design-system.vercel.app/sportsbook
- Page: https://www.eduardodesouza.me/work/sportsbook?from=ai

## The problem

Live betting punishes a slow or cluttered screen. Scores change, prices move and markets close while the player is still deciding.

The old template made that harder. For a common bet such as over 2.5 goals, players had to open the match page first. That meant more scrolling, down and sideways, and slow pages on the way.

The chance to fix it came when the old platform's front end was separated from its back end and moved to React. The screens had to be rebuilt anyway, so we could redesign them.

## Research without players

We couldn't test directly with players in this market. I worked from published market research, what our own traders knew and a review of other betting sites. They all put live betting first. It matters worldwide too: [H2 Gambling Capital](https://h2gc.com/news/general/ibia-and-h2-publish-new-study-which-highlights-the-benefits-of-liberal-sports-betting-regulation-for-sports-integrity-consumer-protection-and-tax-revenues-) forecast that 47% of online sports bets in 2024 would be placed during play.

I picked the sites to study for the quality of their design, not for their revenue. The strongest reference looked more like a finance app than a bookmaker: calm, simple and honest. That also suited a white-label product, because a simple design is easier to rebrand.

## Who did what

- **Me:** I designed the whole sportsbook. I was the main individual contributor (IC) and managed the two designers.
- **Product owner:** Planned each sprint with me and worked alongside me in Figma and Claude Code.
- **Developer:** Built the template in React with Claude Code, reading the designs from Figma's dev mode.

The betslip was one of the first things I designed with Claude instead of starting in Figma. It worked, so I kept going and built up a set of components from it. From then on we designed in code and in Figma at the same time: code to test how a flow felt, Figma to explore and refine.

## What I chose, and what I turned down

**A betslip that floats, not one that covers the match.** On a phone it rests as a slim bar above the navigation, so the matches stay in view. On desktop it stays fixed on the right. Players can build a multiple while they follow the game.

**One structure for every pick.** This was the hardest part. One multiple can mix a live tennis game, a football result from tomorrow and a basketball player's points. If each sport had its own layout, the slip would fall apart. I wrote down the rules for each type of pick with Claude, covering teams, time and score. Every new design then followed that document, so picks read the same way across sports.

**A suspended pick stays in the slip.** When a market closes, it would be easy to remove the pick and leave the player wondering where it went. We keep it, struck through and clearly marked. If the market reopens, the pick comes back. If not, one tap removes it.

**The player decides when the odds move.** Arrows show which way a price went, and the button changes to "Accept odds and place bet". I didn't want a price change to slip past someone, or to show up only as an error.

**A match card that adapts to the sport.** Football shows home, draw and away. Tennis shows the current game and the next one. It's the same card, so the page stays familiar.

**My Bets sorted by what you can do.** Open, Cash Out, Live and Settled each have a tab. Someone who wants to cash out can go straight to the bets that allow it.

## What went wrong

We went straight to polished screens. With no rough versions to agree on first, we redid the same parts sprint after sprint.

Components also drifted. While I was deep in the sportsbook and casino, other parts of the site were being designed in parallel, and the same button or field came out differently from one flow to the next. I fixed it with a shared set of patterns. The Design System story covers that in full.

## What changed

Compared with the legacy template:

- The average time to bet on over 2.5 goals went from 12 seconds to 7, timed by our team over several runs.
- There is less scrolling, both down and sideways, and pages load faster.
- Live bets and multiples take less work.
- It's clearer when a price has moved, and what to tap next.

## What I'd do differently

- **Start rough.** Agree on the layout with rough versions, then polish.
- **Write the rules first.** The document for bet types kept the betslip consistent. I'd write one for every complex part before drawing it.
- **Measure betslip abandonment.** Speed is half the story. I'd also want to know how many people start a bet slip and never place the bet.

## Questions you might ask

**How was the drop from 12 seconds to 7 measured?** Our team timed the same bet, over 2.5 goals, on the legacy template and the new one. We repeated it several times.

**How did you make decisions without testing with players?** Published market research, our traders' knowledge and a review of other betting sites. All three pointed to live betting first.

**What is the trade-off in keeping a suspended pick?** The slip holds a pick that can't be bet on for now, which takes up space. In return, the player always knows what happened to it.

**Did fewer people abandon the betslip?** We didn't measure that. It's the first number I'd want next.

## Screens

- **The betslip floats, the game stays in view.** Live football on a phone, with Arsenal at 2.05 selected. The betslip floats above the navigation as one slim bar, so the matches stay in view.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/live-betslip.webp
- **If the odds move, the player decides.** A pick in the betslip marked Odds changed, with an up arrow beside the new price. The button reads Accept odds and place bet.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/odds-changed.webp
- **On desktop, it stays fixed on the right.** Live football on desktop, with the betslip fixed on the right. Chelsea at 3.10 is selected in the list and sits first in the betslip.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/in-play-desktop.webp
- **The same page in an operator's brand.** The same desktop screen in an operator's yellow and purple theme.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/in-play-desktop-brand.webp
- **Every sport follows the same three lines.** The betslip with four picks in one multiple bet, from football, tennis and basketball. Each pick shows the selection, its odds, the market and the match.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/betslip-multiple.webp
- **Arrows show which way the odds moved.** Live tennis matches with odds for the current game, the next game and the server. One price is green with an up arrow, one is red with a down arrow, and one is selected.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/in-play-tennis.webp
- **The default theme.** The sportsbook home page in the default green theme: search, a banner, sports, featured matches and live matches.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/home-default.webp
- **The same screen in an operator's brand.** The same home page in an operator's yellow and purple theme.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/home-brand.webp
- **Track a bet, or cash out in one tap.** A live match page with a My Bets tab. The first open bet shows the pick, the score, the stake, the possible return and a cash-out button.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/my-bets.webp
- **A suspended pick never disappears.** A suspended pick, struck through but still in the betslip. The bet button is disabled and reads Remove suspended selections.
  - Image: https://www.eduardodesouza.me/instrument/media/sportsbook/suspended.webp

## Author

Eduardo de Souza, Senior Product Designer, now at Poligon. Ireland / Remote Europe.

Across all his work at WA Technology, not this project alone: launched with 20+ operator brands, 7M+ players reached.

- All work and contact: https://www.eduardodesouza.me/?from=ai
- X: https://x.com/tiodu
- GitHub: https://github.com/tiodu
- LinkedIn: https://www.linkedin.com/in/eduardo-freire-de-souza-74643231/
