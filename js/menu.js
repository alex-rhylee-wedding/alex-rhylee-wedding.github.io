// =========================================================
// SITE MENU
// - Home page (<body data-nav="top">): top navigation bar with an
//   "A & R" monogram and an FAQ drop-down.
// - Every other page: the hamburger button + drop-down panel.
//
// TO ADD A NEW PAGE: add a line to MENU_ITEMS below (top level, or
// inside FAQ's "children"), then create a folder with that name
// containing an index.html (copy any existing page, e.g.
// dress-code/index.html, as a starting point). Every page picks up
// the change.
// =========================================================
const MENU_ITEMS = [
  { label: "Home",           path: "" },
  { label: "Our Engagement", path: "save-the-date/" },
  { label: "FAQ", children: [
    { label: "Dress Code",              path: "dress-code/" },
    { label: "Drink Preferences",       path: "drink-requests/" },
    { label: "Parking & Arrival",       path: "directions/" },
    { label: "Travel & Accommodations", path: "lodging/" },
    { label: "Registry",                path: "registry/" },
    { label: "Food Options",            path: "food-menu/" },
  ] },
  { label: "RSVP",           path: "rsvp/" },
];

(function buildMenu() {
  // data-root on <body> tells us how far this page is from the site root
  // ("" on the home page, "../" on a page inside a folder).
  const root = document.body.dataset.root || "";
  // When a page is opened straight from disk (file://), folders don't
  // auto-open their index.html, so link to it explicitly.
  const local = location.protocol === "file:";
  const hrefFor = (path) => root + path + (local ? "index.html" : "") || "./";

  // Every page link, with FAQ's children flattened in.
  const allPages = MENU_ITEMS.flatMap((i) => i.children || [i]);

  // Work out which page is the current one so it can be highlighted.
  const here = location.pathname.replace(/index\.html$/, "");
  const isCurrent = (path) => {
    if (path === "") {
      return allPages.every((i) => i.path === "" || !here.includes("/" + i.path)) &&
        !here.includes("/more/");
    }
    return here.endsWith("/" + path) || (path === "save-the-date/" && here.includes("/more/"));
  };

  function link(item) {
    const a = document.createElement("a");
    a.href = hrefFor(item.path);
    a.textContent = item.label;
    if (isCurrent(item.path)) a.setAttribute("aria-current", "page");
    return a;
  }

  // ---------------------------------------------------------
  // TOP NAVIGATION BAR (home page)
  // ---------------------------------------------------------
  if (document.body.dataset.nav === "top") {
    const nav = document.createElement("nav");
    nav.className = "top-nav";
    nav.setAttribute("aria-label", "Site menu");
    nav.innerHTML = '<a class="top-nav-mark" href="' + hrefFor("") + '">A <span>&amp;</span> R</a>';

    const list = document.createElement("ul");
    const dropdowns = [];
    MENU_ITEMS.forEach((item, idx) => {
      const li = document.createElement("li");
      if (!item.children) {
        li.appendChild(link(item));
      } else {
        li.className = "has-dropdown";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dropdown-toggle";
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-controls", "dropdown-" + idx);
        btn.innerHTML = item.label + ' <span class="caret" aria-hidden="true">&#9662;</span>';
        const sub = document.createElement("ul");
        sub.className = "dropdown";
        sub.id = "dropdown-" + idx;
        item.children.forEach((child) => {
          const subLi = document.createElement("li");
          subLi.appendChild(link(child));
          sub.appendChild(subLi);
        });
        li.append(btn, sub);
        dropdowns.push({ li, btn });
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          // with a mouse, hovering already opened it, so a click keeps it open;
          // taps and the keyboard toggle it
          const open = e.pointerType === "mouse" ? true : !li.classList.contains("is-open");
          closeAll();
          setDropdown(li, btn, open);
        });
      }
      list.appendChild(li);
    });
    nav.appendChild(list);
    (document.querySelector(".hero") || document.body).prepend(nav);

    function setDropdown(li, btn, open) {
      li.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    }
    function closeAll() { dropdowns.forEach(({ li, btn }) => setDropdown(li, btn, false)); }

    // hover opens on devices with a mouse; tap/click works everywhere
    dropdowns.forEach(({ li, btn }) => {
      li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") setDropdown(li, btn, true); });
      li.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") setDropdown(li, btn, false); });
      li.addEventListener("click", (e) => e.stopPropagation());
    });
    document.addEventListener("click", closeAll);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const open = dropdowns.find(({ li }) => li.classList.contains("is-open"));
      if (open) { closeAll(); open.btn.focus(); }
    });
    return;
  }

  // ---------------------------------------------------------
  // HAMBURGER MENU (every other page)
  // ---------------------------------------------------------
  const btn = document.createElement("button");
  btn.className = "menu-toggle";
  btn.type = "button";
  btn.setAttribute("aria-label", "Open menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "site-menu");
  btn.innerHTML = '<span class="menu-toggle-bars" aria-hidden="true"><span></span><span></span><span></span></span>';

  const panel = document.createElement("nav");
  panel.className = "menu-panel";
  panel.id = "site-menu";
  panel.setAttribute("aria-label", "Site menu");

  const list = document.createElement("ul");
  MENU_ITEMS.forEach((item) => {
    const li = document.createElement("li");
    if (!item.children) {
      li.appendChild(link(item));
    } else {
      // FAQ: a small heading with its pages listed underneath
      li.className = "menu-group";
      const label = document.createElement("p");
      label.className = "menu-group-label";
      label.textContent = item.label;
      const sub = document.createElement("ul");
      item.children.forEach((child) => {
        const subLi = document.createElement("li");
        subLi.appendChild(link(child));
        sub.appendChild(subLi);
      });
      li.append(label, sub);
    }
    list.appendChild(li);
  });
  panel.innerHTML = '<p class="menu-heading">Rhylee <span>&amp;</span> Alex</p>';
  panel.appendChild(list);

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  function setOpen(open) {
    panel.classList.toggle("is-open", open);
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(!panel.classList.contains("is-open"));
  });
  // Clicks inside the panel shouldn't bubble to page handlers
  // (e.g. the save-the-date envelope opens on any click).
  panel.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("is-open")) {
      setOpen(false);
      btn.focus();
    }
  });
})();
