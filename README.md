# StrayCare

A five-page community field guide for stray dog and cat sightings in Consolacion, Cebu. Built in HTML5, CSS, and vanilla JavaScript. All artwork and application assets are bundled locally.

## Preview locally

From the extracted project folder, run `python -m http.server 8000`, then open http://localhost:8000. A local server gives the pages a common origin for browser storage.

## Publish on GitHub Pages

1. Extract the ZIP. Upload its contents to your GitHub repository. Place index.html and the assets folder at the repository root.
2. Commit the files to main.
3. Under Settings → Pages, select Deploy from a branch, choose main and /(root), and save.
4. Open the published URL shown by GitHub. Test sharing from this URL so recipients can access the same site.

## Pages and interactions

- Home introduces the project and links to the main tasks.
- Report a sighting validates and saves the animal type, date, barangay, public landmark, and description.
- Sighting board supports text search, species and source filters, expandable notes, and shareable links.
- Care guide offers situation-specific guidance and official PAWS resources.
- About explains the community need, intended users, SDG 11 alignment, and credits.

## Report storage and sharing

Each browser stores its own reports. Clearing site data removes them. A shared link contains a snapshot of one report in the URL fragment. Anyone with the link can read it. A saved report is not automatically published or sent to authorities. Example sightings are fictional.

## Checks for your group before submission

- On a phone, follow each navigation link and check the form and board.
- Try submitting blank fields, a future date, and a short description. Correct the fields and save.
- Reload the board and locate the saved note. Try a barangay search, an animal filter, and a search with no matches.
- Copy a sighting link and open it in a private window using the published site.
- Use Tab and Enter to navigate, open a note, and expand care guidance.
