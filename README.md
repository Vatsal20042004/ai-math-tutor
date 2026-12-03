# Point at the Line — an AI maths tutor that doesn't hand over the answer

Built for the Seekho Class 10 maths-tutor brief. A student uploads a photo of a question and their handwritten attempt. The tutor reads the attempt, finds **the first line where the thinking broke**, circles it on the student's own photo, and guides them to fix it themselves. It never prints the corrected line or the final answer.

## Walkthrough

Every screen below is the real app running offline (no API key). Run it yourself in two minutes: see [Run it](#run-it-no-api-key-needed).

### 1. Start from a photo, a sample, or typed steps
The home page explains the idea in three steps and offers sample notebooks, photo upload, typing, and two one-click demo students.

![Home page](docs/screenshots/01-home.png)

### 2. The tutor points at the exact line, and nothing more
The student's own notebook is overlaid: green ticks for lines that hold, a red circle on the first line that doesn't. A deterministic maths engine decides this, not the language model, so it cannot invent an error. The first hint is only a pointer ("look at line 2"), never the corrected line.

![Pointer on the broken line](docs/screenshots/02-pointer-on-broken-line.png)

### 3. A confused student gets a different approach, not the same hint again
**Student B (Meera)** gets it wrong twice and taps "I'm stuck". The tutor switches to *Needs support* mode, skips the abstract hints, and gives a much smaller warm-up problem, then a worked example with different numbers. A quick student (**Student A, Aarav**) fixes the line after a single nudge and is done.

![Confused learner adapts](docs/screenshots/03-confused-learner-adapts.png)

### 4. Switch language mid-session
Hints exist in English, Hindi and Kannada. A struggling learner is nudged to try their mother tongue, and the same hint is re-shown in the new language. (Hindi/Kannada copy still needs native-speaker review.)

![Hindi hints](docs/screenshots/04-hindi.png)

### 5. A session report after every solve
Hints used, wrong tries, "I'm stuck" taps, and which misconception it was. Solved sessions offer a twin problem with different numbers.

![Session report](docs/screenshots/05-solved-session-report.png)

### 6. A private mistake journal
The slips a learner keeps repeating are tallied on their own device (localStorage only, see `lib/journal.ts`; Seekho can swap in a backend).

![Mistake journal](docs/screenshots/06-home-with-mistake-journal.png)

### 7. Works on a phone
Layout, voice input and read-aloud all work at 390px wide.

<img src="docs/screenshots/07-mobile.png" alt="Mobile layout" width="300">

## Run it (no API key needed)

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # 18 tests: checker, tutor policy, answer-leak safety, secret scan
```

Out of the box it runs in **offline demo mode**: three built-in handwritten sample notebooks, typed-steps mode, and the two scripted demo students (buttons on the home page). Nothing is called over the network.

### Reading real photos (free)
1. Get a free key at <https://aistudio.google.com/apikey>.
2. `cp .env.example .env.local`, then set `LLM_PROVIDER=gemini` and `GEMINI_API_KEY=...`.
3. Restart `npm run dev`, upload a photo.

`LLM_PROVIDER=anthropic` + `ANTHROPIC_API_KEY` also works (paid). Keys are read only in server route handlers; `.env*` is git-ignored and a test scans the repo for key patterns.

## Approach (the short note)

Most AI tutors ask a model "what's wrong here?" and print a perfect solution. This one splits the job:

1. **Model = eyes only.** A vision model transcribes the handwriting into lines (+ a bounding box per line). It is told not to correct anything. The student can tap ✎ to fix a misread line, and an unreadable line is never counted as a mistake.
2. **Maths = deterministic checker** (`lib/math`). Each line is checked against the previous one with `mathjs`: polynomial roots (Durand–Kerner), linear-system solving, sample-point equivalence for expressions/proofs. The **first line that doesn't follow** is the break. A hallucinating model therefore can't accuse a correct student.
3. **Diagnosis by bug injection** (`lib/math/diagnose.ts`). We apply known bugs to the last correct line (flip a sign, `(a+b)²→a²+b²`, multiply one term of a bracket, move a term without flipping, operate on one side only, zero-product with non-zero RHS, cancel a variable factor…) and see which buggy line equals what the student wrote. That names the misconception with evidence, not a guess.
4. **Hint ladder, never repeating** (`lib/tutor/session.ts`): ① pointer at the line → ② diagnostic question → ③ a smaller problem the student answers → ④ worked example with *different numbers* → ⑤ teach-back in their own words. Hints are pre-written pedagogy (English, Hindi, Kannada), **not generated at runtime**, so the tutor cannot leak an answer; a guard (`leakGuard.ts`) and a test over every hint × sample enforce it.
5. **Adapts to confusion.** Two wrong fixes / two "I'm stuck" / two wrong mini-answers → the learner is flagged `confused`: it jumps to the smaller problem, adds encouragement, and highlights the language switch so the student can continue in Hindi or Kannada. A quick student who fixes the line after one nudge is flagged `fast` and offered a harder twin problem.
6. **A real loop.** Every rewrite re-runs the verifier on the whole chain, so a second error further down becomes the next pointer.

## Voice
Tap the mic and *say* your line — "x squared minus five x plus six equals zero" becomes `x^2 - 5x + 6 = 0` (`lib/voice.ts`, unit-tested; English plus basic Hindi/Kannada operator words). Recognition language follows the language toggle (`en-IN`, `hi-IN`, `kn-IN`). **Read aloud** speaks each tutor message in the same language. Uses the browser Web Speech API: Chrome/Edge, needs microphone permission and internet; the mic hides itself where unsupported.

## The two demo students
* **Aarav (quick)** – sample "Quadratic by factorisation": sees the pointer on line 3, fixes the sign slip, done in one nudge.
* **Meera (confused)** – sample "Linear equation with a bracket": a different slip, then the same mistake again → tutor flips to scaffolding, smaller problem (she answers wrongly) → worked example → she switches to Hindi → teach-back → fixes line 2, then lines 3 and 4.

Both are replayed by the same engine the UI uses (`lib/demo/fixtures.ts`, tested in `tests/tutor.test.ts`).

## Layout
```
app/                 Next.js UI + /api/analyze, /api/act, /api/health, /api/sample/[id]
components/          Notebook (photo overlay), Tutor (props-only, embeddable)
lib/math/            parse · solve · check (verifier) · diagnose (bug injection)
lib/tutor/           session state machine · content (3 languages) · leakGuard
lib/llm/             VisionProvider interface + Gemini, Anthropic adapters
lib/demo/            sample notebooks + scripted students
tests/               vitest
```
For Seekho: `lib/` has no Next.js dependency; `VisionProvider` is a one-method interface; `session.events` is a ready analytics stream (`misconception_detected`, `self_corrected`, `stuck_signal`, …); the misconception taxonomy in `lib/tutor/content.ts` is content authors can extend.

## Honest limitations
* Handwriting accuracy on real photos depends on the model; the editable transcription is the safety net.
* Word problems and geometry aren't parsed – the checker covers equations, quadratics, linear pairs, simplify/prove expressions.
* Hindi/Kannada copy was machine-drafted and needs native-speaker review. The teach-back answer is recorded but not graded.
* Voice recognition quality varies by browser/accent; the text box always works.

## Credits
UI polish followed the public guidance in [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) (Web Interface Guidelines), [emilkowalski/skills](https://github.com/emilkowalski/skills) (motion/press feedback) and [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (restraint for task UIs); the UI was checked in a real browser with [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli). Open-source: [Next.js](https://nextjs.org), [React](https://react.dev), [mathjs](https://mathjs.org), [Zod](https://zod.dev), [Tailwind CSS](https://tailwindcss.com), [Vitest](https://vitest.dev). All tutor logic, content and code in this repo are original, written with AI coding assistance.
