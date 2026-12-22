# Kutty, the robot chatbot

A cute robot chatbot that answers visitors' questions about Nagendran P from his resume. It follows the mouse while dancing, laughs when the cursor touches it, opens the chat on click, and makes a thinking face while the chat is open. Known questions are answered in the browser from the built-in answers. Other questions go to Groq (when a key is set) with a prompt that only allows questions about Nagendran and this site.

## Files
- `bot.js`: the robot, the chat and all the answers. Load it with a normal script tag.
- `bot.module.js`: the same code as an ES module (`export { initBot }`), for Astro, Vite, React and similar.
- `bot.css`: the robot's look and animations.
- `index.html`: a demo page. Open it in a browser to try Kutty on its own.

## Add it to a plain HTML site
```html
<link rel="stylesheet" href="bot.css">
<script src="bot.js"></script>
<script>initBot();</script>
```
Links in the answers go to `#about`, `#skills`, `#experience`, `#projects` and `#contact`.

## Add it to Astro (or any bundler)
```astro
<div id="np-bot-mount" transition:persist="np-bot"></div>
<script>
  import '../styles/bot.css';
  import { initBot } from '../scripts/bot.module.js';
  initBot({
    mount: document.getElementById('np-bot-mount'),
    href: (p) => (p === 'home' ? '/' : '/' + p),
  });
</script>
```

## Colours
`bot.css` uses these CSS variables from the page: `--bg`, `--bg2`, `--ink`, `--line`, `--card`, `--gold`, `--gold-ink`, `--shadow`, `--head`, `--body`. The demo page shows values for light and dark mode. Dark mode turns on when `<html>` has the `dark` class.

## Change what Kutty says
The answers are in the `A` object near the top of `bot.js`, and the keywords that pick each answer are in the `R` list below it. Change the name "Kutty" by searching for it in `bot.js`.

## Groq fallback
1. Copy `.env.example` to `.env` and set `PUBLIC_GROQ_API_KEY` (from https://console.groq.com/keys). `PUBLIC_GROQ_MODEL` is optional.
2. Restart `npm run dev`.

If a question matches the `R` list, the local answer is used and Groq is not called. Otherwise Kutty sends it to Groq with the `SYSTEM` prompt in `bot.module.js`, which holds his resume facts and refuses off-topic questions. If there is no key or the call fails, the normal fallback message is shown.

Note: this is a static site, so the key ends up in the browser JavaScript and anyone can read it. Set a spending limit on the key, or put a small proxy (for example a Cloudflare Worker) in front of Groq and pass its URL as `groqUrl` instead of a key.
