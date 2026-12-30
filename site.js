// Shared site behavior for every page. Load this file before the page script.

// Icon shapes for the social links in content.json.
const icons = {
  linkedin: '<path d="M20.5 2H3.5A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 19H5V9h3v10ZM6.5 7.7a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-5.3c0-1.4-.5-2.3-1.7-2.3-1.4 0-2.3 1-2.3 2.7V19H9V9h2.8v1.4A3.6 3.6 0 0 1 15 8.6c2.4 0 4 1.5 4 4.8V19Z"/>',
  linktree: '<path d="m13.73635 5.85251 4.00467-4.11665 2.3248 2.3808-4.20064 4.00466h5.9085v3.30473h-5.9365l4.22865 4.10766-2.3248 2.3338L12.0005 12.099l-5.74052 5.76852-2.3248-2.3248 4.22864-4.10766h-5.9375V8.12132h5.9085L3.93417 4.11666l2.3248-2.3808 4.00468 4.11665V0h3.4727zm-3.4727 10.30614h3.4727V24h-3.4727z"/>',
  github: '<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.45-1.11-1.45-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.64-1.33-2.22-.25-4.55-1.11-4.55-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.59 9.59 0 0 1 5 0c1.9-1.3 2.74-1.03 2.74-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.69-4.57 4.94.36.31.68.92.68 1.86v2.72c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>'
};

// site.js sits in the site root, next to content.json.
const siteRoot = new URL(".", document.currentScript.src);
let menu, toggle;

// Images fade in when they load. If an image fails, the background shows.
function loadImage(image, src) {
  if (!src) return;
  image.addEventListener("load", () => image.classList.add("loaded"));
  image.addEventListener("error", () => image.removeAttribute("src"));
  image.src = src;
}

// Open external sites and PDF documents in a separate tab.
function external(link) {
  if (/^https?:/i.test(link.getAttribute("href") || "") || /\.pdf$/i.test(link.pathname)) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

// Follow paths such as "intro.heading" or "projects.items.0.title".
function lookup(data, path) {
  return path.split(".").reduce((value, key) => {
    if (value == null || !Object.hasOwn(value, key)) {
      throw new Error("Missing content field: " + path);
    }
    return value[key];
  }, data);
}

// Expand {{field}} references without evaluating code or inserting HTML.
function resolveContent(data) {
  function expand(value, parents = []) {
    if (Array.isArray(value)) return value.map(item => expand(item, parents));
    if (value && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).map(
        ([key, item]) => [key, expand(item, parents)]
      ));
    }
    if (typeof value !== "string") return value;
    return value.replace(/{{\s*([\w.-]+)\s*}}/g, (_, path) => {
      if (parents.includes(path)) throw new Error("Circular content reference: " + path);
      const field = lookup(data, path);
      if (typeof field !== "string" && typeof field !== "number") {
        throw new Error("Expected text or a number at " + path);
      }
      return expand(field, [...parents, path]);
    });
  }
  return expand(data);
}

function renderLink(anchor, data) {
  const key = anchor.dataset.link;
  const { label, href } = lookup(data, "links." + key);
  if (!label || !href) throw new Error("Missing label or href for " + key);
  anchor.href = href;
  external(anchor);

  // Keep custom text and nested markup if supplied.
  if (anchor.childElementCount || anchor.textContent.trim()) return;
  if (anchor.classList.contains("icon-link") && Object.hasOwn(icons, key)) {
    anchor.setAttribute("aria-label", label);
    anchor.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[key] + "</svg>";
    return;
  }
  anchor.textContent = label;
  if (anchor.classList.contains("button")) {
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    anchor.append(" ", arrow);
  }
}

// Build the header, desktop nav, and mobile menu from nav in content.json.
function renderNav(data) {
  const header = document.createElement("header");
  header.className = "site-header";

  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.setAttribute("aria-label", "Main navigation");

  const pages = document.createElement("div");
  pages.className = "nav-pages";
  lookup(data, "nav.pages").forEach(key => {
    const link = document.createElement("a");
    link.dataset.link = key;
    if (document.body.id === key) {
      link.className = "active";
      link.setAttribute("aria-current", "page");
    }
    pages.appendChild(link);
  });

  const brand = document.createElement("a");
  brand.className = "brand";
  brand.dataset.link = "home";
  brand.dataset.text = "title";

  const socials = document.createElement("div");
  socials.className = "nav-socials";
  lookup(data, "nav.socials").forEach(key => {
    const link = document.createElement("a");
    link.className = "icon-link";
    link.dataset.link = key;
    socials.appendChild(link);
  });

  const menuButton = document.createElement("button");
  menuButton.className = "menu-toggle";
  menuButton.type = "button";
  menuButton.setAttribute("aria-label", "Open menu");
  menuButton.setAttribute("aria-controls", "mobile-menu");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-haspopup", "dialog");
  const menuBar = document.createElement("span");
  menuBar.setAttribute("aria-hidden", "true");
  menuButton.appendChild(menuBar);

  nav.append(pages, brand, socials, menuButton);
  header.appendChild(nav);

  const dialog = document.createElement("dialog");
  dialog.className = "mobile-menu";
  dialog.id = "mobile-menu";
  dialog.setAttribute("aria-label", "Navigation");
  const closeButton = document.createElement("button");
  closeButton.className = "menu-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Close menu");
  closeButton.setAttribute("autofocus", "");
  const closeBar = document.createElement("span");
  closeBar.setAttribute("aria-hidden", "true");
  closeButton.appendChild(closeBar);
  const mobileNav = document.createElement("nav");
  mobileNav.setAttribute("aria-label", "Mobile navigation");
  dialog.append(closeButton, mobileNav);

  const main = document.querySelector("main");
  if (!main) throw new Error("The page needs a <main> element");
  main.before(header, dialog);
}

