# BCS প্রস্তুতি

A Bengali study site for BCS and other government-job exams. Each subject has its own page and every page shares the same header menu, footer and styles.

| Subject | Status | What's inside |
|---|---|---|
| গণিত (পাটিগণিত) | ready | 21 chapters, 117 problem types, 468 practice problems with written-exam style solutions |
| বাংলা | ready | সাহিত্য by era (প্রাচীন → বাংলাদেশ পর্ব), about 130 writers in birth order, a topic-wise fact bank, and 33 ব্যাকরণ/নির্মিতি topics. Each has MCQs, written questions and memory tricks |
| বাংলাদেশ বিষয়াবলি | ready (chapter 1) | Timeline of Bengal from the ancient janapadas to Plassey and the 1765 Diwani: each event has a short story and exam pinpoints |
| English, আন্তর্জাতিক, বিজ্ঞান, ICT, মানসিক দক্ষতা | coming soon | shown in the menu as “শীঘ্রই” |

## Running it

Content is loaded with `fetch()`, so the site has to be served over HTTP. Opening `index.html` directly from disk will not load the content.

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static host works: GitHub Pages, Netlify or Cloudflare Pages. There is no build step.

## Folder structure

```
index.html                 home page (subject cards)
assets/site.css            shared design tokens, header, footer, math components
assets/core.js             shared header/menu, footer, Bengali digits, mini-markup, JSON loader
math/                      গণিত page (index.html + app.js)
math/test/                 দৈনিক টেস্ট (index.html + app.js + gen.js variant generators + test.css)
bangla/                    বাংলা page (index.html + app.js + bangla.css)
bd/                        বাংলাদেশ বিষয়াবলি page (index.html + app.js + bd.css)
english/                   English vocabulary page (index.html + app.js + english.css): decks, flashcards, spaced review, quiz
content/
  math/patiganit/          index.json + ch01..ch21.json
  math/test/               chNN.json = book problems {id, q, src, a, s[]}; index.json is generated
  bangla/
    index.json             generated summary used for the sidebar and search
    sahitya/eras.json      list of eras
    sahitya/<era>.json     one file per era: intro, tricks, items (writers/topics)
    byakaron/topics.json   grammar groups and topics
    byakaron/<topic>.json  one file per grammar topic
  english/index.json       deck list (generated)
  english/<deck>.json      words, idioms, gv, prep, foreign, oneword — items {id, w, bn, ex, exbn, syn, ant, t, cz/ca, df, or, note}
  bd/index.json            chapter list (ready flag, parts)
  bd/chNN.json             one chapter: parts → events {y, t, s (story), pts (pinpoints), imp, bcs, tbl}
tools/build-index.js       regenerates content/*/index.json after editing content
tools/build-english.py     builds content/english/ from tools/src/eng/ (adds exam tags from master_syn.json)
tools/build-test-index.py  regenerates content/math/test/index.json after editing test chapters
```

### English vocabulary

Edit the source files in `tools/src/eng/` (words_*.json, idioms.json, gv.json, prep.json, foreign.json, oneword.json; aug_*.json = English meaning + memory trick per word; relbn_*.json = Bengali meaning of synonym/antonym words), then run `python3 tools/build-english.py`. The build also scores importance (imp 0–3) from exam tags: repeats, BCS, 2018–20 papers and 2021–26 papers weigh more. Review progress (spaced repetition) is stored in the browser's localStorage (key `eng-v1`): new cards per day (default 12), intervals grow 1 → 3 → ×ease days, a wrong answer resets the card. Wrong quiz answers are added to review automatically.

### Daily math test

`math/test/` gives 10 problems per chapter per set. Book problems are served first, in an order shuffled per browser; once a chapter's book problems are used up, `gen.js` makes fresh variants with new numbers, so sets never run out. A new set starts each day after the last one is finished, and the "নতুন ১০টি" button makes another at any time. Progress is saved in the browser's localStorage (key `mtest-v1`).

### Adding a subject

1. Add it to `SUBJECTS` in `assets/core.js` with `ready: true` and its folder path.
2. Create `<subject>/index.html` (copy `bangla/index.html`) and a page script.
3. Put the subject's content under `content/<subject>/`.

