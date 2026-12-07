# StrayCare

A barangay animal noticeboard for Consolacion, Cebu. The site uses HTML5, external CSS, and vanilla JavaScript. GitHub Pages serves the project from the root of main.

## Site pages

- Home: community links and a neighborhood map with three barangay centers and a clinic search.
- PawReport: checked sighting form, optional on-device photo and a reference number.
- Sightings: search, filters, sharing by link, landmark lookup and deletion of personal reports.
- PawAdopt: profiles from Cebu’s Paw Pantry Mission, search and saved profiles.
- PawFinder: write, search, copy and resolve a lost or found notice.
- PawLearn: situation-based guidance and an interactive knowledge check.
- About: audience, community need, SDG 11 and SDG 3.

## Storage

Reports, photos, saved profiles and lost/found notices stay in browser storage. Shared sighting links contain text only. A notice can be copied into a barangay chat. Neither form dispatches a rescue team. Map tiles and rescue profiles require internet access.

## Preview

Serve this folder with python -m http.server 8000 and open http://localhost:8000. The old guide.html address remains available.

## Resource attribution

Cat photographs and profile information: Paw Pantry Mission, Cebu adoption directory. Aspin photograph: “Askal (aspin) dog Masinloc, Zambales” by Ewen Roberts, via Wikimedia Commons, licensed under CC BY 2.0. Image resized and cropped. Community information draws on United Nations Sustainable Development Goals 3 and 11, PAWS animal welfare guidance, PhilAtlas barangay information and the World Health Organization rabies fact sheet.

## Functional checks

| Check | Expected result | Observed result |
| --- | --- | --- |
| Save and share a sighting with an observed condition | The condition appears on the board and in the recipient’s shared note | Passed in a JavaScript simulation with separate sender and recipient storage |
| Open a link created before the condition field existed | The report opens and marks the condition as not recorded | Passed in the same simulation |
| Toggle mobile navigation twice | The menu opens, closes and updates its expanded state | Passed in a JavaScript event test. Physical phone layout remains unverified |
| Choose TAF Animal Clinic on the homepage | The larger-map link points to the clinic search | Passed in the published website’s desktop browser interface |
| Open a pet profile | StrayCare’s phone number and email appear | Passed in the published website’s desktop browser interface |
