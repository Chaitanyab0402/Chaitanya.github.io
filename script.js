const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

const defaultEntries = {
  published: [],
  blog: []
};

function getEntries(type) {
  try {
    return JSON.parse(localStorage.getItem(`portfolio-${type}`)) || defaultEntries[type] || [];
  } catch {
    return [];
  }
}

function saveEntries(type, entries) {
  localStorage.setItem(`portfolio-${type}`, JSON.stringify(entries));
}

function createEntryCard(entry) {
  const article = document.createElement("article");
  article.className = "entry-card";

  const meta = document.createElement("span");
  meta.className = "date";
  meta.textContent = entry.meta;

  const title = document.createElement("h2");
  title.textContent = entry.title;

  const summary = document.createElement("p");
  summary.textContent = entry.summary;

  article.append(meta, title, summary);

  if (entry.url) {
    const link = document.createElement("a");
    link.href = entry.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Open link";
    article.append(link);
  }

  return article;
}

document.querySelectorAll("[data-entry-list]").forEach((list) => {
  const type = list.dataset.entryList;
  getEntries(type).forEach((entry) => list.prepend(createEntryCard(entry)));
});

document.querySelectorAll("[data-entry-form]").forEach((form) => {
  const type = form.dataset.entryForm;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const entry = {
      title: String(data.get("title") || "").trim(),
      meta: String(data.get("meta") || "").trim(),
      url: String(data.get("url") || "").trim(),
      summary: String(data.get("summary") || "").trim(),
      createdAt: new Date().toISOString()
    };

    if (!entry.title || !entry.meta || !entry.summary) return;

    const entries = [entry, ...getEntries(type)];
    saveEntries(type, entries);

    const list = document.querySelector(`[data-entry-list="${type}"]`);
    if (list) list.prepend(createEntryCard(entry));
    form.reset();
  });
});

document.querySelectorAll("[data-export]").forEach((button) => {
  button.addEventListener("click", () => {
    const type = button.dataset.export;
    const data = JSON.stringify(getEntries(type), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${type}-entries.json`;
    link.click();
    URL.revokeObjectURL(url);
  });
});
