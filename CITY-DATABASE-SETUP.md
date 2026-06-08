# Adding the offline city database (one-time setup)

Your app searches cities from an offline data file called `cities.json`,
placed in the `public/` folder. This means city search works with NO internet
and is never blocked. Here's how to create that file once.

You need Node.js installed (you already use it to build the app).

---

## Step 1 — Download the city data from GeoNames (free)

Open this link in your browser (it downloads a ZIP):

  https://download.geonames.org/export/dump/cities1000.zip

`cities1000` = every place with population over 1,000 (~140,000 places worldwide,
including small towns like Dryden).

> Prefer a smaller file? You can instead use:
> - cities5000.zip  (~50,000 places, ~5 MB)  — towns over 5,000 people
> - cities15000.zip (~25,000 places, ~2 MB)  — cities over 15,000 people
> Just download that one instead and rename the inner .txt accordingly in Step 3.

## Step 2 — Unzip it

Unzip the downloaded file. You'll get a file named **cities1000.txt**.

## Step 3 — Put the file next to the converter script

Move **cities1000.txt** into your project folder, in the same place as the
`build-cities.js` script that came with this project (the project root).

## Step 4 — Run the converter

Open a terminal in your project folder and run:

    node build-cities.js

It reads cities1000.txt and produces **cities.json**, printing something like:

    Done. Wrote 140123 cities to cities.json
    File size: 13.2 MB

## Step 5 — Move cities.json into public/

Move the generated **cities.json** into your project's **public/** folder
(next to icon-192.png). When you build/deploy, it ships with the app, and the
app loads it the first time you open the city search.

---

## That's it

- City search now works fully offline from this file.
- "Use my current location" still works as before.
- If `cities.json` is ever missing, the app still runs — it just falls back to
  the built-in shortlist of major cities and the location button, and shows a
  small notice in the search box.

## Notes
- The file is loaded once when you first tap the city selector, then kept in
  memory and cached for offline use, so there's no repeated download.
- Using a smaller dataset (cities5000/cities15000) makes the app lighter if you
  don't need the very smallest villages.
