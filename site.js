if (document.querySelector("#archive")) {
  const search = document.querySelector("#archive-search");
  const searchControls = document.querySelector("#search-controls");
  const toolbar = document.querySelector("#archive-toolbar");
  const filters = [...toolbar.querySelectorAll("[data-filter]")];
  const entries = [...document.querySelectorAll(".entry")];
  const resultCount = document.querySelector("#result-count");
  const emptyState = document.querySelector("#empty-state");
  const emptyMessage = document.querySelector("#empty-message");
  let activeFilter = "all";
  const copy = JSON.parse(document.querySelector("#archive").dataset.copy);

  function normalize(text) {
    return text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  }

  const catalog = entries.map((entry) => ({
    entry,
    text: normalize(entry.textContent),
  }));

  function updateArchive() {
    const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let count = 0;

    for (const { entry, text } of catalog) {
      const matches = (activeFilter === "all" || entry.dataset.type === activeFilter) && words.every((word) => text.includes(word));
      entry.hidden = !matches;
      count += Number(matches);
    }

    for (const button of filters) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter));
    }

    resultCount.textContent = count === 1 ? "1 " + copy.singular : count + " " + copy.plural;
    emptyState.hidden = count > 0;
    emptyMessage.textContent = copy.emptySearch;
  }

  function openLinkedEntry() {
    const entry = entries.find((item) => "#" + item.id === window.location.hash);
    if (!entry) return;

    if (entry.hidden) {
      activeFilter = "all";
      search.value = "";
      updateArchive();
    }

    entry.querySelector("details").open = true;
    entry.scrollIntoView({ block: "start" });
  }

  searchControls.hidden = false;
  toolbar.hidden = false;
  search.addEventListener("input", updateArchive);

  for (const button of filters) {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      updateArchive();
    });
  }

  document.querySelector("#reset-search").addEventListener("click", () => {
    activeFilter = "all";
    search.value = "";
    updateArchive();
    search.focus();
  });

  window.addEventListener("hashchange", openLinkedEntry);
  updateArchive();
  openLinkedEntry();
}

for (const carousel of document.querySelectorAll("[data-photo-carousel]")) {
  const photos = [...carousel.querySelectorAll(".record-photo-item")];
  const position = carousel.querySelector(".photo-carousel-position");
  let index = 0;
  for (const button of carousel.querySelectorAll("[data-photo-step]")) {
    button.addEventListener("click", () => {
      index = (index + Number(button.dataset.photoStep) + photos.length) % photos.length;
      photos.forEach((photo, photoIndex) => { photo.hidden = photoIndex !== index; });
      position.textContent = (index + 1) + " / " + photos.length;
    });
  }
}

const figureDialog = document.querySelector("#figure-dialog");
const figureTitle = document.querySelector("#figure-title");
const figureImage = document.querySelector("#figure-image");
const figureViewport = document.querySelector("#figure-viewport");
const figureZoom = document.querySelector("#figure-zoom");
const figurePagination = document.querySelector("#figure-pagination");
const figurePrevious = document.querySelector("#figure-prev");
const figureNext = document.querySelector("#figure-next");
const figurePage = document.querySelector("#figure-page");
let figurePages = [];
let figurePageIndex = 0;

function setFigureZoom(zoomed) {
  figureViewport.classList.toggle("is-zoomed", zoomed);
  figureZoom.setAttribute("aria-pressed", String(zoomed));
  figureZoom.textContent = zoomed ? figureZoom.dataset.zoomOut : figureZoom.dataset.zoomIn;
  figureViewport.scrollTo(0, 0);
}

function showFigurePage(index) {
  if (index < 0 || index >= figurePages.length) return;
  figurePageIndex = index;
  figureImage.src = figurePages[index];
  figurePage.textContent = (index + 1) + " / " + figurePages.length;
  figurePrevious.disabled = index === 0;
  figureNext.disabled = index === figurePages.length - 1;
  setFigureZoom(false);
}

if (typeof figureDialog?.showModal === "function") {
  for (const link of document.querySelectorAll("a[data-full-src]")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const title = link.dataset.viewTitle || link.closest(".entry, .record").querySelector("h3").textContent;
      figureTitle.textContent = title;
      figureImage.alt = title;
      figurePages = link.dataset.pages ? JSON.parse(link.dataset.pages) : [link.dataset.fullSrc];
      figurePagination.hidden = figurePages.length <= 1;
      showFigurePage(0);
      figureDialog.showModal();
    });
  }

  figurePrevious.addEventListener("click", () => showFigurePage(figurePageIndex - 1));
  figureNext.addEventListener("click", () => showFigurePage(figurePageIndex + 1));

  figureZoom.addEventListener("click", () => {
    setFigureZoom(figureZoom.getAttribute("aria-pressed") !== "true");
  });

  figureDialog.addEventListener("click", (event) => {
    if (event.target !== figureDialog) return;
    const bounds = figureDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) figureDialog.close();
  });

  figureDialog.addEventListener("close", () => {
    figureImage.removeAttribute("src");
  });
}
