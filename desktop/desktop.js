const folders = {
  desktop: ["Escritorio", "monitor", [
    ["Rebirth 7", "../", "../favicon-192.png"],
    ["Descargas", "#downloads", "folder"],
    ["Quick Things", "#programs", "apps"],
    ["Rebirth Update", "#updates", "folder"],
    ["Imágenes", "#pictures", "picture"],
    ["Créditos", "../#credits", "file"],
  ]],
  downloads: ["ISO y parches", "disc", [
    ["Rebirth7_x64.iso", "https://archive.org/download/rebirth-7-1.1/Rebirth7_x64.iso", "disc"],
    ["LanguagePatchRebirth.exe", "../LanguagePatchRebirth.exe", "file", "Parche de español experimental"],
    ["Instrucciones de instalación", "../#downloads", "file"],
  ]],
  updates: ["Actualizaciones", "folder", [
    ["Rebirth Update", "../#updates", "../favicon-192.png"],
    ["R7-DEMO.rup", "../R7-DEMO.rup", "file"],
    ["R7-Drivers-Red.rup", "https://archive.org/download/rebirth-7-network-drivers/R7-Drivers-Red.rup", "file"],
  ]],
  pictures: ["Imágenes", "picture", [
    ["Escritorio", "../shot-desktop.jpg", "../shot-desktop.jpg"],
    ["Bienvenida", "../shot-welcome.jpg", "../shot-welcome.jpg"],
    ["Aplicaciones", "../shot-apps.jpg", "../shot-apps.jpg"],
    ["Instalador", "../shot-setup.jpg", "../shot-setup.jpg"],
  ]],
  programs: ["Programas", "apps", [
    ["Catálogo de Quick Things", "../#apps", "apps"],
  ]],
};

const search = document.querySelector("#search");
const files = document.querySelector("#files");
const back = document.querySelector("#back");
const view = document.querySelector("#toggle-view");
const normalize = value => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
let current = "desktop";

function icon(style) {
  if (style.startsWith("../")) {
    const image = document.createElement("img");
    image.src = style;
    image.alt = "";
    if (style.endsWith(".jpg")) image.className = "photo";
    return image;
  }
  const shape = document.createElement("i");
  shape.className = "icon " + style;
  shape.setAttribute("aria-hidden", "true");
  return shape;
}

function render() {
  const [name, style, entries] = folders[current];
  const query = normalize(search.value.trim());
  const matching = entries.filter(([label, , , hint]) => normalize(label + " " + (hint || "")).includes(query));
  files.replaceChildren();
  for (const [label, href, image, hint] of matching) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = href;
    if (hint) link.title = hint;
    const art = document.createElement("span");
    art.className = "art";
    art.append(icon(image));
    const text = document.createElement("span");
    text.textContent = label;
    link.append(art, text);
    item.append(link);
    files.append(item);
  }
  document.querySelector("#empty").hidden = matching.length > 0;
  document.querySelector("#status").textContent = matching.length + (matching.length === 1 ? " elemento" : " elementos");
  document.querySelector("#detail-name").textContent = name;
  document.querySelector("#detail-icon").className = "icon " + style;
}

function openFolder() {
  const hash = location.hash.slice(1);
  current = Object.hasOwn(folders, hash) ? hash : "desktop";
  const name = folders[current][0];
  search.value = "";
  search.placeholder = "Buscar en " + name;
  document.title = name + " · Rebirth 7";
  document.querySelector("#folder-name").textContent = name;
  document.querySelector("#location").textContent = name;
  back.disabled = current === "desktop";
  for (const link of document.querySelectorAll("[data-folder]")) {
    if (link.dataset.folder === current) {
      link.setAttribute("aria-current", "page");
      for (let parent = link.parentElement; parent && parent.matches("details"); parent = parent.parentElement) parent.open = true;
    } else link.removeAttribute("aria-current");
  }
  render();
}

view.addEventListener("click", () => {
  const compact = files.classList.toggle("compact");
  view.textContent = compact ? "Iconos grandes" : "Iconos pequeños";
  view.closest("details").open = false;
});
back.addEventListener("click", () => { location.hash = "desktop"; });
search.addEventListener("input", render);
window.addEventListener("hashchange", openFolder);
openFolder();
