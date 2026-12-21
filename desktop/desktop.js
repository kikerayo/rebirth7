const desktopBase = new URL(".", document.currentScript.src);
const assetUrl = path => new URL(path, desktopBase).href;
const resolveLink = href => href.startsWith("#") ? href : assetUrl(href);
const groups = [
  ["Favorites", "favorites", "#favorites", [
    ["Desktop", "desktop", "#desktop"],
    ["Downloads", "downloads", "#downloads", [
      ["Rebirth 7 1.1", "folder", "#iso"],
      ["Language Patches", "folder", "#language"],
      ["Rebirth Update", "folder", "#updates"],
      ["Network Drivers", "folder", "#drivers"],
    ]],
  ]],
  ["Libraries", "libraries", "#libraries", [
    ["Documents", "documents", "#documents"],
    ["Music", "music", "#music"],
    ["Pictures", "pictures", "#pictures"],
    ["Videos", "videos", "#videos"],
  ]],
  ["HomeGroup", "homegroup", "#homegroup"],
  ["Computer", "computer", "#computer", [
    ["Windows (C:)", "windrive", "#rebirth", [
      ["Quick Things", "folder", "#programs"],
    ]],
    ["Data (E:)", "fixeddrive", "#data"],
  ]],
  ["Network", "network", "#network"],
];

const items = {
  desktop: [["credits.txt", "txt", "credits.txt"]],
  iso: [["Rebirth7_x64.iso", "folder", "https://archive.org/download/rebirth-7-1.1/Rebirth7_x64.iso"]],
  language: [["LanguagePatchRebirth.exe", "folder", "../LanguagePatchRebirth.exe"]],
  updates: [["Update Catalog", "folder", "https://kikerayo.github.io/rebirth7-updates/catalog/"], ["Rebirth Update", "folder", "../clasica.html#updates"], ["R7-DEMO.rup", "folder", "../R7-DEMO.rup"]],
  drivers: [["R7-Drivers-Red.rup", "folder", "https://archive.org/download/rebirth-7-network-drivers/R7-Drivers-Red.rup"]],
  documents: [["Installation Guide", "documents", "../clasica.html#downloads"], ["credits.txt", "txt", "credits.txt"]],
  pictures: [
    ["Desktop", "../shot-desktop.jpg", "../shot-desktop.jpg"],
    ["Welcome", "../shot-welcome.jpg", "../shot-welcome.jpg"],
    ["Applications", "../shot-apps.jpg", "../shot-apps.jpg"],
    ["Setup", "../shot-setup.jpg", "../shot-setup.jpg"],
  ],
  programs: [["Quick Things Catalog", "folder", "../clasica.html#apps"]],
  music: [],
  videos: [["Rebirth 7 Commercial", "videos", "https://www.youtube.com/watch?v=YsRsLOMyjPA"]],
  homegroup: [["Project Credits", "txt", "credits.txt"]],
  data: [["Update Packages", "folder", "#updates"], ["Project Screenshots", "pictures", "#pictures"]],
  network: [["Rebirth 7 Classic Site", "../favicon-192.png", "../clasica.html"], ["Update Catalog", "folder", "https://kikerayo.github.io/rebirth7-updates/catalog/"]],
};

const nav = document.querySelector("#navigation-pane");
const pane = document.querySelector("#contents-pane");
const mobile = document.querySelector("#left-container");
const menu = document.querySelector("#menu-toggle");
const folderNames = new Map();

function element(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function image(path) {
  const img = element("img");
  img.alt = "";
  img.src = assetUrl(path);
  return img;
}

function treeItem([label, icon, href, children]) {
  const details = element("details", children ? "" : "leaf");
  details.dataset.route = href;
  details.open = Boolean(children) && ["#favorites", "#libraries", "#computer"].includes(href);
  const summary = element("summary");
  const pad = element("a");
  pad.href = href;
  pad.tabIndex = -1;
  pad.setAttribute("aria-hidden", "true");
  const row = element("div");
  const link = element("a");
  link.href = resolveLink(href);
  const name = element("span", "name");
  name.textContent = label;
  link.append(image("assets/icons/16x16/" + icon + ".png"), name);
  row.append(element("span", "bullet"), link);
  summary.append(pad, row);
  details.append(summary);
  folderNames.set(href, label);
  if (children) {
    items[href.slice(1)] = children.map(([title, style, route]) => [
      title, style === "libraries" ? "folder" : style, route,
    ]);
    details.append(...children.map(treeItem));
  }
  return details;
}

function fileItem([label, icon, href]) {
  const link = element("a");
  link.href = resolveLink(href);
  const item = element("div", "item-container");
  const visual = element("div", "icon");
  const crop = element("div", "iconCrop");
  const name = element("div", "name");
  name.textContent = label;
  const asset = icon.startsWith("../") ? icon : "assets/icons/full/" + icon + ".png";
  crop.append(image(asset));
  visual.append(crop);
  item.append(visual, name);
  link.append(item);
  return link;
}

function currentFolder() {
  const route = folderNames.has(location.hash) ? location.hash : "#desktop";
  const label = folderNames.get(route);
  const nodes = [...nav.querySelectorAll("details")];
  for (const node of nodes) {
    const active = node.dataset.route === route;
    node.classList.toggle("active", active);
    const link = node.querySelector("summary > div > a");
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
    if (active) {
      let parent = node.parentElement;
      while (parent && parent.tagName === "DETAILS") { parent.open = true; parent = parent.parentElement; }
    }
  }
  pane.setAttribute("aria-label", label);
  pane.replaceChildren(...items[route.slice(1)].map(fileItem));
  document.title = label + " · Rebirth 7";
  mobile.classList.remove("reveal");
  menu.setAttribute("aria-expanded", "false");
}

nav.append(...groups.map(treeItem));
nav.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (link && link.hash === location.hash) currentFolder();
});
menu.addEventListener("click", event => {
  event.preventDefault();
  menu.setAttribute("aria-expanded", String(mobile.classList.toggle("reveal")));
});
window.addEventListener("hashchange", currentFolder);
currentFolder();
