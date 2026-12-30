# portfolio

Static personal website for Sameel Mistri. One JSON file holds all content. Shared styles and script live in `site.css` and `site.js`. Each HTML page holds only its own outline, page-only styles, and page-only script. `index.html` is the home page. Each project has its own folder under `projects/` with its page, pictures, and documents.

## Ruleset

This section is the ruleset for every change to this project, by a person or an AI.

### 1. One source of truth

- `content.json` is the only place for content: names, labels, links, text, image paths, project data, colors.
- Each HTML page holds the outline for that page only. `index.html` holds the outline for the home page. Do not put outlines for other pages in `index.html`.
- Never write the same content in two places. If a value is in `content.json`, do not repeat it as literal text in HTML, CSS, or JavaScript.
- If a value is used more than once, store it once in `content.json` and show it in each place with a binding or a `{{field}}` reference.

### 2. File map

| Path | Holds |
| --- | --- |
| `content.json` | All content. |
| `index.html` | Home page outline, home-only CSS, and home-only carousel script. |
| `site.css` | Shared CSS for every page: nav, mobile menu, buttons, footer, and the presentation deck layout. |
| `site.js` | Shared script for every page: content loading, bindings, nav, mobile menu, footer, image loading, lists, sections, cards, tables, and videos. |
| `projects/<slug>/` | One folder per project. Holds `<slug>.html` and the pictures and documents for that project (for example `projects/apparity/apparity.html`). Create it when you add a project. |
| `images/` | Site-wide images used by `content.json` (for example the home photo). Create this folder when you add whole site images. |
| `Sameel__Resume.pdf` | Resume file. |
| `favicon.ico`, `favicon.svg` | Site icons. |

### 3. Make content reusable in `content.json`

- Store a thing once under a clear key. Point other fields to it with `{{path}}`.
  - Example: `"title": "{{name}}'s Portfolio"` uses `name`.
- `{{path}}` uses dot paths, such as `{{name}}`, `{{links.resume.label}}`, `{{projects.items.0.title}}`.
- A reference must point to text or a number. A circular reference is an error.
- Use `links` for every URL and label pair, even if it appears in one place now. A new link needs one `{ "label": "...", "href": "..." }` entry under `links`, then `data-link="<key>"` in HTML.
- Keep keys short, lower camelCase, and stable - letters and numbers only, no special characters. Do not rename a key unless you update every reference to it.
- Write every path from the site root, such as `./projects/apparity/hero-mockup.jpg`. Do not write page-relative paths like `../../images/...` in `content.json`.
- Project page content lives under `projectsDetail.<slug>` (for example `projectsDetail.apparity`). Shared labels for project pages live under `projectsDetail.labels`.
- Reuse the project title and image from `projects.items` with `{{projects.items.<index>.title}}` and `{{projects.items.<index>.image}}` instead of typing them again.

### 4. Bind, do not copy, in HTML

Every piece of displayed content in every page must come from `content.json` through one of these attributes:

| Attribute | Use | Example |
| --- | --- | --- |
| `data-text="path"` | Put a content value as text in an element. On `<meta>`, it fills `content`. | `<span data-text="intro.accent"></span>` |
| `data-link="key"` | Fill `href` and label from `links.<key>`. | `<a data-link="resume"></a>` |
| `data-image="path"` | Set `src` from a content path. | `<img data-image="photo" data-alt="name" alt="">` |
| `data-alt="path"` | Set `alt` from a content path. | Same as above. |
| `data-list="path"` | Fill a `<ul>` or `<ol>` with one `<li>` for each text item in a content list. | `<ul data-list="projectsDetail.apparity.about.items"></ul>` |
| `data-sections="path"` | Fill a container with one `<section>` for each item in a content list. Each item needs `heading` and can have `text` and `items`. | `<div data-sections="projectsDetail.apparity.conclusions.groups"></div>` |
| `data-cards="path"` | Fill a container with one card for each item in a content list. Each item needs `title` and can have `image`, `alt`, `text`, and `note`. | `<div data-cards="projectsDetail.apparity.tools.items"></div>` |
| `data-table="path"` | Fill a `<table>` from an object with `columns` (a list of text) and `rows` (a list of lists, one value per column). An optional `note` becomes a footer row. | `<table data-table="projectsDetail.apparity.backendIterations.table"></table>` |
| `data-video="path"` | Fill a holder with an embed frame from `embed`, or a placeholder with `placeholder` text when `embed` is empty. Needs `title` and `placeholder`. | `<div data-video="projectsDetail.apparity.video"></div>` |

