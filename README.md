# JIS0.github.io

Link helper for the FieldMon Android app.

- `fieldmon/run.html` — Claude writes links like `https://jis0.github.io/fieldmon/run?c=show%20zebra%20on`.
  With FieldMon installed, Android opens them straight in the app (verified by `.well-known/assetlinks.json`).
  Otherwise this page opens and hands the commands to FieldMon, or lets you copy them.
- `.nojekyll` makes GitHub Pages serve the `.well-known` folder.
