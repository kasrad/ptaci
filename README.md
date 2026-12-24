# Ptáci · Birds of Czechia

A bilingual field guide and identification trainer. Open index.html in a modern browser or serve this directory as a static site. All links to app assets are relative. No build, account or external API is required.

## Using the app

Choose Czech or English and drawings or photos. Each of the ten lessons introduces five species and ends with a quiz. Lesson counters track species recognised at least once. To finish a lesson, complete its quiz after recognising each of its species, including through retries. Practice prioritises mistakes and birds due for review. Correct answers schedule another review in 1, 3, 7, 14, 30 and then 60 days. Mistakes become due immediately. Test yourself defers feedback until the end. Use keys 1–4 to select an answer and Enter to advance.

Progress lives in localStorage under ptaci:v1 in the browser you use. Opening a local copy and visiting a hosted site create separate histories.

## Hosting

For GitHub Pages, publish the root of the main branch. The entry point is index.html. The app does not require an Actions workflow or custom domain.

## Content

The 50 species are a learning selection covering different Czech habitats, not an abundance ranking. The Czech Society for Ornithology's [Ptačí hodinka](https://ptacihodinka.birdlife.cz/vysledky/) provides context for familiar garden birds. Each species has one reference photograph and one AI-assisted illustration. Sex, age, season and regional variation can change the appearance of an individual.

Photo attribution, source links and licences are in birds.js and in the in-app credits. Photograph numbers match the zero-based species IDs. Photographs come from Wikimedia Commons at web resolution and retain their individual licences. The locally hosted DM Sans and Fraunces fonts include their SIL Open Font License texts in assets.