Hard-coded rules for bindings:

- Put no content text inside an element with `data-text`, `data-link`, `data-list`, `data-sections`, `data-cards`, `data-table`, or `data-video`. The script fills it. Custom text inside `data-link` is allowed only when the label must differ from `links.<key>.label` (for example, the brand uses `data-text="title"` with `data-link="home"`).
- A `data-link` with class `icon-link` gets an SVG from the `icons` object in `site.js`. Add a new icon there with the same key as the link. Do not put the SVG in HTML.
- A `data-link` with class `button` gets a `↗` marker on desktop and in the mobile menu. Do not type the arrow in your text.
- The header, desktop nav, and mobile menu are built by `renderNav(data)` in `site.js` from `nav.pages` and `nav.socials` in `content.json`. Never write nav links in HTML. To change the nav, edit `content.json` only. The mobile menu is a copy of `.nav-pages` and `.nav-socials` made by the script.
- A nav link gets the active state when the page `<body id>` matches its key in `nav.pages` (for example, `<body id="home">` marks the Home link).
- External links (`http...`) and `.pdf` links get `target="_blank"` and `rel="noopener noreferrer"` in `external()`. Do not add these by hand.
- The script shows a `load-error` message and logs the error if a path is missing, empty, or wrong. Do not hide this error. Fix `content.json`.

### 5. Modular pieces in the script

`site.js` is the shared script for every page. The carousel stays in `index.html` because only the home page uses it. Keep each concern in its own function. Do not mix content lookup into other logic.

Shared functions in `site.js`:

- `loadImage(image, src)` — fade in loaded images, drop broken images.
- `external(link)` — set new-tab behavior.
- `lookup(data, path)` — read a dot path from resolved content.
- `resolveContent(data)` — expand `{{field}}` references and block cycles.
- `renderLink(anchor, data)` — fill a link from `links`.
- `renderNav(data)` — build the header, desktop nav, and mobile menu from `nav` and `links`.
- `renderFooter()` — build the footer.
- `fillList(list, values, path)` — fill a list with text items.
- `renderLists(data)` — fill every `data-list` list.
- `renderSections(data)` — fill every `data-sections` container.
- `renderCards(data)` — fill every `data-cards` container.
- `renderTables(data)` — fill every `data-table` table.
- `videoSource(value)` — turn a YouTube watch link, a Google Drive file link, or an embed link into an embed URL.
- `renderVideos(data)` — fill every `data-video` holder with a frame or a placeholder.
- `renderContent(data)` — fill all text, links, images, lists, sections, cards, tables, videos, meta description, year, and the mobile menu.
- `setupMenu()` — open and close the mobile menu.
- `showLoadError(error)` — show the load-error message.
- `start(setupPage)` — fetch, resolve, render, start the menu, and call `setupPage(content)` when given.

Home-only function in `index.html`:

- `setupCarousel(projects, learnMore)` — build and control the project carousel.

Rules for the script:

- Add a new behavior as a new named function. Call it from `start()` or `renderContent()`.
- Shared code goes in `site.js` and `site.css` once. Page-only code stays in that page. Do not copy shared code into a new page.
- Read settings from `content.json` when the setting is content or data. Keep only behavior constants in the script (for example `slideInterval`).
- Follow the existing style: plain browser JavaScript, no framework, no build step, no external libraries. Use `textContent`, not `innerHTML`, for content. The only `innerHTML` use is the trusted `icons` map.
- Respect `prefers-reduced-motion` and `hidden` for optional parts, as the carousel does.

### 6. Projects

- Each project has its own folder `projects/<slug>/`. The folder holds the project page `<slug>.html` and every picture and document that only that project page uses.
- Each project is one object in `projects.items` with `title`, `image`, `href`, and `color`.
  - `image`: `./projects/<slug>/<file>`, for example `./projects/apparity/apparity-cover.svg`.
  - `href`: `./projects/<slug>/<slug>.html`, for example `./projects/apparity/apparity.html`.
