LESSON 12 — ADTECH INNOVATION HUB RESTRUCTURE
Prepared for mithileshtmahato/portfolio (GitHub Pages)

WHAT THIS IS
A patch for the existing site, not a complete replacement repository.
It is based on the public main branch snapshot c7fea88b8afa829fd11b572c278e8ab8db200058.
No live GitHub change has been made. Keep every existing asset, configuration file,
calculation engine, dependency, and all other files that are not in this package.

NEW MAIN NAVIGATION
Home | Portfolio | AdTech Lab | Academy | Search (Ctrl/Cmd + K)
Portfolio contains links to About, Experience, Skills, Certifications, new
illustrative Case Studies, Contact, and the existing Project Archive.
AdTech Lab groups the existing tools into KPI Lab, Pacing & Reporting, AdOps Toolkit,
RTB & Media Planning, SDF Builder, and Adifyx DSP.
Academy hub links to the existing academy app and DV360 deep dive. GAM and SQL/APIs
are clearly marked as planned tracks, not completed lessons.

HOW TO DEPLOY USING GITHUB IN A BROWSER
1. Open https://github.com/mithileshtmahato/portfolio.
2. Create a branch from main named restructure-innovation-hub.
   Keep your existing branch/changes separate.
3. Extract this ZIP on your computer. In GitHub, switch to the new branch.
4. Open Add file > Upload files in the repository root. Select ALL 29 FILES INSIDE
   the upload-root folder (not the folder itself) and commit them to the new branch.
   GitHub will update matching root filenames and add the new files.
5. Open the existing programmatic-academy directory in the same branch.
   Upload the dv360.html file INSIDE upload-programmatic-academy and commit it.
   The nested file must remain at programmatic-academy/dv360.html.
6. OPTIONAL: OptiMind, Adifyx and PulseBI were previously prepared but were not found
   in the public main branch snapshot. The folder optional-existing-tools contains
   their previously prepared source assets adapted to the shared menu. If you want
   those tools live now, select all 14 FILES INSIDE optional-existing-tools and
   upload them to the repository root (not a subfolder). Otherwise skip this step.
   The directory shows "Ready to deploy — not yet installed" until each HTML page
   responds successfully on the same host. An HTML response alone does not certify
   an app's dependencies or operation; test the optional app after deployment.
7. Open a pull request from restructure-innovation-hub into main.
   Review the diff. Do not merge if you have other changes you need to reconcile.
8. Merge only after reviewing. Wait for your GitHub Pages deployment to finish.
9. Visit https://mithileshtmahato.github.io/portfolio/ (or your configured custom
   domain). If needed, do a hard refresh. Test desktop and mobile.

CHECKLIST AFTER MERGE
[ ] Homepage loads and portrait appears.
[ ] Home, Portfolio, AdTech Lab, Academy work.
[ ] Portfolio pages and old projects.html still open.
[ ] Search: enter VAST, CPM, DV360, ReconcileX; click a result; Esc closes.
[ ] Ctrl/Cmd+K opens search.
[ ] AdTech Lab search filters cards and categories.
[ ] Open each existing tool, run its synthetic demo, check its exports.
[ ] Academy lesson, assessments, progress, and deep dive work.
[ ] Phone menu opens and closes. No horizontal overflow on hub pages.
[ ] If optional tools uploaded, confirm all three tool links open and demos work.

NOTES / BOUNDARIES
- Existing tool interfaces, calculation scripts, reporting and storage logic remain
  unchanged. The shared navigation and new hub pages use a consistent design;
  individual legacy tools retain their distinct local visual styles.
- Reorganized homepage uses campaign counts already on the public existing homepage.
  New case studies are clearly marked synthetic exercises, not real employer outcomes.
- Existing public career/experience details are not updated by this patch.
- The existing CreativeCheck backend is not changed or deployed. Remote services
  and external CDN dependencies are still subject to your own setup and access.
- All files use relative site-base-safe paths. Root dv360.html had a parent base path;
  this has been corrected to ./, and the nested DV360 page keeps its ../ base.
- The 404 page, original assets, core site CSS/JS, existing tool engines and GitHub
  configuration remain untouched.
- New/reworked pages are responsive by CSS. Browser-level local rendering could not
  be completed in this environment because the installed Chromium launcher had no
  executable. Static links, JS syntax, mock-DOM interactions and verified Academy
  route IDs passed. Please carry out the deployment checklist, particularly mobile
  rendering and live tool functionality, before declaring the lesson complete.
- ZIP contains no private campaign files, API keys or credentials.

ROLLBACK
Use GitHub's Revert action on the merge pull request to revert the patch, or restore
files from the previous main commit. Do not delete your existing repository.
