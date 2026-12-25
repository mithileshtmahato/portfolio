PROGRAMMATIC ACADEMY — LESSON 10
================================
A standalone static GitHub Pages learning project, independent of any DSP.
Upload these FOUR website files into the same directory as your existing
programmatic-academy.html, adtech-lab.html and index.html:

  programmatic-academy.html   (replace the existing Academy page)
  academy.css                (new Academy-only styles)
  academy-content.js         (original curriculum, questions, cases, terms)
  academy.js                 (navigation, progress, quizzes and simulations)

No package install, backend, platform credentials, or external JavaScript
library needed. No changes to AdTech Lab or the other project files needed.
The existing Academy link continues to work. If your live folder differs
from /portfolio/, open the Academy from your site's existing navigation.

FEATURES
21 lessons across 5 tracks; 63 lesson quiz questions with explanations.
6 case studies; 36 searchable terms and flashcards; 7 interactive labs:
  Ecosystem flow / auction / pacing / allocation / reach / quartile QC / QA.
Final practice assessment: 21 questions, rotating selections from lesson
quizzes; at least 17 correct to pass. Not an official certification.
Pass each lesson with at least 2/3 correct, best score saved.
Case solved when correct response is submitted. Read status, scores, notes,
learned flashcards, best assessment and attempt count persist in localStorage
on this browser if available. Export a JSON record and keep it private if
notes contain sensitive information. No login, cloud sync or import.
All data and exercises are fictional. References to official resources
are for further learning; use current authorized documentation for real setup.

DEPLOY
1. Download and extract the ZIP (do not upload the ZIP itself).
2. Open github.com/mithileshtmahato/portfolio. Create lesson-10-academy.
3. Upload the four files listed above at the portfolio's existing root,
   replacing programmatic-academy.html. Do not overwrite other project files.
4. Commit, open a pull request, merge into the branch GitHub Pages deploys.
5. Open /portfolio/programmatic-academy.html after the deployment completes.
   This README is instructional; no need to upload it.

VALIDATE
- Dashboard shows 21 lessons, 5 tracks, 6 cases. Search for DV360 or pacing.
- Open a lesson, read, take quiz; two or more correct answers pass.
- Refresh: quiz progress and saved study notes persist.
- Labs: ecosystem Play/Next/Pause; auction default first price winner DSP A
  paid INR 105; simplified second price INR 90. Floor above every bid -> No fill.
- Pacing: 1,000,000 booked, 320,000 delivered, total 20, elapsed 10 -> 64% pace,
  640,000 forecast, 68,000 per remaining day, Underpacing.
- Budget: INR 500,000; 40% at INR 100 CPM and 60% at INR 200 CPM ->
  3,500,000 impressions, weighted CPM INR 142.86.
- Reach: 70,000 + 50,000 with 20,000 overlap and 300,000 impressions ->
  100,000 unique, frequency 3 (same measurement scope).
- Video: edit midpoint above first quartile -> Review funnel.
- QA: readiness button disabled until all seven checks are confirmed.
- Complete case, search glossary, flip card, mark learned.
- Final assessment: answer every question, submit, review score.
- Export progress and open JSON. Check mobile layout; existing tool links
  open in new tabs if those projects were deployed.
- Reset only if you want to erase Academy-local data (confirmation shown).

LIMITATIONS
Educational calculators simplify real auctions, measurement, pacing and deal
rules. Reported definitions and eligibility differ across platforms.
The code was checked with Node logic tests, automated mock DOM navigation
and interactive event tests; a full live browser and mobile rendering
were not available in the build environment. Verify these after deployment.
Official further-reading links live in Resources and relevant lessons.