- Add or change a project in `content.json` only. The carousel builds a card for each item and copies items for looping. Do not add project cards in HTML.
- `projects.learnMore` is the shared link text for all cards. Do not repeat it per project.
- If `href` is empty, the card link is disabled. The carousel hides itself and the scroll link if `projects.items` is empty.
- A project detail page lives in `projects/<slug>/<slug>.html` and holds only its own outline. It loads the shared `site.css` and `site.js`, adds `<base href="../../">` so relative paths start at the site root, and keeps its script to `start();` plus page-only setup if needed. It must not copy shared text, links, nav, CSS, or script from `index.html`.
- Project page content lives under `projectsDetail.<slug>` in `content.json` (for example `projectsDetail.apparity`). Shared labels for project pages live under `projectsDetail.labels`.
- If the presentation deck layout is used, in `site.css`: `<body class="deck-page">` and a stack of `<section class="deck-slide">` blocks, each with a `.deck-bar` title. Use `data-cards`, `data-table`, and `data-video` for repeated cards, tables, and the demo video. Do not copy these styles into a page.

### 7. Future pages and shared code

- Each page holds the outline for its own content. Do not add another page's sections to `index.html`.
- A new page follows the style of `index.html` unless the user says otherwise. Match its CSS variables, layout, spacing, naming, and plain-JavaScript pattern. The deck layout is in `site.css`.
- Shared CSS goes in `site.css`. Shared script goes in `site.js`. Every page loads both files. Do not copy shared CSS, script, or nav into a new page.
- Put content for a new page under a new top-level key in `content.json` (for example `projectsDetail`). Do not merge it into the home page keys.
- Paths: `site.js` loads `content.json` from the site root, next to `site.js`. Write relative paths in HTML and `content.json` from the site root. A page in a nested folder sets `<base href="../../">` (one `../` per folder level) so every relative path starts at the site root. On the home page at the root, no base tag is needed.
- Keep new concepts in `content.json` as new top-level keys. Do not reuse a key for a different meaning.
- Future features must keep the single-source rule: one value in `content.json`, shown everywhere by binding or `{{field}}`.

### 8. Checklist before you finish

1. No content text, link URL, image path, or repeated label is typed in HTML, CSS, or JavaScript. It exists only in `content.json`.
2. Every new link has one `links` entry and uses `data-link`.
3. Every repeated value uses `{{path}}` or the same `data-*` binding.
4. New outlines are in the correct page file, not in `index.html`.
5. New pages follow the style of `index.html` unless the user says otherwise.
6. All new functions are named, focused, and called from `start()` or `renderContent()`.
7. The page loads without the `load-error` message.
8. No new library, framework, or build step was added.
9. Each project page and its images and documents live in `projects/<slug>/`.
10. No shared CSS, script, or nav was copied into a page.
11. Cards, tables, and the video use `data-cards`, `data-table`, and `data-video`. Do not type content into those containers.

## Add content to a project page

### Apparity
All text for `projects/apparity/apparity.html` lives in `content.json` under `projectsDetail.apparity`. Shared labels (Task, Plan, Requirement, What worked, What needed work) live under `projectsDetail.labels`.

- Change text: edit fields in `projectsDetail.apparity`.
- Add or remove a tool: edit `tools.items`. Each item has `title`, `text`, and `image`.
- Add or remove an AI method: edit `methods.items`. Each item has `title`, `note`, and `image`.
- Add or remove a card: edit `legacy.items` or `acknowledgments.items`. Each item has `title` and can have `text` and `image`.
- Add or remove a table row: edit `columns` and `rows` in the table object (`subproblems.table`, `prompts.table`, `backendIterations.table`, `frontendIterations.table`, or `conclusions.table`). Each row needs one string per column. Keep the row length equal to the column count. The `conclusions.table` rows use `{{...}}` references to `subproblems.table`, so edit the requirements there once.
- Add or remove a conclusions group: edit `conclusions.groups`. Each group needs `heading` and can have `text` and `items`.
- Add or remove a highlight or fix: edit `firstIteration.works` and `firstIteration.issues`.
- Add or remove a source: edit `sources.items`.
- Add a video: set `video.embed` to a YouTube link, a Google Drive file link, or an embed URL, such as `https://www.youtube.com/embed/VIDEO_ID`, `https://youtu.be/VIDEO_ID`, or `https://drive.google.com/file/d/FILE_ID/view`. The page shows `video.placeholder` until `embed` has a value.
- Add a picture or document: put the file in `projects/apparity/`, then set its path from the site root in `content.json` (for example `./projects/apparity/report.pdf`). Use `data-image` and `data-alt` in HTML.
- Change the cover picture on the home page: add the new file in `projects/apparity/`, then update the project `image` path in `projects.items`.
- Add a new slide: copy a `<section class="deck-slide">` block in `apparity.html`, give it a new heading id, and add the text fields under `projectsDetail.apparity` in `content.json`.
- No change to `site.css` or `site.js` is needed for new content.

   ```json
   {
     "title": "New Project",
     "image": "./projects/<slug>/<cover-file>",
     "href": "./projects/<slug>/<slug>.html",
     "color": "#dce6e5"
   }
   ```

   Add it at the end so existing `{{projects.items.<index>...}}` references stay valid.