// Build the shared footer after main.
function renderFooter() {
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  const year = document.createElement("span");
  year.id = "year";
  const name = document.createElement("span");
  name.dataset.text = "name";
  footer.append("© ", year, " ", name);
  document.querySelector("main").after(footer);
}

// Fill a <ul> or <ol> with one <li> for each text item.
function fillList(list, values, path) {
  if (!Array.isArray(values)) throw new Error("Expected a list at " + path);
  list.replaceChildren(...values.map(value => {
    if (typeof value !== "string" && typeof value !== "number") {
      throw new Error("Expected text items at " + path);
    }
    const item = document.createElement("li");
    item.textContent = value;
    return item;
  }));
}

// Fill every data-list container from a content list.
function renderLists(data) {
  document.querySelectorAll("[data-list]").forEach(list => {
    if (list.tagName !== "UL" && list.tagName !== "OL") {
      throw new Error("data-list needs a <ul> or <ol>");
    }
    const path = list.dataset.list;
    fillList(list, lookup(data, path), path);
  });
}

// Fill every data-sections container with one section per content item.
function renderSections(data) {
  document.querySelectorAll("[data-sections]").forEach(container => {
    const path = container.dataset.sections;
    const sections = lookup(data, path);
    if (!Array.isArray(sections)) throw new Error("Expected a list at " + path);

    container.replaceChildren(...sections.map(item => {
      if (!item || typeof item.heading !== "string") {
        throw new Error("Each section needs a heading at " + path);
      }
      const section = document.createElement("section");
      section.className = "detail-section";

      const heading = document.createElement("h2");
      heading.textContent = item.heading;
      section.appendChild(heading);

      if (item.text) {
        const text = document.createElement("p");
        text.textContent = item.text;
        section.appendChild(text);
      }

      if (item.items) {
        const list = document.createElement("ul");
        list.className = "detail-list";
        fillList(list, item.items, path);
        section.appendChild(list);
      }
      return section;
    }));
  });
}

// Fill every data-cards container with one card per content item.
function renderCards(data) {
  document.querySelectorAll("[data-cards]").forEach(container => {
    const path = container.dataset.cards;
    const items = lookup(data, path);
    if (!Array.isArray(items)) throw new Error("Expected a list at " + path);

    container.replaceChildren(...items.map(item => {
      if (!item || typeof item.title !== "string") {
        throw new Error("Each card needs a title at " + path);
      }
      const card = document.createElement("article");
      card.className = "deck-card";

      if (item.image) {
        const image = document.createElement("img");
        image.alt = item.alt || "";
        image.loading = "lazy";
        image.decoding = "async";
        loadImage(image, item.image);
        card.appendChild(image);
      }

      const title = document.createElement("h3");
      title.textContent = item.title;
      card.appendChild(title);

      if (item.text) {
        const text = document.createElement("p");
        text.textContent = item.text;
        card.appendChild(text);
      }

      if (item.note) {
        const note = document.createElement("span");
        note.className = "deck-card-note";
        note.textContent = item.note;
        card.appendChild(note);
      }
      return card;
    }));
  });
}

// Fill every data-table table from columns, rows, and an optional note.
function renderTables(data) {
  document.querySelectorAll("table[data-table]").forEach(table => {
    const path = table.dataset.table;
    const spec = lookup(data, path);
    if (!Array.isArray(spec.columns) || !Array.isArray(spec.rows)) {
      throw new Error("Expected columns and rows at " + path);
    }

    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    spec.columns.forEach(column => {
      if (typeof column !== "string") {
        throw new Error("Expected text columns at " + path);
      }
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = column;
      headRow.appendChild(cell);
    });
    head.appendChild(headRow);

    const body = document.createElement("tbody");
    spec.rows.forEach(row => {
      if (!Array.isArray(row) || row.length !== spec.columns.length) {
        throw new Error("Each row needs " + spec.columns.length + " cells at " + path);
      }
      const line = document.createElement("tr");
      row.forEach(value => {
        if (typeof value !== "string" && typeof value !== "number") {
          throw new Error("Expected text cells at " + path);
        }
        const cell = document.createElement("td");
        cell.textContent = value;
        line.appendChild(cell);
      });
      body.appendChild(line);
    });

    const parts = [head, body];
    if (spec.note) {
      const foot = document.createElement("tfoot");
      const line = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = spec.columns.length;
      cell.textContent = spec.note;
      line.appendChild(cell);
      foot.appendChild(line);
      parts.push(foot);
    }
    table.replaceChildren(...parts);
  });
}

