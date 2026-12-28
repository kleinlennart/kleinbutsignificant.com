// Dev server only: render a computational post (.qmd/.Rmd) each time it is saved, like
// `pnpm render <slug>`. The new .md then reloads the page. One render runs at a time; saves made
// meanwhile are picked up right after it. Errors show in the browser and in .astro/dev.log.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../../scripts/render-post.mjs', import.meta.url));

// Posts that _quarto.yml excludes ("!content/writing/<slug>/") keep their committed output.
const EXCLUDED = [
  ...fs
    .readFileSync(new URL('../../_quarto.yml', import.meta.url), 'utf8')
    .matchAll(/^\s*- ["']!content\/writing\/([^/"']+)/gm),
].map((match) => match[1]);

export default function quartoRender() {
  /** Posts waiting to be rendered. @type {Set<string>} */
  const queue = new Set();
  let busy = false;

  return {
    name: 'quarto-render',
    hooks: {
      'astro:server:setup': ({ server, logger }) => {
        const next = () => {
          const [file] = queue;
          if (busy || !file) return;
          queue.delete(file);
          busy = true;
          const slug = path.basename(path.dirname(file));
          const start = Date.now();
          logger.info(`rendering ${slug} …`);
          execFile(
            process.execPath,
            [SCRIPT, file],
            { maxBuffer: 64 * 1024 * 1024 },
            (error, _stdout, stderr) => {
              busy = false;
              if (error) {
                const message = stderr.trim().split('\n').slice(-20).join('\n') || error.message;
                logger.error(`${slug} did not render:\n${message}`);
                server.ws.send({
                  type: 'error',
                  err: { message: `Quarto: ${slug} did not render\n${message}`, stack: '' },
                });
              } else {
                logger.info(`rendered ${slug} in ${((Date.now() - start) / 1000).toFixed(1)}s`);
              }
              next();
            },
          );
        };

        const saved = (/** @type {string} */ file) => {
          // Only a post's own source: content/writing/<slug>/<slug>.qmd
          const { dir, name, ext } = path.parse(file);
          if (!['.qmd', '.Rmd'].includes(ext) || path.basename(dir) !== name) return;
          if (path.basename(path.dirname(dir)) !== 'writing' || EXCLUDED.includes(name)) return;
          queue.add(file);
          setTimeout(next, 200); // editors can write a file twice per save
        };
        server.watcher.on('change', saved).on('add', saved);
      },
    },
  };
}
