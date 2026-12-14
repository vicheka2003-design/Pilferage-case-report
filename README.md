# Flight Dashboard

Minimalist dashboard that reads and writes your Google Sheet through a Google Apps Script web app. No Google Cloud project or service account needed.

## 1. Prepare the Sheet
1. Create a Google Sheet, rename the first tab to **Flights**.
2. File > Import > Upload `flights-template.csv` > "Replace current sheet".
   Layout: `Year | Month | Inbound | Outbound | ZA | KT | CZ | ...` (one row per month; add airlines as new columns on the right).

## 2. Add the Apps Script
1. In the Sheet: Extensions > Apps Script. Replace everything with `apps-script/Code.gs`.
2. Change `TOKEN` to a long random string (any text you invent).
3. Deploy > New deployment > type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Authorize when asked, then copy the **Web app URL** (ends in `/exec`).
   If you edit the script later: Deploy > Manage deployments > edit > New version.

## 3. Deploy to Vercel
Push this folder to GitHub (or run `vercel`), then add Environment Variables:
- `APPS_SCRIPT_URL`: the Web app URL
- `APPS_SCRIPT_TOKEN`: the same string you put in `TOKEN`
- `EDIT_PASSCODE`: a secret for editing (viewing stays open; leave empty to let anyone edit)

Redeploy. The footer dot turns green when connected.

## Using it
Edit any number and it saves to the Sheet. **+ Add month** appends the next month. **Refresh** reloads (use it after editing the Sheet directly). Without the env vars the page shows sample data.
