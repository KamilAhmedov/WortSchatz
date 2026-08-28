<div align="center">

# 📘 WortSchatz

**A self-hosted German vocabulary trainer with spaced repetition, AI assistance and a trilingual interface.**

Your words, your database, your API keys. Nothing is shared with anyone.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![UI: TR · AZ · DE](https://img.shields.io/badge/UI-TR%20%C2%B7%20AZ%20%C2%B7%20DE-orange)](#-multi-language-interface)

**English** · [Türkçe](README.tr.md) · [Azərbaycanca](README.az.md) · [Deutsch](README.de.md)

</div>

---

## What is this?

WortSchatz is a personal German vocabulary trainer. You add words, it decides when you should
see them again, and it helps you practise them in different ways. Optionally, you can plug in
your own AI provider to auto-fill new words, write short stories from your own vocabulary, run
translation exercises, and chat with a German tutor.

It is **not** a SaaS. There is no central server, no shared account system, no telemetry. You
create your own Supabase project, run one SQL file, and the app is yours. Every learner's data
is isolated at the database level by Row Level Security.

> [!NOTE]
> Registration is intentionally closed by default. You create accounts from the Supabase
> dashboard — see [Accounts & user management](#-accounts--user-management). This is the safest
> setup for a personal or small-group installation.

---

## 📑 Table of contents

- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech stack](#-tech-stack)
- [Getting started](#-getting-started)
- [Accounts & user management](#-accounts--user-management)
- [AI features — bring your own key](#-ai-features--bring-your-own-key)
- [Deploying](#-deploying)
- [Free tier limits](#-free-tier-limits-and-how-to-stay-inside-them)
- [Security notes](#-security-notes)
- [Known behaviour](#-known-behaviour)
- [Multi-language interface](#-multi-language-interface)
- [Project structure](#-project-structure)
- [Roadmap](#-roadmap)
- [License](#-license)

---

## ✨ Features

The app is organised as **seven screens** plus an **assistant** that is reachable from
anywhere. This section walks through what each one is for.

### 🔁 Review — the core loop

The screen you open every day. It shows only the words that are actually due, one card at a
time.

Tap the card to flip it. On the front you see the German word with its article colour-coded
(`der` blue, `die` red, `das` green); on the back the meaning, the grammar note (plural,
Partizip II, case requirements) and an example sentence. A speaker button reads the word aloud
in German.

You then grade yourself on four levels — **Hard · Made me think · Knew it · Too easy** — and the
scheduler decides when the word comes back. This is a classic SM-2 spaced-repetition algorithm:
each word carries its own interval and ease factor, correct answers push it further out,
mistakes pull it back in. Intervals grow gradually and stop at 60 days so nothing disappears
from rotation forever.

Two extras: a switch that decides whether the **German word or the meaning** is on the front
(useful for practising recall in both directions), and a panel listing what is still left in
today's stack — tap any word there to pull it to the front of the queue.

### 📋 Word list — your dictionary

Everything you have ever added, in one place. Desktop gets a table, mobile gets cards; both show
the article, word, meaning, tags, learning percentage and next review date.

- **Search that forgives typos.** It tolerates misspellings and normalises umlauts (`ö` ↔ `oe`),
  `ß`, and Turkish/Azerbaijani letters, so `pencere`, `Pençere` and `fenster` all find the right
  row. If nothing matches exactly, it says so and shows the closest results instead of an empty
  page.
- **Filters and sorting** by article, category and progress — newest, oldest, A→Z, least
  learned, most mistakes.
- **Edit anything inline**, including the raw SRS values (interval and next review date) if you
  want to reschedule a word by hand.
- **One-click actions:** mark a word as fully learned, or delete it (with a confirmation step).
- **Long example sentences** open in a small draggable window you can move around and copy from.
- **Export** the list to Excel or PDF: choose the columns, the category, page orientation and a
  colour theme. Both the document contents and the file name follow the interface language.
- **Pagination** with 20 / 50 / 100 rows per page, remembered between visits.

### ➕ Add word — one word at a time, or let the AI do it

A short three-step form: the German word, then its meaning and article, then the optional
details (example sentence, grammar note, category tags).

If you have an AI key, the **fill with AI** button completes everything from the word alone —
article, the main meanings in order of importance, an example sentence and a compact grammar
note. You choose which language the meaning is written in, independently of the interface
language. Nothing is saved until you have looked it over.

The form also **warns you when a word is already in your list**, showing the existing entry so
you do not silently create a duplicate.

### 🎮 Practice — five ways to drill

A game area separate from the review schedule; use it when you want extra repetitions without
disturbing the SRS plan.

| Mode | What you do |
|------|-------------|
| **Mixed** | Alternates between guessing the article and writing the German word. |
| **Time attack** | 60 seconds on the clock, as many articles as you can get right. |
| **Multiple choice** | Pick the correct meaning out of four. |
| **Matching** | Connect German words to their meanings, five pairs at a time. |
| **AI practice** | Translate given sentences into German and have them graded. |

Before each round you pick **how many** words and **which** ones: completely random, least
progressed, most mistakes, never studied, or longest not repeated. You score points, build a
combo streak for consecutive correct answers, and see a result screen at the end — your best
score and longest streak are stored per mode.

The **AI practice** mode is the most involved one. It writes example sentences around your own
vocabulary at the CEFR level you choose, shows the sentence in your language with a word-by-word
mapping on hover, and then checks your German translation. Two things make it practical:

- **Layered hints.** Beyond the model's own tips, the app derives free ones from the sentence
  itself: how many words it has, then a first-letter mask (`D·· F······ i·· o·····`), then the
  opening words.
- **Instant self-check.** Compare your answer to the target word by word without calling the
  model at all — correct, only-capitalisation, missing or extra, each colour-coded. It is
  immediate and costs no API quota.

### 📈 Progress — your daily dashboard

The "where am I today" screen. At the top, a panel tells you how many words are due and takes
you straight to the review, or congratulates you when the day is done. Next to it, a ring shows
what share of your vocabulary is already learned.

Below that: your **study streak**, today's activity, and how many words are waiting; then four
cards splitting your vocabulary into total / learned / in progress / new.

This screen also hosts the **story of the day** — an optional AI feature that writes a short
German text using *your* words. You choose the CEFR level (A1–C1), one of 14 genres (everyday
scene, dialogue, funny, mystery, adventure, news, letter, diary entry, interview, recipe, fairy
tale, science fiction, review, how-to), the length, and which words to draw from. The story can
be read aloud, translated into the language you pick, and can come with a small glossary of its
harder words.

Finally, the categories you use most and the words you get wrong most often.

### 📊 Statistics — the detailed view

Where the numbers live, in seven panels:

- Summary: total words, how many are learned, study streak, today's activity.
- **Learning status** — a donut of learned / in progress / new.
- **Article distribution** — how your vocabulary splits across `der`, `die`, `das`.
- **7-day forecast** — how many reviews each of the coming days will bring, so nothing catches
  you by surprise.
- **Category mastery** — a progress bar per category.
- **30-day activity** — reviews and practice questions over the last month.
- **Personal records** — best score and longest streak per practice mode, with Rookie / Master /
  Legend badges.

At the bottom there is a **report card for a single word**: search for it and see how many times
you have met it, how often you got it wrong, its learning percentage and a difficulty index that
rises when you struggle and falls when you get it right.

### ⚙️ Settings

Two tabs.

**API keys** — one field per service (Groq, Gemini, ElevenLabs), masked by default with a
show/hide toggle, a status badge saying whether a key is set, and a direct link to where you get
one. The ElevenLabs field has a **test button** that speaks a sample sentence so you can verify
the key on the spot.

**AI** — assign a provider *and* model to each AI task separately: adding words, the story of
the day, AI practice and the chat assistant. Every model card shows an estimated **strength** and
**speed** and marks the strongest model available, so you can put a capable model on grammar
explanations and a fast one on everyday work. Changes take effect immediately.

### 💬 Assistant — on every screen

A chat bubble in the corner, available while you are doing anything else. It knows your
vocabulary, so you can ask about your own words.

Quick-action buttons cover the common requests: add a word, correct my sentence, explain a word,
a grammar question, conversation practice, my difficult words, quiz me, example sentences. You
can also just type freely.

When you ask it to add a word, it does not write to your list directly — it fills in a card you
can edit and confirm first. Its **reply language is its own setting**, so you can read
explanations in Turkish while the German examples stay German. You can also switch its provider
and model here without leaving the conversation.

### Across the whole app

- **Three interface languages** — Turkish, Azerbaijani and German — switchable from the
  navigation bar at any moment, with the choice remembered.
- **Instant sync.** Your word list is loaded once, shared by every screen and kept up to date
  through Supabase Realtime. Switching tabs re-downloads nothing; an edit in one place shows up
  everywhere at once.
- **Works on the phone.** The layout adapts down to small screens: a bottom navigation bar,
  card-based lists, a full-screen assistant, and finger-sized answer buttons.
- **Speech.** German pronunciation via ElevenLabs when a key is present, and the browser's own
  German voice as an automatic fallback.
- **Your data stays yours.** Every row belongs to one account and the database itself refuses to
  return anyone else's — see [Security notes](#-security-notes).

---

## 📸 Screenshots

<div align="center">

| Review | Word list |
|:--:|:--:|
| <img src="docs/screenshots/review.png" width="400" alt="Review cards"> | <img src="docs/screenshots/list.png" width="400" alt="Word list"> |

| Practice | Progress |
|:--:|:--:|
| <img src="docs/screenshots/practice.png" width="400" alt="Practice modes"> | <img src="docs/screenshots/progress.png" width="400" alt="Progress page"> |

</div>

> Screenshots live in `docs/screenshots/`. If you fork this project, replace them with your own.

---

## 🧱 Tech stack

| Layer | Choice |
|-------|--------|
| UI | React 18 + Vite, plain CSS with design tokens |
| Backend | Supabase (Postgres, Auth, Row Level Security, Realtime) |
| Charts | Recharts |
| Export | ExcelJS, jsPDF |
| AI | Google Gemini and/or Groq — user-supplied keys, called directly from the browser |
| Speech | ElevenLabs (optional), with Web Speech API fallback |

No backend of your own to write, deploy or patch. The database enforces the security rules.

---

## 🚀 Getting started

This guide assumes **no prior experience**. Every step says exactly what to click and what to
type. Take your time — the whole thing takes about 15 minutes.

There are two parts:

1. **Create your database** (steps 1–3) — everyone has to do this.
2. **Run the app** (step 4) — choose *either* the online route (no programs to install) *or*
   the on-your-computer route.

---

### Step 1 · Create a free Supabase project

Supabase is the service that will store your words. The free plan is enough.

1. Go to **[supabase.com](https://supabase.com)** and click **Start your project**. Sign in with
   GitHub or with an e-mail address.
2. Once you are inside, click the green **New project** button.
3. Fill in the form:
   - **Name** — anything, for example `wortschatz`.
   - **Database Password** — click *Generate a password* and then **copy it into a text file and
     save it**. You will not be shown it again. (You will not need it for this app, but losing it
     is annoying later.)
   - **Region** — pick the one closest to where you live. This makes the app faster.
4. Click **Create new project** and wait about a minute while it is being prepared.

---

### Step 2 · Create the tables

Right now your database is empty. This step creates everything the app needs, and it is a single
copy-paste.

1. In the left sidebar of your project click **SQL Editor** (icon that looks like a database).
2. Click **New query** at the top.
3. Now open the file **[`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)**
   from this repository. On GitHub, click the file, then click the **Raw** button (or the copy
   icon) to see the plain text, and select everything (`Ctrl+A` on Windows, `Cmd+A` on Mac) and
   copy it (`Ctrl+C` / `Cmd+C`).
4. Go back to the Supabase SQL Editor, click inside the big empty box and paste (`Ctrl+V` /
   `Cmd+V`).
5. Click the green **Run** button (bottom right, or press `Ctrl+Enter`).

You should see **Success. No rows returned**. That is correct — this command creates tables, it
does not return data.

> [!NOTE]
> This file creates the three tables, the security rules that keep every user's words private,
> and the live-update settings. Running it twice does no harm.

---

### Step 3 · Copy your two connection values

The app needs to know *where* your database is and *how* to talk to it. These are two pieces of
text you will paste in later.

1. In the left sidebar click the **gear icon (Settings)** at the bottom.
2. Open **API Keys**.
3. On the **API Keys** tab, find the **Publishable key**. It starts with `sb_publishable_…`.
   Click the copy icon next to it and paste it somewhere temporarily (a text file).
   - If the page shows no key yet, click **Create new API keys** first.
   - If your project is older and only offers **Legacy API Keys**, open that tab and copy the
     **`anon`** key instead. It starts with `eyJ…`. Both work.
4. You also need your **Project URL**. Click **Connect** at the top of the dashboard; the URL
   looks like `https://abcdefghijklmnop.supabase.co`. Copy it as well.

> [!IMPORTANT]
> On the same page you will see a **Secret key** (`sb_secret_…`) or a **`service_role`** key.
> **Never use those here** and never share them. They give complete access to your database and
> ignore all security rules. Only the **publishable / anon** key belongs in this app — it is
> designed to be visible in a website.

---

### Step 4 · Run the app

Now pick one of the two routes.

<details open>
<summary><b>Route A — Put it online, without installing anything (recommended for beginners)</b></summary>

<br>

You will not need a terminal, Node.js, or any program. Everything happens in the browser.

**A1. Get the code into your own GitHub account**

- If you are reading this on GitHub, click the **Fork** button at the top right and confirm.
  You now have your own copy.
- (If you downloaded the code as a ZIP instead, see
  [Uploading the project to GitHub](#uploading-the-project-to-github) further below.)

**A2. Connect it to Vercel**

1. Go to **[vercel.com](https://vercel.com)** and sign up with your GitHub account.
2. Click **Add New…** → **Project**.
3. Find your `WortSchatz` repository in the list and click **Import**.
4. Vercel recognises the project automatically. **Do not change** the build settings.

**A3. Paste your two values**

Still on the import screen, open the **Environment Variables** section and add two entries:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | the Project URL you copied in step 3 |
| `VITE_SUPABASE_ANON_KEY` | the publishable / anon key you copied in step 3 |

Type the name on the left, paste the value on the right, and click **Add** for each one.

**A4. Deploy**

Click **Deploy** and wait one to two minutes. Vercel gives you an address like
`https://wortschatz-yourname.vercel.app`. Open it — you should see the login screen.

Now go to [Accounts & user management](#-accounts--user-management) to create your account.

> [!TIP]
> If you later change one of the two values, you must **redeploy** for it to take effect:
> Vercel → your project → **Deployments** → the ⋯ menu on the newest one → **Redeploy**.

</details>

<details>
<summary><b>Route B — Run it on your own computer</b></summary>

<br>

Choose this if you want to develop, or just prefer running it locally.

**B1. Install Node.js**

Node.js is the tool that runs the project.

1. Go to **[nodejs.org](https://nodejs.org)** and download the version marked **LTS**.
2. Open the downloaded file and click Next/Continue through the installer, accepting the
   defaults.
3. Restart your computer if the installer asks you to.

**B2. Download the project**

On the GitHub page of this project, click the green **Code** button → **Download ZIP**. Then
right-click the downloaded file and choose **Extract All** (Windows) or double-click it (Mac).
You now have a folder called something like `WortSchatz`.

Move that folder somewhere easy to find, for example your Desktop.

**B3. Open a terminal *inside that folder***

This is the part that trips people up, so here it is precisely.

*On Windows:*
1. Open the project folder in File Explorer so you can see `package.json` inside it.
2. Click once in the **address bar** at the top (where the folder path is written) — the path
   becomes editable and highlighted.
3. Type `cmd` and press **Enter**.
4. A black window opens, already pointing at your folder.

*On macOS:*
1. Open **Terminal** (press `Cmd+Space`, type `Terminal`, press Enter).
2. Type `cd ` (with a space after `cd`), then drag the project folder from Finder into the
   Terminal window — the path is inserted automatically. Press **Enter**.

You now have a text window where you can type commands. You type a line and press Enter; the
computer answers below it.

**B4. Create your settings file**

The project contains a template called `.env.example`. You need a copy of it named exactly
`.env`, filled in with your two values.

The easiest way is to let the terminal make the copy. In the window you just opened, type:

*Windows:*
```
copy .env.example .env
```

*macOS / Linux:*
```
cp .env.example .env
```

Press Enter. Now open the new `.env` file in a text editor:

*Windows:*
```
notepad .env
```

*macOS:*
```
open -e .env
```

The file opens with placeholder lines. Replace the placeholder after each `=` with the real
value you copied in step 3, so that it ends up looking like this:

```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_AbCdEf123456...
```

Rules that matter:
- No spaces around the `=`.
- No quotation marks around the values.
- Do not rename `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY`.

Save the file (`Ctrl+S` / `Cmd+S`) and close the editor.

**B5. Install and start**

Back in the terminal, type this and press Enter:

```
npm install
```

This downloads the libraries the project uses. It takes one or two minutes and prints a lot of
text — that is normal. Wait until you get your prompt back.

Then type:

```
npm run dev
```

You will see something like:

```
  ➜  Local:   http://localhost:5173/
```

Open that address in your browser. The login screen appears.

To stop the app, click the terminal window and press `Ctrl+C`. To start it again later, open the
terminal in the folder as in B3 and run `npm run dev` again — you only do `npm install` once.

</details>

---

### If something goes wrong

| What you see | What it means | Fix |
|--------------|---------------|-----|
| White page, console says *Supabase ayarlari eksik* | The two values were not found | Check `.env` exists, has both lines, no quotes; then restart `npm run dev`. On Vercel, check the Environment Variables and redeploy. |
| `'npm' is not recognized` / `command not found: npm` | Node.js is not installed, or the terminal was open before installing | Install Node.js (B1), then close and reopen the terminal. |
| Login fails with *Invalid login credentials* | The account does not exist yet | Create it in Supabase — see [Accounts & user management](#-accounts--user-management). |
| Login page loads but nothing else works | The SQL from step 2 was not run, or failed | Re-run step 2 and look for a red error message. |
| Worked before, now nothing loads | A free Supabase project pauses after a week of inactivity | Open the Supabase dashboard and restore the project. |

---

## 👥 Accounts & user management

This app has **no "Sign up" button on purpose**. Someone who finds your address cannot create an
account — you create every account yourself. That is what makes a public installation safe.

Everything on this page happens in the **Supabase dashboard**, which is the website where you
created your database in step 1. To get there:

1. Open **[supabase.com/dashboard](https://supabase.com/dashboard)** and sign in.
2. Click your project (the one you named in step 1).

You are now looking at the control panel for your own database. The menu on the left is what the
instructions below refer to.

---

### Create your first account

You need to do this once before you can log in at all.

1. In the left sidebar click **Authentication** (a person icon).
2. Inside it, choose **Users**.
3. Click **Add user** at the top right, then **Create new user**.
4. A small window appears:
   - **Email address** — the address you will log in with. It does not have to be real, but you
     must remember it exactly.
   - **Password** — at least 6 characters. Write it down.
   - **Auto Confirm User** — **turn this on.** Without it, Supabase waits for the user to click a
     confirmation link in an e-mail, and your login will be rejected.
5. Click **Create user**.

Now open your app and log in with that e-mail and password. From this moment on, everything you
add belongs to that account.

---

### Close the door completely

The app has no registration form, so nobody can register through the interface. To block it at
the database level too — worth doing, it takes ten seconds:

1. Left sidebar → **Authentication**.
2. Open **Sign In / Providers**.
3. Find the setting **Allow new users to sign up** and switch it **off**.

With this off, only the accounts you created by hand can ever sign in.

---

### Give someone else an account

Repeat the *Create your first account* steps with their e-mail address, then send them:

- the address of your app,
- the e-mail and password you chose for them.

Tell them to change nothing else. Each person sees **only their own** words, statistics and
records — they cannot see yours and you cannot see theirs. This separation is enforced by the
database itself, not by the app screen, so it holds even if someone tampers with the website
code.

Each person also enters their **own AI keys** in the app's Settings page; keys are not shared
between accounts.

---

### Change a password, or remove someone

Left sidebar → **Authentication** → **Users**. Find the row, and open the menu at the end of it
(the **⋯** button):

- **Reset password** — you type a new password for them directly.
- **Send password recovery** — e-mails them a reset link. This only works if you have set up
  e-mail sending in Supabase; for a small private installation, *Reset password* is simpler.
- **Delete user** — removes the account **and everything it owns**: all of that person's words,
  statistics and records. This cannot be undone.

---

### How the separation works

Every word, every daily statistic and every high score is stamped with the ID of the account
that created it. The database has a rule saying: *return this row only if it belongs to the
account making the request.*

There is no "show me everything" path and no administrator override inside the app. Even if
someone opened the browser console and rewrote the front-end code, the database would still
answer with nothing.

---

## 🤖 AI features — bring your own key

AI is entirely optional. Without any key the app is a complete vocabulary trainer; the AI
buttons simply report that a key is missing.

**Keys are never stored in this repository, in the build, or on any server.** Each user types
their own key into the app's **Settings** page and it is saved in that browser's local storage
only.

### Which provider, which task

Settings → **AI** lets you assign a provider and model to each task independently:

| Task | What it does |
|------|--------------|
| Add word | Fills article, meanings, example sentence, grammar note |
| Story of the day | Writes the German text and its translation |
| AI practice | Builds the exercise sentences and grades your answers |
| Chat assistant | Answers your questions |

Each model card shows an estimated **strength** and **speed**, and marks the strongest available
model, so you can put a capable model on grammar explanations and a fast one on everyday work.

If the provider you picked has no key, the app automatically falls back to the other one instead
of failing.

### Where to get keys

| Provider | Used for | Get a key |
|----------|----------|-----------|
| **Google Gemini** | All AI tasks | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |
| **Groq** | All AI tasks | [console.groq.com/keys](https://console.groq.com/keys) |
| **ElevenLabs** | Natural voice (optional) | [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys) |

All three offer free tiers. Their limits change often, so check the provider's own pricing page
rather than trusting a number written here. Practical advice:

- Free AI quotas are usually **per minute** and **per day**. If you hit one, the app tells you
  so explicitly — wait a moment or switch to a lighter model in Settings.
- The **story** and **AI practice** modes are the most token-hungry. Choosing fewer words per
  story, or a shorter length, reduces usage a lot.
- The **self-check** button in AI practice costs nothing — it compares your sentence locally.

---

## 🌍 Deploying

The app is a static site, so any static host works. [Vercel](https://vercel.com) is the easiest.

### Vercel

1. Push this project to your own GitHub repository.
2. On Vercel, click **Add New… → Project** and import that repository.
3. Vercel detects Vite automatically (build `npm run build`, output `dist`).
4. Before deploying, open **Environment Variables** and add the same two values from your
   `.env`: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Click **Deploy**.

> [!TIP]
> Environment variables are read **at build time**. If you change one later, redeploy for it to
> take effect.

Vercel's free **Hobby** plan is intended for non-commercial projects and includes 100 GB of data
transfer per month — far more than a personal vocabulary app will use.

### Other hosts

Any host that can serve a folder of static files works: Netlify, Cloudflare Pages, GitHub Pages,
or your own nginx. Build with `npm run build` and serve the `dist/` folder. Make sure unknown
paths fall back to `index.html`.

### Uploading the project to GitHub

If you downloaded the code as a ZIP instead of forking it, you can still publish it without ever
using a terminal:

1. Go to **[github.com/new](https://github.com/new)** (sign in first).
2. **Repository name:** `WortSchatz`. Choose **Public** or **Private** — both work with Vercel.
   Leave every checkbox unticked (do **not** add a README or .gitignore; the project already has
   them).
3. Click **Create repository**.
4. On the next page click the link **uploading an existing file**.
5. Open your project folder on your computer and select everything inside it — the folders
   (`src`, `public`, `supabase`, `scripts`, `docs`) *and* the loose files
   (`package.json`, `index.html`, `README.md`, …). Drag them all into the browser window.
6. Wait until every file appears in the list, write a short message such as `first upload`, and
   click **Commit changes**.

> [!CAUTION]
> The web uploader **ignores `.gitignore`**. Before dragging, make sure the folder does *not*
> contain `.env`, `node_modules` or `dist`. If it does, delete or move them first — a `.env`
> uploaded here would publish your database key to the whole internet.

Your README appears automatically on the repository's front page; there is nothing to enable.
GitHub always renders the file named `README.md` from the top folder.

---

## 📊 Free tier limits, and how to stay inside them

**Supabase Free** (verified against Supabase's pricing page):

| Resource | Free plan |
|----------|-----------|
| Database size | 500 MB |
| Egress (data out) | 5 GB / month |
| Monthly active users | 50,000 |
| API requests | Unlimited |
| File storage | 1 GB |
| Active projects | 2 |

> [!WARNING]
> **Free projects are paused after one week of inactivity.** If you stop using the app for a
> week, the project is paused and the app will not load until you open the Supabase dashboard
> and restore it. Nothing is lost — but if you rely on the app daily, either open it regularly
> or upgrade.

In practice this is very hard to exceed:

- A vocabulary of ~1,200 words is well under **1 MB** in the database.
- The app keeps a **single shared copy** of your word list in memory and refreshes it through
  Realtime, so switching tabs does not re-download anything. Loading the full list of ~1,200
  words costs roughly **140 KB** gzipped, which means thousands of full loads before you
  approach the 5 GB egress limit.
- Daily statistics are one small row per day — a year of use is a few tens of kilobytes. Do not
  delete them: the study streak walks back through them.

---

## 🔐 Security notes

- **Row Level Security is on for every table.** A logged-out request reads nothing; a logged-in
  request only ever sees its own rows. This is enforced by Postgres, not by the UI.
- **The publishable / `anon` key is meant to be public.** It identifies the app, not the user.
  On its own it grants no access to anyone's data.
- **Never put the secret / `service_role` key in this project.** It bypasses RLS completely.
  Anything that needs it belongs in a server-side component, which this project does not have.
- **AI keys stay in the browser.** They are written to local storage on the user's own machine
  and are sent only to that provider's API. They are not in the repository or the build.
- **`.env` is git-ignored** and `.env.example` contains placeholders only.
- If you fork this project and publish it, double-check that you never committed a real `.env`.
  Uploading files through GitHub's web interface **ignores `.gitignore`** — only upload files
  you have actually checked.

---

## 🗓️ Known behaviour

**The learning day follows your device's clock.** When you review a word, the app records the
date from the device you are using. That is what most people want: your day rolls over at your
own local midnight, wherever you live, with no configuration.

The trade-off: if you use the same account on devices in different time zones, or you travel
across one, a session can land on the neighbouring day and briefly affect your streak. Your
words and schedule are unaffected — only the daily counter. Making the day boundary a per-user
setting is on the roadmap.

---

## 🌐 Multi-language interface

The interface ships in **Turkish, Azerbaijani and German**, switchable from the navigation bar
at any time. The choice is remembered.

Three things are deliberately *separate* from the interface language, because they are content,
not chrome:

- the language a **new word's meaning** is written in (Turkish / Azerbaijani / English),
- the language the **story translation** uses (Turkish / Azerbaijani / English),
- the language the **chat assistant replies** in.

German is not offered for word meanings — a German definition of a German word is not what a
learner wants there. In the assistant it *is* offered, for full immersion.

### Adding a language

1. Copy `src/i18n/az.js` to `src/i18n/<code>.js` and translate the values.
2. Register it in `src/i18n/index.jsx` (`DILLER` and `SOZLUKLER`).
3. Run the checker:

```bash
node scripts/dil-yoxla.cjs
```

It reports any key that is missing from a dictionary, used in code but absent from the
dictionaries, or defined but never used. All three must be clean.

---

## 🧩 Project structure

```
src/
├── components/     One component + CSS pair per screen
├── i18n/           Language dictionaries (flat key → text) and the provider
├── lib/
│   ├── aiClient.js   Shared Gemini/Groq layer: JSON mode, error translation
│   ├── aiTasks.js    Which provider/model handles which AI task
│   ├── apiKeys.js    Safe local-storage access for user API keys
│   ├── db.js         Supabase queries and mutations
│   └── store.js      Shared word cache + Realtime subscription
└── utils/          SRS algorithm, search, export, speech, prompts

supabase/migrations/   One SQL file that builds the whole schema
scripts/dil-yoxla.cjs  Translation completeness checker
```

---

## 🗺️ Roadmap

- [ ] Admin panel: user management and a registration on/off switch from inside the app
      (requires a server-side component so the secret key never reaches the browser)
- [ ] Per-user time zone setting for the day boundary
- [ ] More interface languages
- [ ] Import from CSV / Anki

---

## 📄 License

[MIT](LICENSE) — do what you like, no warranty.
