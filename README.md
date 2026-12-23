# Deploy guide

## 1. Google Sheet
1. In your Gmail account, make ONE public-data spreadsheet with four tabs: articles, books, videos, results.
2. In each tab: File > Import > upload the matching CSV from `data/`. Keep the first-row headers in English as given. Result subject columns can be any names.
3. File > Share > Publish to web > choose the tab > "Comma-separated values (.csv)" > Publish. Copy the link.
4. Paste the four links, your Gmail and phone into `config.js`.

Updates appear automatically, usually within a few minutes.

## 2. PDFs
Upload to Google Drive > Share > "Anyone with the link" > paste the link in the books tab.
Or upload to a `pdfs/` folder in the repository and write `pdfs/book.pdf`.

## 3. GitHub Pages
1. Create an account on github.com > New repository (Public), e.g. `jamia-habibia`.
2. Add file > Upload files > drag in the CONTENTS of this folder (including `data/`) > Commit. Use a computer for the folder upload.
3. Settings > Pages > Source: Deploy from a branch > `main`, `/ (root)` > Save.
4. After a few minutes: https://USERNAME.github.io/jamia-habibia/

Opening index.html directly from your computer will not load the data; view it on GitHub Pages
(or run `python -m http.server` in the folder).

## Important: privacy
- Everything in a published CSV is public. Anyone with the link can download ALL results.
  Never put passwords, CNIC numbers, phone numbers or addresses in it.
- The portals are not secure logins (a static site cannot do that). Admin and Teacher buttons open
  your Sheet, where Google's own sign-in controls who may edit. Share edit access only with staff,
  and keep private records in a separate spreadsheet that is not published.
