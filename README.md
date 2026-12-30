# Eat Neat — phone app (version 3)

This folder is the whole app. It works on its own, with no Claude needed.

## 1. Put it online (free, about 5 minutes, on a laptop)

1. Go to https://app.netlify.com/drop
2. Drag this whole folder (or the zip) onto the page.
3. You get a link ending in netlify.app. That's your app.
4. Make a free Netlify account and "claim" the site so it stays yours. You can rename it in Site configuration → Change site name (for example eatneat-toqa.netlify.app).

To update the app later: open the site in Netlify → Deploys → drag the new folder into the box at the bottom.

## 2. Install it on your phone

iPhone: open the link in Safari → Share button → Add to Home Screen → Add. Open it from the new Eat Neat icon, not from Safari.

Android: open the link in Chrome → ⋮ menu → Install app (or Add to Home screen).

It opens full screen like a normal app and works offline. Everything saves on your phone.

## 3. Turn on the food buddy (photo / type what you ate / recipe ideas)

1. Go to https://aistudio.google.com/app/apikey, sign in with your personal Gmail, tap Create API key, copy it.
2. In Eat Neat: More → Setup → Food buddy (Gemini) → paste → Save key.

The key stays on that phone only. Each friend uses their own key.

## 4. Optional: accounts and syncing between devices

Skip this if you only use one phone.

1. Go to https://supabase.com, make a free account, then New project.
2. SQL Editor → New query → paste everything from supabase.sql → Run.
3. Authentication → Sign In / Providers → Email → turn OFF "Confirm email" → Save. (The app uses usernames, not real emails.)
4. Project Settings → API (or Data API): copy the Project URL and the anon public key.
5. Open config.js in this folder and paste them between the quotes.
6. Drag the folder to Netlify again (step 1, "to update").

Now the app shows a login screen: username + password, and data syncs to the account. Nobody can see anyone else's data.

## 5. Bring your data from the Claude version

1. In the Claude version of Eat Neat: More → Setup → Move my data → Copy my data.
2. In the phone app: More → Setup → Move my data → paste in the box → tap Import, then tap Import again to confirm.

## What's inside

index.html (the app), app.js (install, offline, login), sw.js (offline), manifest.webmanifest and icons/ (home-screen icon), config.js (your Supabase keys), supabase.sql (database rules).
