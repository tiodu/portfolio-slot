My portfolio is a slot machine. You pull the lever, three reels spin, and you land on a case study. You can't lose, and there is no money in it.

I work in iGaming, and I've always said that iGaming is not fintech. Interfaces can be playful. I wanted the site to show that before anyone read a word of it.

It took under six weeks, more than 300 commits and a lot of machines that never shipped. This is mostly about those.

![The live home page: a cream slot machine shaped like an old Macintosh, under a short introduction](live) The home page as it is today.

## It started in neon

The first Figma page has a red machine on a wet street, stills from The Weeknd's "Heartless" video and Fear and Loathing in Las Vegas, and my own notes stuck on top. One says "something to pop out from this drawer?". Another says "do something with the konami code". The other reference was [Lusion](https://lusion.co).

![A red arched slot machine on a wet street full of neon signs](first-mockup) The first idea. The reels show design icons instead of fruit.

Then I used Grok to design a proper cabinet: cream and turquoise, chrome wings, my name in neon. I asked for the back and both sides too, so there was something to model from.

![A cream and turquoise cabinet with a neon name sign, seen from the front, both sides and the back](turnaround) Front, sides and back. AI images, used as a model sheet.

By the end of that week I had a full home page in the same style, mocked up with an image generator. It looked finished. It was a picture.

![A full home page mock-up with the neon cabinet above a Selected Work section](neon-home) The mock-up. Also an AI image.

This is what the code looked like at the same point.

![The first coded cabinet, simpler and flatter, in front of blurred neon shapes](first-build) The first build, running in a browser.

That gap taught me the most. An image generator gives you the lighting, the reflections and the mood for free. In a browser you have to build each of them, and then make it run on a phone.

## Ten machines, one headline

So I dropped the neon street and started again with a plain grey box, built in three.js. It looked like a radio. I liked it, but I didn't know if it was the one.

I also wanted to see if the whole site could behave like a design system. Change the theme, and the colours, the type and the 3D machine all change with it.

I kept the layout and the headline, "Ideas into Play", and changed everything else: Swiss poster, Vegas, a green terminal, mission control, clay toy, handheld console. I scored the ideas from 1 to 5. A blueprint version got a 1 because it wasn't ambitious. Anything that felt like a cliché lost points.

![Ten versions of the same layout and headline, each with a different slot machine and style](ten-directions "wide") Same layout, same headline, ten machines. AI images.

Four made the cut: Swiss, Vegas, Command and Aero. Before any 3D work, each one got a small model sheet.

![Front and side views of the Swiss, Vegas, Command and Aero cabinets](model-sheet) The four that made the cut, on one sheet in Figma.

Then I tested them as real pages. Claude built 36 frames in my Figma file: three layouts, three pages each, four themes. Each layout was drawn once, and Figma variables swapped the colours and corners. It's how I'd build a white-label product, so it felt natural here.

![One home page layout shown in four themes side by side](four-modes "wide") One layout in four themes, switched with Figma variables.

Later I tried six more, further from the machine I had: a passport, a night shift, loud type, and one after Josef Albers.

![Six different home pages, from an engraved passport style to nested squares of colour](six-pages "wide") The six later directions. None of them shipped.

## Good pictures, bad machines

Vegas was my favourite image and the worst cabinet. On my phone the material looked cheap and plastic. The tall arch also pushed the camera back, so the whole machine looked smaller than the others.

![The instrument, Vegas and Command cabinets on a phone screen](vegas-on-phone) Instrument, Vegas and Command, built and running on a phone.

We fixed the camera by giving every cabinet the same frame. The plastic look needed more work, and by then I had stopped believing in four themes. I wanted one good machine.

Next came Blender. Claude wrote the models as scripts, and I reviewed each round: realistic, brutalist, gig poster, fast-food tabletop, chrome. We added a lever with weight, a cabinet that shook, lights that went down and a printed ticket.

![Six cabinets modelled in Blender in different shapes and colours](blender-rounds "wide") Six of the Blender rounds.

After all that, I wrote: "I feel the best cabinet was the first." The grey box came back. The shaking, the lights and the ticket went.

![A rough finger-drawn sketch of a machine with three numbered reels and a lever](hand-sketch) My sketch, drawn on my phone. Three reels, a lever, work underneath.

![The grey cabinet on a white page, on desktop and on a phone](grey-box) The grey box, back on the page.

## A slot machine that had a baby with a Macintosh

The grey box worked, but it didn't mean anything. Dark mode already had a character: a purple and green machine inspired by Neon Genesis Evangelion. Light mode was just grey.

So I asked for a slot machine that had a baby with a Macintosh 128K. The reels moved into the screen. The badge became two striped cherries. The floppy slot stayed because it made me smile, and now it starts a small game.

That was the answer to the question I'd been asking since November. One machine, two moods, and both of them mean something to me.

![The cream Macintosh-style cabinet beside the purple and green dark mode cabinet](light-and-dark) Light mode and dark mode.

![A small pixel game running across the three reels](lever-jump) Lever Jump, the game behind the floppy slot. It plays across the reels.

## The parts you notice later

Each case study has its own colour and its own print texture. They fall in three strips when the reels stop, one strip per reel.

![Four colours and print textures falling behind the cabinet: purple, green, amber and pale blue](colours) One colour and one texture per case study.

The cabinet also draws itself on your first visit. I compared three versions: a sketch, an exploded view and a 3D print. The sketch won because that's how my work starts. The first cut shook too much, so we took the movement out, and the stickers now go on last.

![Three cabinet intros side by side: a blueprint sketch, an exploded view and a 3D print in progress](three-builds "wide") The three intros, compared side by side.

Some ideas were good and still got cut. I had floppy disks for each case study, filmed and storyboarded. But the slot machine should be the thing that gives you the case study, so the disks went. The colour change came from that idea, and it stayed.

![Storyboard of floppy disks going into the cabinet and changing the page colour](floppy-idea "wide") The floppy disk storyboard.

## Who did what

I chose the direction, set the rules, judged every round and wrote or approved the words. Claude wrote most of the code and the 3D models, and tested them.

1. I describe one change, often from my phone, with a sketch or a reference.
2. If it's a big one, I ask for two or three options before anything gets built.
3. Claude builds it on its own branch and sends me a preview.
4. I try it on my phone and say what's wrong.
5. It goes live when I say so.

Most of my feedback was short: too small, too plastic, too much shaking, no text on the cabinet. AI made it cheap to try things. It didn't tell me which ones to keep.

It also got things wrong. One check, meant to help slow phones, gave every iPhone a flat drawing instead of the 3D machine.

## What I'd do differently

**Judge the machine in the browser sooner.** I fell for pictures that could never have run on a phone.

**Give the object a reason earlier.** I tried many styles before I asked what the machine meant. Once I did, the choice was easy.

**Keep the first version close.** I came back to it twice.

If you want to see how it ended up, [pull the lever](/).
