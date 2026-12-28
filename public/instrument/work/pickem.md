# Pick'em: case study by Eduardo de Souza

> An acquisition tool for sportsbooks. People new to betting get an easy way in: one player, one number, More or Less.

## Key facts

- Goal: Bring in new sportsbook players
- Ran: With F12 in Brazil, 2025 to 2026
- My role: Design lead, first screen to launch
- Built as: White label, any operator's brand
- Result: Deposits up 12% in the first month
- Title: Product Design Manager
- Company: WA Technology
- Team: 3 designers, 1 product manager, 6 engineers
- Page: https://www.eduardodesouza.me/work/pickem?from=ai

## The problem

Most sportsbooks are designed for people who already bet. They open on a wall of teams, markets and decimal odds. Someone who follows a player rather than a team has nowhere easy to start.

Operators felt this too. Their feedback was that a simpler game is an easier first step than a full sportsbook.

Consumer apps such as PrizePicks and Underdog Fantasy had already shown that a yes-or-no style of question works. We set out to design a version that any operator could run under its own brand.

## Starting from a blank page

This was my first product built from nothing. There was no earlier version to improve and no design to inherit.

We studied the leading apps closely. DraftKings Pick6 informed our navigation and the order of information on the player card. PrizePicks showed how quick a bet slip can be. I didn't want a copy of either. Theirs serve one brand, and ours had to serve many.

## How it works

1. **Pick a player.** Each card shows an athlete, a match and a number, such as 3.5 assists. You say More or Less.
2. **Build a lineup.** Every pick raises the top payout: three picks pay up to 12x, four up to 20x and five up to 40x. A bar at the bottom keeps count.
3. **Choose your risk.** Power Play needs every pick to be right. Flex Play forgives a miss and pays less.

## What I chose, and what I turned down

**One question, not a list of markets.** More or Less is the whole game. There are no market menus or odds formats to learn first.

**The athlete leads the card.** Star players work like brands. People recognise them at a glance, so the player comes first and the number second.

**Drawn kits where photos weren't licensed.** Player photos come with image rights. My team drew vector kits in-house, under my direction, so a card still looks finished without a photo.

**A way to lose one pick and still win.** One wrong answer ending the whole entry is harsh for a beginner. Flex Play gives them a softer option.

**Layers that work in any brand.** The screen has panels on top of panels. We gave the background the darkest colour and made each layer above it one step lighter. We called it Pizza Logic, because you stack it like toppings. It keeps the depth clear in any operator's colours.

**Built with the design system, not after it.** Pick'em and the iGaming Design System were designed side by side. Every card and slip component fed into the system. Styling Pick'em for a new brand also showed us we had too many colour tokens, which started the cut from 84 to 44.

## Testing with beginners

We tested Pick'em with people who had never placed a bet, first inside our own company and then at F12. It asks less of a beginner than a sportsbook does: a face, a number and two buttons, with no odds to read.

## What went wrong

I went straight to polished screens. We skipped rough versions, so we redid the same player card sprint after sprint.

## What changed

Pick'em launched with F12 in Brazil under the name Chute Certo:

- F12's total deposits rose 12% in the first month.
- Traffic to F12 rose 6%.
- 4% of Pick'em players went on to bet on the sportsbook in the same session.

For me the deposits matter most. The goal was to bring new players to the sportsbook, and that is the number closest to it.

It ran until Brazil banned online betting in 2026.

## What came next

Two free games reuse the same parts. In **Player Reveals**, the athlete card itself becomes the game. In **Predict 6**, players guess six scores before the round starts. Because the cards, surfaces and entry screens already existed, neither game had to start from a blank page.

## What I'd do differently

- **Settle the card in rough form first.** It's the centre of the product, and it deserved the cheapest experiments.
- **Plan the follow-up measurements before launch.** I wanted to track player satisfaction and retention, but there wasn't time. Deposits tell you people came. They don't tell you if people enjoyed it.

## Questions you might ask

**How do you know the 12% came from Pick'em?** I can't credit all of it to Pick'em. The 12% is F12's total deposits. Banners on F12's home page led players to the game, and analytics and Hotjar funnels showed us the path they took from there.

**How did you know beginners understood it?** We tested it with people who had never placed a bet, in our company and at F12.

**What is the trade-off in a More or Less question?** Experienced bettors get fewer options than in a sportsbook. In return, someone new can start without learning how odds work.

**How does it adapt to each operator?** The colours come from the design system, so the same screens take on any brand. F12 ran it in green as Chute Certo.

**Did you measure satisfaction or retention?** No. There wasn't time, and I'd plan for it before launch next time.

## Screens

- **Pick a player, then More or Less.** A tour of Pick'em on a 3D phone: choosing players, More or Less, Power Play or Flex Play, and past entries.
  - Clip: https://www.eduardodesouza.me/instrument/media/pickem/promo.mp4
- **On desktop, the lineup docks to the right.** Pick'em on desktop: the board of player cards with the lineup docked on the right, switching to Power Play and setting the stake.
  - Clip: https://www.eduardodesouza.me/instrument/media/pickem/desktop.mp4
- **Every pick raises the top payout.** Picking basketball players from the board. Each More or Less adds a pick, and the bar at the bottom goes from 12x to 20x to 40x.
  - Clip: https://www.eduardodesouza.me/instrument/media/pickem/player-select.mp4
- **Flex Play forgives a miss.** The lineup screen, switching between Power Play, where all three picks must be correct, and Flex Play, where two of three is enough.
  - Clip: https://www.eduardodesouza.me/instrument/media/pickem/bet-option.mp4
- **Pick'em in its default theme.**
  - Image: https://www.eduardodesouza.me/instrument/media/pickem/theme-default.webp
- **The same screen in F12's brand.**
  - Image: https://www.eduardodesouza.me/instrument/media/pickem/theme-f12.webp
- **On the WA Technology booth at ICE.** The WA Technology booth at the ICE convention, seen from an escalator, with Pick'em on the screens.
  - Image: https://www.eduardodesouza.me/instrument/media/pickem/ice.webp
- **Same system, free game: Player Reveals.** Player Reveals athlete cards scrolling past, each with a kit, a name, a club and a country.
  - Clip: https://www.eduardodesouza.me/instrument/media/free-to-play/reveal.webm
- **Same system, free game: Predict 6.** Predict 6 on a phone: a countdown, then a score picker for each match.
  - Image: https://www.eduardodesouza.me/instrument/media/free-to-play/predict6-entry.webp

## Author

Eduardo de Souza, Senior Product Designer, now at Poligon. Ireland / Remote Europe.

Across all his work at WA Technology, not this project alone: launched with 20+ operator brands, 7M+ players reached.

- All work and contact: https://www.eduardodesouza.me/?from=ai
- X: https://x.com/tiodu
- GitHub: https://github.com/tiodu
- LinkedIn: https://www.linkedin.com/in/eduardo-freire-de-souza-74643231/
