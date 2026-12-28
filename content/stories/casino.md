## The problem

The old casino failed two groups of people.

**Operators** run the casino under their own brand. Every change to the lobby needed a developer. If they wanted to move a row or feature a new game, they had to ask for it and wait.

**Players** got rows and rows of games. Search was basic, and the only way to move along a row was an arrow. Pages were slow to load, so finding a game took longer than it should.

The chance to fix it came when the old platform's front end was separated from its back end and moved to React. The screens had to be rebuilt anyway, so we could redesign them.

## Research without players

We couldn't test directly with players in this market. I worked from published market research and from a review of other betting sites. The research pointed to trust and low friction: the interface had to feel honest and respond quickly.

I picked the sites to study for the quality of their design, not for their revenue. Two shaped the casino most. One showed how many kinds of widget a lobby can hold, including video. The other was calm and simple, closer to a finance app than a casino, and a simple design is easier to rebrand. I wanted the range of the first and the restraint of the second.

## Who did what

- **Me:** I was the main individual contributor (IC) and managed the two designers.
- **Product owner:** Planned each sprint with me, worked alongside me in Figma and Claude Code, and built the back office. I reviewed it.
- **Developer:** Built the components in React with Claude Code, reading the designs from Figma's dev mode.
- **The two designers:** Moved on to the screens around the casino, such as promotions, account, cashier and password changes.

We worked one component at a time. Each widget had a design in Figma and a spec for its states and for what an operator could change. The casino was mostly Figma work. We used Claude Code to prototype flows and see if we liked them, and Figma's agents to tidy files and explore alternatives.

## What I chose, and what I turned down

**Widgets, not an endless grid.** Most casino lobbies are a wall of thumbnails. We broke it up with video spotlights, jackpot cards, top 10 rows and themed collections. A plain game row can also take five shapes. Operators can push a key game without burying the others.

**A quiet frame around loud art.** Game art already shouts, so everything around it stays plain. Every widget opens with the same header, a title and two arrows, so the page holds together in whatever order an operator picks. I turned down the usual casino look of banners on top of banners, because it makes a site feel unsafe.

**Two searches, not one.** One search box for the whole site sounds simpler. But type "olym" and you would get Gates of Olympus, a slot, next to Olympique Marseille, a football club. Someone looking for a game and someone looking for a match think in different ways. Casino search returns games, and sports search returns matches and leagues. Splitting them also helps results load faster.

**Search that helps before you type.** One tap shows recently played and featured games. Results then appear with each letter.

**Names outside the artwork.** Each game's name and provider sit outside the picture, not on top of it. Our internal tests found this easier to scan.

**Filters in plain words.** Players can filter by provider, volatility and RTP (return to player). Volatility gets an explanation: low means frequent wins and smaller payouts.

**One template, not one design per brand.** The same components take on each operator's theme. Nobody redraws the lobby for a new brand.

## What went wrong

We had a design system, but we were only using its colours. While I was deep in the casino and sportsbook, the rest of the site was being designed in parallel, and the components drifted. The same button or field was built differently from one flow to the next.

That was my mistake as the manager. I gave the team a lot of freedom and didn't check that the system was being used.

The fix was a set of global patterns: fields, buttons and other shared parts, all in the same Figma file as the screens. Figma's agents then swapped them into every screen we had already designed. It took a couple of sprints. After that, the main button in the casino was the same one you saw in the sportsbook, the account pages and the password flow.

It also made me ask if the code had the same problem. I don't think the front-end teams were working from shared components either, so I proposed Storybook to the front-end architect as one source of truth for designers and developers. It didn't go ahead.

## What changed

Compared with the legacy casino:

- Finding a game is 20 to 30% faster, timed by our team.
- The casino loads much faster, so players reach a game sooner.
- Games are easier to scan, according to our internal tests.
- Operators can reorder the lobby themselves in the back office.

## What I'd do differently

- **Check the components from the first sprint.** Sharing colours felt like sharing a system. It wasn't.
- **Start rough.** We went straight to polished screens, so we redid the same work sprint after sprint. Rough versions would have settled the layout sooner.
- **Bring developers into the system earlier.** I asked how they were building components only after I had fixed our own.

## Questions you might ask

**How was the 20 to 30% measured?** Our team timed it, comparing the new casino with the legacy one.

**How did you make decisions without testing with players?** Published market research and a review of other betting sites set the direction. Our own internal tests then checked details, such as moving the game's name outside the artwork.

**What is the trade-off in splitting the search?** People have to be in the right section before they search. In return, results match what they came for and load faster.

**What stops an operator from breaking the layout?** Every widget has the same header and a spec for what an operator can change, so the page holds together in any order.