4. Copy `projectsDetail.apparity` to `projectsDetail.<slug>`. Set `pageTitle` to `"{{projects.items.<index>.title}} — {{name}}"` and `description` to new text. Edit the rest of the content. Keep the shared labels under `projectsDetail.labels`.
5. Add any new links under `links`, then use them with `data-link` in HTML.
6. Open the page with a local web server. Check that no `load-error` message shows.

### Data Center
All text for `projects/data-center/data-center.html` lives in `content.json` under `projectsDetail.dataCenter`. Each PDF header 1 is a `<section class="deck-slide">`: Purpose, Gathering and Manipulating the Data, Creating Insights, Creating Visuals, and Additional Sources. Each section reads its own color from `sections.<key>.color` through `setupSectionColors(content)` in the page.

- Change the title or purpose: edit `hero` or `sections.purpose.text`.
- Change a header 1 heading or color: edit `heading` or `color` in `sections.<key>`.
- Open or close a section: each colored header bar is a `section-toggle` button inside its `h2`; `setupSections()` flips the button's `aria-expanded` value and the body's `hidden` attribute. The five content sections start collapsed in the HTML; to start one open, set its button to `aria-expanded="true"` and remove `hidden` from its `.deck-body`. The title slide has no toggle.
- Change a column: each PDF header 2 is one column of the horizontal accordion under `sections.<key>.tabs.<tabKey>`. The short `tab` value is the label on the column (vertical on wide screens, horizontal in the stacked rows); `heading` is the title at the top of the open panel. The open column is the one whose trigger has `aria-expanded="true"`; the script keeps that and the panel's `hidden` attribute in sync.
  - Data columns (`source1` to `source5`): `code`, `explanation` (list), and `output`.
  - Insight columns (`insight1` to `insight5`): `code`, `results` (text, `items` lists, and table objects with `columns` and `rows`), and `description` (list of paragraphs).
  - Visual columns (`visual1` to `visual3`, `extraVisual1`, `extraVisual2`): `code`, `image`, `imageAlt`, and `description` (list of paragraphs).
- Add or remove a column: add or remove the object under `tabs` (the key name stays `tabs`), then add or remove one `<div class="acc-item">` block in `data-center.html`. `setupAccordions()` handles click and the arrow, Home, and End keys; the first column is open by default. On screens 1000 px wide or less, the accordion stacks into rows.
- Change a link: edit the entry under `links`. The five data sources used in code blocks are `eiaSeds`, `eiaRetail`, `eiaState`, `epriDashboard`, and `ercotLoad`; code blocks use `{{links.<key>.href}}`. The nine Additional Sources links are `crusoeAbilene`, `openaiStargate`, `tigerweb`, `arcgisErcot`, `fractrackerData`, `matplotlibApi`, `w3Ast`, `w3Zlib`, and `pythonDatetime`; each one is an `<a data-link="<key>">` item in the Additional Sources list in `data-center.html`. Add or remove a source by adding or removing its `links` entry and its list item there.
- Change the cover picture on the home page: replace `projects/data-center/data-center-cover.jpg` (an edited crop of `visual1.png`) or update `projects.items.2.image`.
- No change to `site.css` or `site.js` is needed for new content.