### Editing content

All content is plain JSON. After adding or changing a file, run:

```bash
node tools/build-index.js
```

Text fields support a small markup: `**bold**`, `==highlight==`, `{a|b}` for fractions, `√{x}`, `^{2}` and `_{2}`. Western digits are converted to Bengali digits automatically.

Writer item shape (in `content/bangla/sahitya/<era>.json`):

```json
{ "id": "nazrul", "kind": "person", "name": "...", "b": 1899, "d": 1976, "imp": 3,
  "alias": "...", "facts": [["label", "value"]], "intro": ["..."],
  "table": { "title": "...", "head": ["..."], "rows": [["..."]] },
  "works": [{ "t": "title", "k": "type", "y": "year", "imp": 3, "n": "note", "lines": [{ "l": "line", "s": "source" }] }],
  "mcq": [{ "q": "...", "o": ["a", "b", "c", "d"], "a": 0 }],
  "wq": [{ "q": "...", "a": ["paragraph"] }], "disc": ["..."] }
```

`imp` sets the importance marker: 3 = red (asked most often), 2 = yellow, 1 = grey.

## Admin / CMS

The content lives in JSON files inside the repo, so a git-based CMS such as Decap CMS can sit on top of it without any change to the site.

---
© 2026 Bishal Guha · [bishalguha.com](https://bishalguha.com)

### Daily math test — written solutions
- Every book problem in `content/math/test/chNN.json` has `w`: a step-by-step written (লিখিত) solution using the easiest exam method (ধরি 100 / ঐকিক নিয়ম / simple equations). `s` keeps the short MCQ method, shown collapsed under it.
- Every generator in `math/test/gen.js` also returns `w` (built from the same random values, so saved sets reproduce exactly).

### বাংলাদেশ বিষয়াবলি — অধ্যায় ৩ (পাকিস্তান আমল ও মুক্তিযুদ্ধ)
- `content/bd/ch03.json`: 10 parts, 38 events. Extra event blocks rendered by `bd/app.js`: `hubs` (year-centred date infographic), `dates` (dated steps), `six`, `bars`, `org`, `card`, `firsts`, `viz` (`sectors`, `sreshtho`, `titles`).
- `content/bd/map.json`: 64-district outlines + 1971 sector data (from the bd-map project), used by the sector and Bir Sreshtho maps.
- `content/bd/ch03-quiz.json`: 120 MCQs (54 past BCS) — route `#ch03-quiz`, modes: random 20 / BCS only / all / by part; best score in localStorage `bd-quiz`.

### English — আমার কুইজ (My Quiz)
Every vocabulary card (Synonym & Antonym, Idioms, Group Verbs, Prepositions, Foreign Phrases, One-word) has a **＋ কুইজে** button, and each deck page has a bulk “add all shown” button. `#my` lists the picked words with per-word ✓/✕ counts and sets up a quiz (section, weak words only, question types, 10–50 questions or one per word). Questions come only from the picked words: English meaning, Bengali meaning, synonym, antonym, meaning → word, and fill-in-the-blank for phrases. Every picked word is asked once before any repeats, a repeated word gets a different question type, and weak words come first. Stored in localStorage (`eng-v1`: `my`, `ms`, `mq`).

### English — pronunciation
Every headword has a 🔊 button and every synonym/antonym chip is clickable; both speak the word with the browser's built-in text-to-speech (Web Speech API — no audio files, works offline once the device has an English voice). Prefers a natural en-US/en-GB voice; tapping the same word again within 4 s plays it slower. Also on flashcards, the review front and the My Quiz explanation. Hidden if the browser has no speech support.

### English — বিস্তারিত দেখুন (word detail)
Cards with an entry in `content/english/detail/<deck>.json` show a “📖 শব্দটি সম্পর্কে বিস্তারিত দেখুন” button that expands an A-to-Z section inside the card: core idea (English + Bangla), usage contexts with examples, comparison with similar words, sentence patterns and forms, word family, common mistakes, BCS/IELTS-level sentences, a 3-question self-test and a memory image. `detail/index.json` lists which ids have details (loaded at start); the deck file loads on first click. Done so far: all 🔥 most-important items in every section + ‘abandon’.
