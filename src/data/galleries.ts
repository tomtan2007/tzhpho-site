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
}

export const groups = [
  'EXPEDITIONS',
  'UNIVERSITY OF MICHIGAN',
  'MICHIGAN MAGIC',
  'MISC.',
];

export const galleries: Gallery[] = [
  {
    slug: 'bryce-canyon-national-park',
    title: 'W26 // bryce canyon national park',
    group: 'EXPEDITIONS',
    caption: 'Closest to what I think would be Minecraft in real life.',
  },
  {
    slug: 'w26-antelope-canyons',
    title: 'W26 // antelope canyons',
    group: 'EXPEDITIONS',
    selected: true,
    caption: 'Vivid orange and light blue is a nice color combination sometimes..',
  },
  {
    slug: 's25-four-seasons-hualalai',
    title: 'S25 // four seasons hualalai',
    group: 'EXPEDITIONS',
    caption:
      "This was the summer when I started taking photography seriously. Although I was still shooting on my iPhone 15 Pro at the time, I learned basic composition rules including the rule of thirds. This was shot on the Big Island in Hawaii, where I saw some of the most beautiful beaches I've ever seen.",
  },
  {
    slug: 'umich-basketball-national-championship',
    title: 'W26 // umich basketball national championship',
    group: 'UNIVERSITY OF MICHIGAN',
    selected: true,
    caption: "It's a great day to be a Wolverine!! 〽️〽️",
  },
  {
    slug: 'ross-under-fog',
    title: 'W26 // ross under fog',
    group: 'UNIVERSITY OF MICHIGAN',
    selected: true,
    subtitle: '03032026 @ 12:09.51',
    caption:
      "I was walking back to east quad after studying for a few hours at hatcher and the fog that night was very strong for some reason. I quickly grabbed my camera and took this picture.\n\nPurple midtones and green shadows and highlights were utilized to mimic what I thought would be a scene from Wong Kar-Wai's Fallen Angels.",
  },
  {
    slug: 'law-quad',
    title: 'F25 // law quad',
    group: 'UNIVERSITY OF MICHIGAN',
    caption: 'One of the most photogenic places on campus. No description needed.',
  },
  {
    slug: 'ross-summer',
    title: 'S25 // ross in the summer',
    group: 'UNIVERSITY OF MICHIGAN',
    subtitle: '07302025 @ 4:22.36',
    caption:
      'This was my first time editing a photo in lightroom since getting my mirrorless a7c. Editing in .arw was truly a transformative experience compared to editing jpegs shot on iPhone.',
  },
  {
    slug: '02232026',
    title: 'W26 // 02232026',
    group: 'MICHIGAN MAGIC',
    caption:
      'This was my first time photographing for Michigan Magic. I did some light editing and added perspective text.',
  },
  {
    slug: 'winterfest-26',
    title: 'W26 // winterfest',
    group: 'MICHIGAN MAGIC',
    caption:
      'This was my first time doing photography for a club. I accidentally clicked focus out of the subject so a few photos might be blurry lol.',
  },
  {
    slug: 'lowlight-nichols-arboretum',
    title: 'W26 // lowlight nichols arboretum',
    group: 'MISC.',
    caption:
      'During spring break with friends in a2, we wandered into nichols arboretum. Alone in the dark, the two benches overlooked what was the familiar north campus, shining brightly from a distance seemingly unreachable.',
  },
];
