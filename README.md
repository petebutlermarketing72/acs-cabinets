# ACS Cabinets & Shopfitting: website questionnaire

A one-page questionnaire for Andy Yeates (ACS Cabinets & Shopfitting, Burleigh Heads QLD) to fill in before I build his website. Plain HTML, CSS and vanilla JS. No build step. Submissions go to Netlify Forms.

## Files

| File | What it does |
|---|---|
| `index.html` | The questionnaire. The whole Netlify form lives in this static HTML so Netlify can detect it at deploy time. |
| `styles.css` | All styles (mobile first). |
| `questionnaire.js` | Step-by-step navigation, autosave to localStorage, show/hide follow-up boxes, logo size check. |
| `thanks.html` | Thank-you page. The form posts here, and it clears Andy's saved answers. |
| `favicon.svg`, `img/`, `fonts/` | Summit Up Digital branding: tab icon, logo and Manrope (self-hosted, copied from the proposals site). |

## Before you deploy

Replace the `PETE_EMAIL` placeholder with your email address. It appears in `index.html` (step 7) and `thanks.html`:

```sh
grep -rl PETE_EMAIL . | xargs sed -i '' 's/PETE_EMAIL/you@example.com/g'
```

## Deploy to Netlify

**From GitHub (recommended):**

1. Push this folder to its GitHub repo.
2. In Netlify: **Add new project > Import an existing project > GitHub**, then pick the repo.
3. Leave the build command blank and set the publish directory to `.` (the repo root). Deploy.
4. Go to **Project configuration > Forms** and click **Enable form detection** if it's off. New projects have it off by default.
5. Trigger one more deploy (**Deploys > Trigger deploy > Deploy project**) so Netlify scans the HTML and registers the `acs-questionnaire` form.
6. Optional: set a nicer subdomain under **Domain management**, e.g. `acs-questionnaire.netlify.app`.

**Without GitHub:** drag the folder onto **Add new project > Deploy manually**. Then do steps 4 and 5 by dragging the folder in again.

**Test it:** submit the form once yourself with a test name. You should land on the thanks page, and the submission should appear in Netlify. Delete the test entry afterwards.

## Where submissions appear

Netlify dashboard > your project > **Forms** > **acs-questionnaire**. Each submission lists every answered field by name, grouped by prefix:

- `s1_…` Details I already have (e.g. `s1_phone` = Correct / Needs changing, `s1_phone_change` = the correction)
- `s2_…` Proposed pages (`s2_page_kitchens` = Keep / Drop, `s2_extra_pages`)
- `s3_about_…`, `s3_services_…`, `s3_customers_…`, `s3_process_…`, `s3_look_…`, `s3_enquiries_…` The questions
- `s4_…` What Andy is sending (ticked items show "Will send"), ABN, photo link, logo file
- `s5_…` Domain, email, next steps, plus his name, email and final notes

Unticked checkboxes aren't sent at all, and boxes he skipped come through empty. A "Needs changing" correction box is only sent if he left that item on "Needs changing". The uploaded logo shows as a download link on the submission.

You can also export all submissions as CSV from the same Forms page.

## Email notifications for new submissions

1. **Project configuration > Notifications > Emails and webhooks**.
2. Under **Form submission notifications**, click **Add notification > Email notification**.
3. Enter your email address and choose the **acs-questionnaire** form (or "Any form").
4. Save. The email includes the submitted answers.

## Good to know

- **Saving:** answers save in Andy's browser as he types (localStorage key `acs-questionnaire-v1`). They're only on that device and browser, so if he starts on his phone he needs to finish on his phone. They're cleared when the thanks page loads, and he can clear them himself with the "Clear saved answers" link at the top.
- **Required fields:** only his name and email on the last step.
- **Photos:** Netlify Forms caps uploads at 8 MB per submission, so the form asks for a Google Drive / Dropbox / WeTransfer link (or email) instead. The single optional logo upload is checked in the browser and rejected if it's over 8 MB.
- **Spam:** a hidden honeypot field (`bot-field`) is in place. Netlify's spam filter also runs. Check **Forms > Spam submissions** if something goes missing.
- **Plan limits:** form submissions and uploads count towards your Netlify plan's allowance. One questionnaire is tiny, but keep it in mind on the shared account.
- **Not indexed:** both pages have `noindex`, so the questionnaire won't turn up in Google.
- **No JavaScript?** Every section shows on one long page and the form still submits normally.
