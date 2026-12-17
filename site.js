// Show every screenshot in the chosen app appearance. The site's own palette
// does not change; the static default is dark and works without JavaScript.
const appearanceButtons = [...document.querySelectorAll("[data-preview-appearance]")];
function showAppearance(appearance) {
  if (!["light", "dark"].includes(appearance)) return;
  appearanceButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.previewAppearance === appearance));
  });
  document.querySelectorAll("[data-screenshot]").forEach((image) => {
    const source = `assets/${image.dataset.screenshot}-${appearance}.png`;
    image.src = source;
    image.closest("a").href = source;
  });
}
appearanceButtons.forEach((button) => {
  button.addEventListener("click", () => showAppearance(button.dataset.previewAppearance));
});

document.querySelector(".appearance").hidden = false;

// Keep native links for open-in-new-tab, downloads and browsers without dialog.
const viewer = document.querySelector(".viewer");
if (viewer.showModal) {
  const content = viewer.querySelector(".viewer-content");
  document.querySelectorAll(".capture").forEach(link => {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      const image = link.querySelector("img").cloneNode();
      image.loading = "eager";
      image.removeAttribute("data-screenshot");
      content.replaceChildren(image);
      viewer.querySelector("a").href = link.href;
      viewer.showModal();
      content.scrollTo(0, 0);
    });
  });
  viewer.querySelector("button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => content.replaceChildren());
}

// Enhance the static, fully expanded tour into a single open example per chapter.
document.querySelectorAll(".choices").forEach((group, index) => {
  const sections = [...group.children];
  function select(current) {
    for (const section of sections) {
      const active = section === current;
      section.querySelector("button").setAttribute("aria-expanded", String(active));
      section.querySelector("p").hidden = !active;
      section.querySelector("a").hidden = !active;
    }
  }
  sections.forEach((section, i) => {
    const title = section.querySelector("h3");
    const button = document.createElement("button");
    const prefix = "example-" + index + "-" + i;
    button.textContent = title.textContent;
    section.querySelector("p").id = prefix;
    section.querySelector("a").id = prefix + "-image";
    button.setAttribute("aria-controls", prefix + " " + prefix + "-image");
    button.addEventListener("click", () => select(section));
    title.replaceChildren(button);
  });
  group.classList.add("interactive");
  select(sections[0]);
});

const menu = document.querySelector(".menu");
const navigation = document.querySelector("#navigation");
function setMenu(open) {
  navigation.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.hidden = false;
menu.addEventListener("click", () => setMenu(!navigation.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    });
  });
  document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
}
