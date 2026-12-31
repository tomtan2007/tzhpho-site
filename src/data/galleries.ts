// Every gallery on the site. To add one: add an entry here, then make a folder
// src/photos/<slug>/ and drop JPEGs in it. Photos show in filename order,
// so prefix them 01-, 02-, ... to control the sequence.
//
// Slugs match the old Adobe Portfolio URLs so existing links keep working.

export interface Gallery {
  slug: string;
  title: string;
  group: string;
  selected?: boolean; // marked ^ on the campaigns page
  subtitle?: string; // e.g. a timestamp line under the title
  caption: string;
  lead?: number; // width of the opening photo in px, out of the 1152px page
  text?: number; // width of the title and caption beside it, in px
  rows?: number[]; // photos per row after the first; default pairs up portraits
  dark?: boolean; // night shoot: the photo viewer uses a near-black backdrop
}

export const groups = [
  'Expeditions',
  'University of Michigan',
  'Michigan Magic',
  'Misc.',
];

export const galleries: Gallery[] = [
  {
    slug: 'bryce-canyon-national-park',
    lead: 692,
    text: 310,
    title: 'W26 // bryce canyon national park',
    group: 'Expeditions',
    caption: 'Closest to what I think would be Minecraft in real life.',
  },
  {
    slug: 'w26-antelope-canyons',
    lead: 698,
    text: 320,
    title: 'W26 // antelope canyons',
    group: 'Expeditions',
    selected: true,
    caption: 'Vivid orange and light blue is a nice color combination sometimes..',
  },
  {
    slug: 's25-four-seasons-hualalai',
    lead: 652,
    text: 360,
    title: 'S25 // four seasons hualalai',
    group: 'Expeditions',
    caption:
      "This was the summer when I started taking photography seriously. Although I was still shooting on my iPhone 15 Pro at the time, I learned basic composition rules including the rule of thirds. This was shot on the Big Island in Hawaii, where I saw some of the most beautiful beaches I've ever seen.",
  },
  {
    slug: 'umich-basketball-national-championship',
    lead: 669,
    text: 300,
    title: 'W26 // umich basketball national championship',
    group: 'University of Michigan',
    selected: true,
    caption: "It's a great day to be a Wolverine!! 〽️〽️",
  },
  {
    slug: 'ross-under-fog',
    lead: 664,
    text: 330,
    dark: true,
    title: 'W26 // ross under fog',
    group: 'University of Michigan',
    selected: true,
    subtitle: '03032026 @ 12:09.51',
    caption:
      "I was walking back to east quad after studying for a few hours at hatcher and the fog that night was very strong for some reason. I quickly grabbed my camera and took this picture.\n\nPurple midtones and green shadows and highlights were utilized to mimic what I thought would be a scene from Wong Kar-Wai's Fallen Angels.",
  },
  {
    slug: 'law-quad',
    lead: 623,
    text: 320,
    title: 'F25 // law quad',
    group: 'University of Michigan',
    caption: 'One of the most photogenic places on campus. No description needed.',
  },
  {
    slug: 'ross-summer',
    lead: 664,
    text: 320,
    title: 'S25 // ross in the summer',
    group: 'University of Michigan',
    subtitle: '07302025 @ 4:22.36',
    caption:
      'This was my first time editing a photo in lightroom since getting my mirrorless a7c. Editing in .arw was truly a transformative experience compared to editing jpegs shot on iPhone.',
  },
  {
    slug: '02232026',
    lead: 618,
    text: 320,
    title: 'W26 // 02232026',
    group: 'Michigan Magic',
    caption:
      'This was my first time photographing for Michigan Magic. I did some light editing and added perspective text.',
  },
  {
    slug: 'winterfest-26',
    lead: 686,
    text: 320,
    rows: [1, 2],
    title: 'W26 // winterfest',
    group: 'Michigan Magic',
    caption:
      'This was my first time doing photography for a club. I accidentally clicked focus out of the subject so a few photos might be blurry lol.',
  },
  {
    slug: 'lowlight-nichols-arboretum',
    lead: 824,
    text: 245,
    dark: true,
    title: 'W26 // lowlight nichols arboretum',
    group: 'Misc.',
    caption:
      'During spring break with friends in a2, we wandered into nichols arboretum. Alone in the dark, the two benches overlooked what was the familiar north campus, shining brightly from a distance seemingly unreachable.',
  },
];

// "W26 // antelope canyons" -> { season: 'W26', name: 'Antelope Canyons' }
// Titles are typed in lowercase; the site shows them in title case.
export function splitTitle(title: string): { season: string; name: string } {
  const m = title.match(/^\s*([A-Za-z]\d{2})\s*\/\/\s*(.+)$/);
  return m ? { season: m[1].toUpperCase(), name: titleCase(m[2]) } : { season: '', name: titleCase(title) };
}

const special: Record<string, string> = { umich: 'UMich' };
const small = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'in', 'of', 'on', 'the', 'to', 'under']);
function titleCase(s: string): string {
  return s
    .split(' ')
    .map((w, i) => {
      const lower = w.toLowerCase();
      if (special[lower]) return special[lower];
      if (i > 0 && small.has(lower)) return lower;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ');
}

// "W26" -> "Winter 2026". Academic seasons: W = Jan-Apr, S = May-Aug, F = Sep-Dec.
const seasonNames: Record<string, string> = { W: 'Winter', S: 'Summer', F: 'Fall' };
export function seasonLabel(code: string): string {
  if (!code) return '';
  return `${seasonNames[code[0]] ?? code[0]} 20${code.slice(1)}`;
}
