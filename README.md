# Restaurant Review App

A clean, minimal review landing page. Happy customers → Google Reviews. Unhappy customers → private feedback form that saves to Google Sheets.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Setup Guide

### 1. Google Reviews URL

1. Open **Google Maps** and find your restaurant
2. Click **Share** → copy the link
3. Or go to your **Google Business Profile** → Get more reviews → copy the link
4. Open `.env.local` and replace the placeholder:

```
NEXT_PUBLIC_GOOGLE_REVIEWS_URL=https://g.page/r/YOUR_ACTUAL_ID/review
```

---

### 2. Google Sheets Integration

This uses **Google Apps Script** as a free webhook — no backend needed.

#### Step 1: Create your Google Sheet
1. Go to [sheets.google.com](https://sheets.google.com) and create a new sheet
2. Add these headers in row 1: `Timestamp` | `Name` | `Rating` | `Review`

#### Step 2: Create the Apps Script webhook
1. In your Sheet, go to **Extensions → Apps Script**
2. Replace all code with:

```javascript
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(e.postData.contents);
  
  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.name || 'Anonymous',
    data.rating || 0,
    data.review || ''
  ]);
  
  return ContentService
    .createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

3. Click **Deploy → New deployment**
4. Type: **Web app**
5. Execute as: **Me**
6. Who has access: **Anyone**
7. Click **Deploy** → copy the Web App URL

#### Step 3: Add to environment
```
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_ID/exec
```

---

## Deploy to Vercel

### Option A: Via Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

When prompted, add environment variables:
- `NEXT_PUBLIC_GOOGLE_REVIEWS_URL`
- `GOOGLE_SHEETS_WEBHOOK_URL`

### Option B: Via Vercel Dashboard
1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → import repo
3. In **Environment Variables**, add both variables above
4. Click **Deploy**

---

## Project Structure

```
app/
  page.tsx              # Landing page (Like / Dislike)
  page.module.css
  layout.tsx
  globals.css
  feedback/
    page.tsx            # Private review form (stars + text)
    page.module.css
  api/
    submit-review/
      route.ts          # API route → Google Sheets webhook
```
