const search = document.querySelector("#search");
const sections = [...document.querySelectorAll(".contents section")];
const links = [...document.querySelectorAll(".sidebar a")];
const normalized = value => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function filter() {
  const query = normalized(search.value.trim());
  let count = 0;
  for (const section of sections) {
    const items = [...section.querySelectorAll("li")];
    for (const item of items) {
      item.hidden = !normalized(item.textContent).includes(query);
      if (!item.hidden) count++;
    }
    section.hidden = items.every(item => item.hidden);
  }
  document.querySelector("#empty").hidden = count !== 0;
  document.querySelector("#status").textContent = `${count} ${count === 1 ? "elemento" : "elementos"}`;
}

search.addEventListener("input", filter);
function selectFolder() {
  for (const link of links) {
    if (link.hash === (location.hash || "#inicio")) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
for (const link of links) {
  link.addEventListener("click", () => {
    if (document.querySelector(link.hash).hidden) {
      search.value = "";
      filter();
    }
  });
}
window.addEventListener("hashchange", selectFolder);
selectFolder();
