# Bruce Deng Portfolio

Start the local preview with Node.js 18 or newer.

```powershell
node server.mjs
```

Open http://127.0.0.1:4173. To deploy, publish the `public/` directory as the site root on a static host that serves directory index files.

All ten routes have their own `index.html`. The home page contains the original mobile, tablet, and three desktop layouts. The eight original detail pages contain mobile, tablet, desktop, and wide desktop layouts. The Translation Workbench case flows across the same mobile, tablet, and desktop widths. The page CSS files in `public/styles/` control layout switching and reflow. To edit text that appears in multiple layouts, update it in each marked layout block.

Images, fonts, and muted demo videos are in `public/assets/`. `public/site.js` plays demos when they approach the viewport and honors reduced-motion preferences. External links still point to their original destinations. The original search-indexing setting is retained. Analytics are omitted from this migration.
