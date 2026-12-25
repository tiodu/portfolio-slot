Most iGaming dashboards open with GGR, deposits and active players. Those numbers matter, but they arrive late and they don't point anywhere. When GGR dips, nobody on the design team knows which screen to open.

So I keep a second list, and I keep it short on purpose. Seven numbers a player feels before they ever show up in revenue, each one something a design decision can move. Each has a small replay of what it measures. Because none of them is free, each also has a note on what it costs.

*The flows and figures in the replays are illustrative.*

Where I quote real numbers in the text, they come from case studies I wrote with [Will Booth](https://www.willbooth.dev), and I say when they're early. The numbers inside the replays are not measurements.

## Getting in

### Time to first bet

The clock starts when someone opens sign-up and stops when their first bet is accepted. It's the whole onboarding funnel as one number, and it's often the ID check and the first deposit that eat most of it.

[figure: first-bet] Illustrative timings.

**How to measure it:** the median time between the sign-up start event and the first bet-accepted event, per new player. Split it by stage so you can see which one is growing.

**What moves it:** asking for less up front, running ID checks in the background while the player browses, saving the payment method, and landing the player on a market they came for rather than the home page.

When we reworked registration, the biggest change was order: contact details first, ID and date of birth after, with every step saved as the player pressed Continue. Registration completion rose 12%, and for the first time we could see which of five points people dropped off at.

**What it costs:** every check you move out of the way to save seconds (ID, limits, terms) is one you still have to put back somewhere else, because regulators require it. Speed here means ordering the steps well, not deleting them.

### Deposit success rate

The share of deposit attempts that go through on the first try. A failed deposit is a player who was ready to play and got told no. Some of them don't try again, especially if all they got was "Something went wrong". The replay below runs the same decline twice: once with a vague message, once with a clear reason and a one-tap alternative.

[figure: deposit] Illustrative flow and rates.

**How to measure it:** successful deposits divided by deposit attempts, split by payment method and by first-time versus returning. Also track how many declined players try again, and with what.

**What moves it:** showing the methods that work in the player's country first, error messages that say what to do next, remembering the last method, and retrying soft declines instead of dead-ending.

**What it costs:** automatic retries help, but retry too eagerly and you risk double charges and fraud flags. Fixing the message is usually cheaper and safer than fixing the retry logic.

## Placing a bet

### Time to place a bet

The time from tapping a price to seeing "Bet placed". It's the single most honest number in a sportsbook. Every extra field, keypad and confirmation shows up here, and in-play it's the difference between getting the price and getting "odds changed".

[figure: betslip] Illustrative timings.

**How to measure it:** timestamp the first selection added to the slip and the bet-accepted response, per session. Track the median and the 90th percentile, and count the taps in between.

**What moves it:** quick-stake buttons, remembering the last stake, keeping the slip open on the same screen, and faster acceptance on the backend. In the replay above, quick stakes take the flow from 6 taps to 3.

When we rebuilt our sportsbook, the research said roughly 65% of betting was in-play and over 80% of sessions were on a phone. That's why a selection lands in the slip without a page reload, and why tap targets are at least 44pt. We turned on tracking for time to first bet and betslip completion at launch. The first numbers aren't in yet.

**What it costs:** the one-tap stake that saves you three taps also removes the pause where a player might have reconsidered. I treat speed as a dial, not a goal, and I'd rather add a small, deliberate step at high stakes than make everything equally fast.

### Bet acceptance rate

Of the bets players try to place, how many go through on the first attempt. The rest bounce off a price change or a suspended market. To the player, a rejected bet feels like the product broke, even when the trading team did exactly the right thing.

[figure: acceptance] Illustrative rate.

**How to measure it:** accepted bets divided by bet placement attempts, split by pre-match and in-play.

**What moves it:** an "accept price changes" setting (higher only, or any), showing the new price inline instead of an error, and making placement fast enough that the price has less time to move.

In the sportsbook we gave odds explicit states (selected, rising, falling, locked and no price), so a price change is something a player can read before they tap, not an error they find out about afterwards.

**What it costs:** "accept any change" lifts the number, but it can feel shady when the price drops sharply after the player has tapped. A rising acceptance rate can mean a better flow, or it can mean players are being given worse prices without noticing. Look at both.

### Betslip abandonment

Slips that get at least one selection but never become a bet. Some of that is browsing, and that's fine. A rising number usually means friction in the slip itself: stake entry, a surprise minimum, or a login wall at the last step.

[figure: abandon] Illustrative slips.

**How to measure it:** sessions with a selection added and no bet placed, divided by sessions with a selection added.

**What moves it:** keeping the slip across sessions, showing potential returns early, and moving login and deposit prompts to before the slip, not after.

**What it costs:** some abandonment is healthy. A player who builds a slip, sees the returns and walks away has made a decision. Chase this number to zero and you start nudging people to bet who would rather not.

## Fantasy and pick'em

### Pick completion

For free-to-play and pick'em games, of the players who make a first pick, how many submit a full card. It's the fantasy version of slip abandonment.

[figure: picks] Illustrative card.

**How to measure it:** submitted cards divided by cards with at least one pick, per round.

**What moves it:** fewer picks per card, saving drafts automatically, a clear count of what's left, and a reminder before the deadline for half-finished cards.

**What it costs:** fewer picks per card is the easiest win, but a shorter card is a shallower game. You can end up with more completed cards and less to talk about on matchday. Completion is a floor, not the whole story.

## Playing safe

### Limit-setting rate

The share of new players who set a deposit limit early on. I treat this as a design KPI on purpose. If the tool is hard to find or hard to use, almost nobody sets one, and that's a design failure, not a player choice.

[figure: limits] Illustrative rate.

**How to measure it:** new players with a deposit limit set within 7 days of sign-up, divided by new players. Track reality-check and time-out usage next to it.

**What moves it:** offering limits during sign-up and the first deposit, sensible presets, and making the tool as easy to use as the deposit button.

**What it costs:** putting limits into sign-up adds a step, so it pushes against time to first bet. I'd accept a slower first bet to get this one, but you should know you're making that trade.

## How I use it

The best use I've found for this list is as a brief, not a report. When we rebuilt our casino on Belloa, the legacy front end told us what to keep and what to fix. Every lobby change needed a developer, search was basic, and players scrolled rows of games to find one. So we designed the new lobby around the moments a player feels: how long it takes to find a game and launch it, and how much an operator can change without raising a ticket. Each widget went through Figma with a spec for its states and what operators could configure, and the front end and CMS were built to match. A month later, early figures from the first brands show lobby changes about 85% faster for operators and game discovery 20 to 30% faster for players. Those are early numbers, not a verdict. But for the first time I could point at a KPI and say which screen to open.
