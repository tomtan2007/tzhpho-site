import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tzhpho.com',
  // The old Adobe Portfolio home lived at /home; keep that link working.
  redirects: { '/home': '/' },
});
