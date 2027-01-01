// The projects on the engineering portfolio, in order. Each gets a line in the
// home page index, a section below it, and its own page at /work/<slug>.
//
// `slug` is also the name of its drawing in src/scripts/figures.ts. On the project
// page, a section's `mode` asks that drawing for an alternate view.
export interface Section { title: string; text: string; mode?: string }
export interface Project {
  slug: string;
  name: string;
  what: string; // a few words, for the index
  made: string;
  text: string;
  links: [label: string, href: string][];
  sections: Section[];
}

export const work: Project[] = [
  {
    slug: 'tallow',
    name: 'Tallow',
    what: 'A menu bar study timer',
    made: 'Swift, 2026',
    text: 'A study timer that lives in the Mac menu bar. It times your sessions, shows where the week went and lets you see which friends are studying.',
    links: [['Download', 'https://github.com/tomtan2007/tallow/releases/latest'], ['Source', 'https://github.com/tomtan2007/tallow']],
    sections: [
      { title: 'Set it without thinking', text: "Drag the bar, or type the time however it comes to you: 25, 1:30:00 or 1h 20m. At zero the panel opens without taking the keyboard, so typing in another app can't start or cancel anything. SwiftUI's own menu bar item can't open itself, so Tallow uses an AppKit one with SwiftUI inside." },
      { title: 'See when you studied', mode: 'week', text: 'Each day is a lane and each stretch of study is a block. Pauses and breaks leave gaps. All seven days share one scale, so you can compare them at a glance.' },
      { title: 'Choose what friends see', mode: 'week', text: "Friends see your totals and whether you're studying. What you're studying goes only to the people you pick, and the server enforces that rather than trusting the app." },
      { title: 'Update safely', text: 'Tallow refuses an update unless its SHA-256, bundle ID, version and signature all check out. If swapping in the new copy fails, the old one goes back. A running timer survives. There are no third-party dependencies.' },
    ],
  },
  {
    slug: 'breathing',
    name: 'Breathing',
    what: 'Catches mouth breathing',
    made: 'Python and MediaPipe, 2026',
    text: 'Catches you breathing through your mouth. It checks the webcam three times a second, measures the gap between your lips and shows a reminder if they stay open.',
    links: [['Source', 'https://github.com/tomtan2007/breathing']],
    sections: [
      { title: 'Measure the gap', mode: 'measure', text: 'MediaPipe finds the points of the face in each frame. Breathing takes the distance between the inner lips and divides it by the height of the face, so leaning towards the camera changes nothing.' },
      { title: 'Ignore talking', mode: 'decide', text: 'Speech opens and closes the mouth constantly. A reminder needs the lips apart for at least 80% of the last second, and talking rarely keeps that up. The limit sits just above your own resting gap, learned in a short calibration.' },
      { title: 'Keep nothing', text: 'Every frame is processed on your Mac and thrown away. The only file it writes holds one calibration number and the name of your camera.' },
      { title: 'What it misses', text: 'It sees open lips, not airflow, so breathing through barely parted lips gets past it. You also have to be facing the camera.' },
    ],
  },
  {
    slug: 'film',
    name: 'Film emulation',
    what: 'Film looks from datasheets',
    made: 'Python, 2026',
    text: "Portra 400, Gold 200 and Superia 400 as Lightroom profiles. The color comes from a physical model of each film, built on the curves in its manufacturer's datasheet.",
    links: [['Source', 'https://github.com/tomtan2007/film-emulation']],
    sections: [
      { title: 'Start from the datasheet', text: 'Kodak and Fujifilm publish how each layer of a film turns light into dye. I traced those curves from the PDFs and froze them. Only what the sheets leave out, such as the scanner, was tuned by eye, and every change is logged.' },
      { title: 'Model the fourth layer', mode: 'spectral', text: 'Superia has an extra layer that responds to cyan light, drawn here in gray. The model subtracts part of its signal from the red layer.' },
      { title: "Write Lightroom's format", text: "I worked out how Lightroom packs the color table inside a profile, then tested it by unpacking and repacking one of Adobe's own. It came back identical, byte for byte." },
      { title: 'Check it in Lightroom', text: "I exported ten photos per film from Lightroom and compared them with the model's own renders. The median difference stayed under 0.6 ΔE on nine of the ten. The other, a grassy meadow, reached 1.4." },
    ],
  },
  {
    slug: 'chain',
    name: 'Chain',
    what: 'A scrolling window manager',
    made: 'Swift, 2026',
    text: 'A scrolling window manager for macOS. Windows sit side by side on one endless strip, so opening a new one never shrinks the rest.',
    links: [['Source', 'https://github.com/tomtan2007/chain']],
    sections: [
      { title: 'Grids run out of room', mode: 'grid', text: 'A tiling window manager fits every window on the screen. Each new one makes the others smaller.' },
      { title: 'A strip never does', text: "Chain lets the strip run past the edges. Every window keeps its width, and the strip scrolls just far enough to show the one you're using. The idea comes from niri and PaperWM, and Chain brings it to the Mac." },
      { title: 'One spring', text: 'The scroll is a critically damped spring, stepped exactly, so it can turn around mid-flight and never overshoots. The strip on this page runs on the same math, and so does every dot.' },
      { title: 'Small on purpose', text: 'Chain is one Swift file with no dependencies and no windows of its own. The program is 180 KB, idles at about 5.5 MB of memory and uses no CPU until something moves.' },
    ],
  },
  {
    slug: 'amc',
    name: 'AMC 8 Roulette',
    what: 'Contest problems, at random',
    made: 'JavaScript, 2026',
    text: 'Spin for a past AMC 8 problem, race the clock and check your answer. It covers 27 contests and comes with a study plan of 25 sessions.',
    links: [['Play', 'https://tomtan2007.github.io/amc8-roulette/'], ['Source', 'https://github.com/tomtan2007/amc8-roulette']],
    sections: [
      { title: 'Draw the hard ones', mode: 'range', text: "The wheel starts on problems 16 to 25, the ones that separate high scores. Tests from 2020 on are held back, so they're still new when you sit a full timed one." },
      { title: 'Follow the plan, or your own', text: 'The study plan mixes timed sets, full tests and rematches with the problems you missed. You can do its 25 sessions at any pace.' },
      { title: 'Leave the problems where they live', text: 'The problems belong to the Mathematical Association of America, so the site never copies them. Each one loads from LIVE by Po-Shen Loh, which hosts them with permission.' },
      { title: 'Stay in the browser', text: "There's no account and no server. Your history is saved on your own device, and the site is plain HTML, CSS and JavaScript with no build step." },
    ],
  },
];
