# Groq proxy for Kutty (Cloudflare Worker)

The chatbot sends questions it can't answer itself to this Worker. The Worker adds the Groq key and the system prompt, then calls Groq. The key stays in Cloudflare and never reaches the browser.

The free Workers plan is enough. No credit card is needed.

## 1. Get a Groq key
1. Sign in at https://console.groq.com.
2. Go to **API Keys** and select **Create API Key**.
3. Copy the key (it starts with `gsk_`). Keep it private.

## 2. Create the Worker
1. Sign up or sign in at https://dash.cloudflare.com.
2. In the side menu, open **Workers & Pages** (under Compute), then select **Create** and then **Create Worker**.
3. Name it, for example `kutty-groq`, and select **Deploy**. This deploys a "Hello World" Worker.
4. Select **Edit code**. Delete everything in `worker.js`, paste in all of [`groq-proxy.js`](groq-proxy.js), and select **Deploy**.

## 3. Add the settings
On the Worker's page, open **Settings**, then **Variables and Secrets**, and add these:

| Type   | Name              | Value |
|--------|-------------------|-------|
| Secret | `GROQ_API_KEY`    | your `gsk_...` key |
| Text   | `ALLOWED_ORIGINS` | your live site and local dev, comma-separated, e.g. `https://nagendran05.github.io,http://localhost:4321` |
| Text   | `GROQ_MODEL`      | optional, e.g. `openai/gpt-oss-120b` |

`ALLOWED_ORIGINS` must match the address bar exactly: `https://`, no trailing `/`, no path. Requests from any other site are refused.

Save, then deploy again if the dashboard asks.

## 4. Connect the website
Copy the Worker's URL from its page (like `https://kutty-groq.<your-name>.workers.dev`).

- **Local:** in the project's `.env`, set
  `PUBLIC_GROQ_PROXY_URL=https://kutty-groq.<your-name>.workers.dev`
  and restart `npm run dev`.
- **Live site (Vercel):**
  1. Open the project on https://vercel.com, then **Settings** → **Environment Variables**.
  2. Add the key `PUBLIC_GROQ_PROXY_URL` with the Worker URL as its value, for **Production** (and **Preview** if you want it there too). Save. This URL is not a secret.
  3. Go to **Deployments**, open the menu (⋯) on the latest deployment and select **Redeploy**. Astro reads the variable while it builds, so the site only gets it after a new build.
  4. In the Worker's `ALLOWED_ORIGINS`, include the live address, e.g. `https://your-project.vercel.app`, and your own domain if you added one. Preview deployments get their own changing URLs, so Kutty falls back to built-in answers there unless you add them.

## 5. Check it
Open the site, open Kutty and ask something the built-in answers don't cover, such as "What is AgroAssist's tech stack?". Then ask something off-topic, such as "What is the capital of France?". Kutty should refuse that one.

If you only get the "I'm a small robot…" fallback, open the browser DevTools, go to **Network**, and check the request to `workers.dev`:
- **403:** the site's address is missing from `ALLOWED_ORIGINS`.
- **500:** `GROQ_API_KEY` is not set.
- **502:** Groq refused the request: a wrong key, a model that no longer exists, or the free rate limit.

## Keep the facts in step
The system prompt in `groq-proxy.js` is the one used when going through the Worker. When Kutty's facts change, update `SYSTEM` in `src/scripts/bot.module.js` and paste the new `groq-proxy.js` into the Worker.
