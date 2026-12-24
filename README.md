# Mithilesh Kumar Mahato – Portfolio

Static multi-page site. No build step.

| Page | File |
|---|---|
| Home | index.html |
| About | about.html |
| Experience | experience.html |
| Skills | skills.html |
| Projects & analytics | projects.html |
| NOVA dashboard | dashboard.html |
| Programmatic KPI Lab | kpi-lab.html |
| Certifications | certifications.html |
| Contact | contact.html |

Shared files: styles.css, site.js (menu, reveal, contact form, resume check), kpi-lab.js, live-dash.js, assets/.

## Edit later
- Resume: add `assets/Mithilesh_Kumar_Mahato_Resume.pdf`; the Download Resume button appears on the Contact page automatically.
- Search the HTML for `EDIT-UPWORK`, `EDIT-TECHM` and `VERIFY` comments.
- HTML/CSS certificate: add a card to certifications.html when you have its credential URL.

## Deploy
Netlify: drag the folder to app.netlify.com/drop. Vercel: import the repo, framework "Other". GitHub Pages: Settings > Pages > Deploy from a branch > main / root.

## Ad-ops tools (added)
| Tool | Page | Runs in |
|---|---|---|
| Pacing Tracker – line item level | pacing-tracker.html | browser |
| CampaignFlow – pacing | campaign-pacing.html | browser |
| ReportPilot – reporting | automated-reporting.html | browser (files never uploaded) |
| LaunchGuard – campaign QA | campaign-qa.html | browser (+ backend for live URL checks) |
| CreativeCheck – video QC | creative-qc.html | **needs the backend** in `creativecheck-backend.zip` |

Libraries are included in `vendor/` (Chart.js, SheetJS, jsPDF), so no CDN is needed for the tools.
For CreativeCheck: deploy the backend (see its README) and set `window.CC_API` in `config.js`.

## KPI Lab upgrade and Programmatic Academy (added)
- `kpi-lab.html`: Fixed CPM & PG Deal calculator, the original featured calculators (status logic unchanged) and a formula library (categories A–H) with search, bookmarks and a currency selector.
- `programmatic-academy.html` and `programmatic-academy/dv360.html`: interactive learning modules with quizzes. The DV360 page uses `<base href="../">`, so keep the folder structure.
- Files: `kpi-fixed.js`, `kpi-library.js`, `academy.js`, `academy.css`, `academy-core.js`, `academy-dv360.js`.
