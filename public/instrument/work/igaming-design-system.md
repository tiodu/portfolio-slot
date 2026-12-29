# iGaming Design System: case study by Eduardo de Souza

> One design system for sportsbook, casino and fantasy. A screen is designed once, then takes on any operator's brand.

## Key facts

- Goal: One system for merged companies
- My role: Made the case, then led the design
- Built for: Any brand, in light and dark
- In code: Built in React with our PM
- Result: Colour tokens cut down to 44
- Title: Product Design Manager
- Company: WA Technology
- Team: 3 designers, 2 product managers, 3 engineers
- Demo: https://igaming-design-system.vercel.app/sportsbook
- Page: https://www.eduardodesouza.me/work/igaming-design-system?from=ai

## The problem

I became Product Design Manager in 2024, while several companies were being merged into one. Fantasy, sportsbook and casino each came with their own technology and their own look.

Many products had no design files at all. To change a screen, we had to copy it from the live site with a plugin and edit the copy. Three designers spent their time reacting instead of designing.

Every new operator brand made it worse, because styling one took 84 separate colour settings.

## Making the case

I pushed for one design system across all three products. We called it Belloa, after the platform it was for. It met resistance, because each development team already had its own technology.

Two things opened the door. Our new fantasy game, Pick'em, was starting from a blank page in React. Then the old sportsbook and casino platform moved to React too. For the first time, the products could share the same foundations.

## What I chose, and what I turned down

**Start from what exists.** We didn't begin with a blank canvas. We audited every product, collected its components, headers and footers, and turned the live screens into Figma components. That gave us a base that matched what operators already had.

**Build on Radix, not from scratch.** Radix gives you accessible, unstyled React components. Using it meant we could spend our time on what makes betting products different, instead of rebuilding menus and pop-ups.

**Name colours by their job, not their brand.** A colour token is a named setting, such as "main button". Components use the name, and each brand supplies the colour. A designer never has to ask which green to use.

**Fewer tokens, not more.** The first version had 84. A first round of cuts took it to 68 and a second to 44. The last round separated what a colour does from which brand it belongs to.

**Prove it on a real product.** Pick'em was designed alongside the system, so every card and slip component was tested by a real screen before it became shared.

## What went wrong

We had a design system, but we were only using its colours.

When the sportsbook and casino redesign started, the work ran in parallel: I was on those two products while the rest of the team designed promotions, account, cashier and password screens. The colours matched. But buttons, fields and lists were still drawn screen by screen, and they drifted apart.

That was my mistake as the manager. I gave the team a lot of freedom and didn't check that the system was being used.

## How we fixed it

We built what I called global patterns: buttons, fields, menus, pop-ups and other shared parts, all in the same Figma file as the screens. Then Figma's AI agents swapped them into every screen we had already designed. It took a couple of sprints. Doing it by hand would have meant redrawing every screen.

After that, the main button in the casino was the same one you saw in the sportsbook, the account pages and the password flow. Pop-ups share one pattern too. Only the icon, words and colour change.

It also made me ask if the code had the same problem. I don't think the front-end teams were working from shared components either, so I proposed Storybook to the front-end architect as one source of truth for designers and developers. It didn't go ahead.

## From Figma to code

A system that lives only in Figma is half a system, so our product manager (PM) and I built the other half in React.

It has 111 components and 22 ready-made pages, split into sportsbook, casino and shared parts. Components only read tokens, so none of them contains code for a particular brand.

The number of brands isn't fixed. Colours come from the Radix colour scales, where each step has a job: some are for backgrounds, some for buttons, some for text. A new brand starts from its main colour, and the scales supply the shades around it in light and dark.

Every component has its own page with a live preview, its code, and when to use it. AI coding assistants can read the same documentation, so they can look a component up instead of guessing.

You can try a [sportsbook built with it](https://igaming-design-system.vercel.app/sportsbook). The teams and prices are made up.

## What changed

- Colour tokens went from 84 to 44.
- The same screens take on any brand, in light and dark.
- Sportsbook, casino, account and cashier screens share the same parts.
- Two free-to-play games reuse the parts built for Pick'em.
- The system now exists in code too: 111 React components and 22 ready-made pages.

## What I'd do differently

- **Build the shared patterns before the first screen.** Sharing colours felt like sharing a system. It wasn't.
- **Check adoption, not just the library.** A component only counts once it's used on real screens.
- **Bring developers in from the start.** I asked how they were building components only after I had fixed our own.

## Questions you might ask

**How did you win over teams that already had their own technology?** The timing helped. Pick'em was starting in React and the old platform was moving to React, so a shared foundation became practical for the first time.

**What is the trade-off in having fewer tokens?** Each brand gets fewer places to be different. In return, a new brand has 44 colours to set instead of 84.

**How did you stop components drifting again?** The shared parts moved into the same Figma file as the screens, and every existing screen was switched over to them.

**Did the code follow the same system?** Not at first, as far as I know. I proposed Storybook to close that gap, and it didn't go ahead. Later, our PM and I built the system in React ourselves.

## Screens

- **The documentation site for designers and developers.** The home page of the documentation site. It says that a sportsbook, a casino or both can be built from the same 111 React components and 22 ready-made pages, in the colours of any brand.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/docs-home.webp
- **One card in six of the many brands it can take.** The same match card and Place bet button in six brands: teal, violet, indigo, lime, crimson and amber.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/brands.webp
- **A sportsbook built from the coded parts.** A sportsbook home page on a phone in the global theme, teal on dark: search, a live match banner, sports and featured matches.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/sportsbook-teal.webp
- **The same page in another brand, in light mode.** The same sportsbook page in a crimson brand and light mode. The layout has not changed.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/sportsbook-crimson.webp
- **Slide to a colour and the whole product follows.** The sportsbook on a desktop in amber, with a panel open. The panel has a slider for the brand colour, one for the neutral, and a switch for the dark theme.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/brand-controls.webp
- **Point at any part to see which component it is.** The sportsbook with Show components switched on. The match card under the pointer has a blue outline and its name, MatchCard.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/show-components.webp
- **Every component, with a live preview.** The Components page: 111 components in sportsbook, casino and shared groups, each with a live preview.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/docs-components.webp
- **Each page names the parts of its component.** The MatchCard page. A drawing names each part of the card: crest, team, score, price, status and extras.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/docs-anatomy.webp
- **Every colour is named for its job.** The Colours page. Each colour has a name for its job, such as surface-page or content-primary, and its value.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/docs-colours.webp
- **22 ready-made pages to start from.** The Pages page: 22 ready-made screens, with In play, Competition and Match in view.
  - Image: https://www.eduardodesouza.me/instrument/media/igaming-design-system/docs-pages.webp

## Pick any brand colour

There is no fixed list of brands. Slide to a colour and a neutral, and the card follows. On the page, a visitor can give one match card any of 22 Radix colours and six neutrals, in light and dark. The text on its button is always black or white, whichever has more contrast.

## Author

Eduardo de Souza, Senior Product Designer, now at Poligon. Ireland / Remote Europe.

Across all his work at WA Technology, not this project alone: launched with 20+ operator brands, 7M+ players reached.

- All work and contact: https://www.eduardodesouza.me/?from=ai
- X: https://x.com/tiodu
- GitHub: https://github.com/tiodu
- LinkedIn: https://www.linkedin.com/in/eduardo-freire-de-souza-74643231/