// Turn a YouTube or Google Drive share link into an embed URL. Other URLs pass through.
function videoSource(value) {
  if (!value) return "";
  const url = new URL(value);
  if (url.hostname === "youtu.be") {
    return "https://www.youtube.com/embed/" + url.pathname.slice(1);
  }
  if (/(^|\.)youtube\.com$/.test(url.hostname) && url.pathname === "/watch") {
    const id = url.searchParams.get("v") || "";
    return "https://www.youtube.com/embed/" + id;
  }
  if (/(^|\.)drive\.google\.com$/.test(url.hostname)) {
    const path = url.pathname.match(/\/file\/d\/([^/]+)/);
    const id = path ? path[1] : url.searchParams.get("id");
    if (id) return "https://drive.google.com/file/d/" + id + "/preview";
  }
  return url.href;
}

// Fill every data-video holder with an embed frame or a placeholder.
function renderVideos(data) {
  document.querySelectorAll("[data-video]").forEach(holder => {
    const path = holder.dataset.video;
    const item = lookup(data, path);
    const box = document.createElement("div");
    box.className = "deck-video-frame";
    const src = videoSource(item.embed);

    if (src) {
      const frame = document.createElement("iframe");
      frame.src = src;
      frame.title = item.title;
      frame.loading = "lazy";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allowFullscreen = true;
      box.appendChild(frame);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "video-placeholder";
      const play = document.createElement("span");
      play.className = "video-play";
      play.setAttribute("aria-hidden", "true");
      const text = document.createElement("p");
      text.textContent = item.placeholder;
      placeholder.append(play, text);
      box.appendChild(placeholder);
    }
    holder.replaceChildren(box);
  });
}

function renderContent(data) {
  renderNav(data);
  renderFooter();
  document.querySelectorAll("[data-text]").forEach(node => {
    const value = lookup(data, node.dataset.text);
    if (node.tagName === "META") node.content = value;
    else node.textContent = value;
  });
  document.querySelectorAll("[data-alt]").forEach(node => {
    node.alt = lookup(data, node.dataset.alt);
  });
  document.querySelectorAll("a[data-link]").forEach(anchor => renderLink(anchor, data));
  document.querySelectorAll("img[data-image]").forEach(image => {
    loadImage(image, lookup(data, image.dataset.image));
  });
  renderLists(data);
  renderSections(data);
  renderCards(data);
  renderTables(data);
  renderVideos(data);

  menu = document.getElementById("mobile-menu");
  toggle = document.querySelector(".menu-toggle");
  const portrait = document.querySelector(".portrait-box");
  if (portrait) portrait.setAttribute("aria-label", "Photo of " + data.name);
  document.getElementById("year").textContent = new Date().getFullYear();

  // Clone only after all links and labels are resolved.
  menu.querySelector("nav").replaceChildren(
    document.querySelector(".nav .nav-pages").cloneNode(true),
    document.querySelector(".nav .nav-socials").cloneNode(true)
  );
}

function setupMenu() {
  const smallScreen = matchMedia("(max-width: 720px)");
  toggle.addEventListener("click", () => {
    if (menu.open) return;
    document.documentElement.classList.add("menu-open");
    toggle.setAttribute("aria-expanded", "true");
    menu.showModal();
  });
  menu.querySelector(".menu-close").addEventListener("click", () => menu.close());
  menu.addEventListener("click", event => {
    if (event.target.closest("a[href]")) menu.close();
  });
  menu.addEventListener("close", () => {
    document.documentElement.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    if (smallScreen.matches) toggle.focus({preventScroll: true});
  });
  smallScreen.addEventListener("change", () => {
    if (!smallScreen.matches && menu.open) menu.close();
  });
}

function showLoadError(error) {
  console.error("Portfolio could not load:", error);
  const warning = document.createElement("p");
  warning.id = "load-error";
  warning.setAttribute("role", "alert");
  warning.textContent = location.protocol === "file:"
    ? "Open this folder with a local web server or GitHub Pages to load content.json."
    : "Could not load the portfolio. Check content.json and refresh the page.";
  document.body.prepend(warning);
}

// Fetch content.json from the site root, render it, then run the page setup.
async function start(setupPage) {
  try {
    const response = await fetch(new URL("content.json", siteRoot), { cache: "no-store" });
    if (!response.ok) throw new Error("content.json returned HTTP " + response.status);
    const content = resolveContent(await response.json());
    renderContent(content);
    setupMenu();
    if (setupPage) setupPage(content);
  } catch (error) {
    showLoadError(error);
  }
}
