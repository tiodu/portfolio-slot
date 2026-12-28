/*
 * Experience: one list, shown twice. The home page prints a line per job,
 * the about page adds what the job was. Newest first.
 *
 * Rule: only facts from Eduardo, his live site and his CV. A gap stays
 * here as [TODO] and the pages leave it out until it is filled.
 *
 *   company  name as it should read
 *   logo     file in media/employers/, their own mark; without one the tile shows the first letter
 *   note     a former name, on the about page only
 *   role     job title
 *   from/to  years only (no `to` while it is the current job), or `when` where the dates do not make one range
 *   place    where, or how
 *   text     what the job was
 */

export const experience = [
  {
    company: 'Poligon',
    role: 'AI Marketing Designer',
    from: '2027',
    place: '[TODO]',
    text: 'I automate the creation of marketing materials with AI for a B2C iGaming business.',
  },
  {
    company: 'WA Technology',
    logo: 'wa-technology.webp',
    note: 'formerly First International Media',
    role: 'Product Design Manager',
    from: '2021', to: '2026',
    place: 'Remote, Ireland',
    text: "Promoted to Product Design Manager in 2024. I led UX across sportsbook, casino and fantasy for Pixbet, Esportes da Sorte and Superbetin, and shipped Pick'em. I designed the iGaming Design System, used Figma tokens to keep design and engineering in step, and tracked UX with betslip churn and customer effort score. I also led the brand identity for both First International Media and WA Technology.",
  },
  {
    company: 'Mansour',
    logo: 'mansour.webp',
    role: 'Digital Designer',
    from: '2018', to: '2019',
    place: 'Los Angeles, freelance',
    text: 'All brand, digital and marketing design for a premium Persian rug brand, from the online shop to campaigns. I rebuilt the shop and made it simpler to buy from.',
  },
  {
    company: 'Fundação de Rotarianos de São Paulo',
    logo: 'rotarianos.webp',
    role: 'Visual Designer',
    when: '2011 to 2015, 2017 to 2018',
    place: 'São Paulo, Brazil',
    text: 'Print and digital design for a large São Paulo non-profit: website, newsletters, publications and event material.',
  },
];
