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
