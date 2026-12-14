import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** Static site: deploys to Cloudflare Pages (or any host) as plain files. Spanish at /, English at /en. */
export default {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({ fallback: undefined }),
    paths: { relative: true },
    appDir: 'app'
  }
};
