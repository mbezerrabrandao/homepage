const hash = window.location.hash;
const oldResearchAnchors = ["#archive", "#madteacher", "#turbofan-rul", "#daisy"];
if (oldResearchAnchors.includes(hash)) window.location.replace("research.html" + hash);
if (hash === "#contact") window.location.replace("contact.html");

const cover = document.querySelector("#cover");
const { slides, diagrams, ...copy } = JSON.parse(cover.dataset.cover);
const media = cover.querySelector(".cover-media");
const subtitle = cover.querySelector("#cover-subtitle");
const lead = cover.querySelector("#cover-lead");
const count = cover.querySelector("#cover-position");
const toggle = cover.querySelector('[data-cover-action="toggle"]');
const canvas = cover.querySelector("#cover-plot");
const context = canvas.getContext("2d");
const plotTitle = cover.querySelector("#plot-title");
const plotCaption = cover.querySelector("#plot-caption");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const nextPreview = new Image();
const colors = ["#adebd1", "#9bd0f2", "#ffd199"];
const slideDelay = 4200;
let slideIndex = 0;
let timer;
let typingFrame;
let playing = !motion.matches;

function preloadNextSlide() {
  const next = slides[(slideIndex + 1) % slides.length];
  nextPreview.src = next.poster || next.url;
}

function typeSlideCopy(topic, summary) {
  window.cancelAnimationFrame(typingFrame);
  const fields = [[subtitle, topic], [lead, summary]].map(([container, value]) => {
    container.querySelector(".visually-hidden").textContent = value;
    const visible = container.querySelector(".typed-text");
    return { visible, old: [...visible.textContent], next: [...value] };
  });

  if (motion.matches || fields.every(({ visible, next }) => visible.textContent === next.join(""))) {
    cover.classList.remove("is-typing");
    for (const {visible, next} of fields) visible.textContent = next.join("");
    return;
  }

  cover.classList.add("is-typing");
  const start = performance.now();
  const deleteTime = 230;
  const typeTime = 690;
  function tick(now) {
    const elapsed = now - start;
    for (const {visible, old, next} of fields) {
      const deleting = elapsed < deleteTime;
      const characters = deleting ? old : next;
      const fraction = deleting ? 1 - elapsed / deleteTime : (elapsed - deleteTime) / typeTime;
      visible.textContent = characters.slice(0, Math.ceil(characters.length * fraction)).join("");
    }
    if (elapsed < deleteTime + typeTime) {
      typingFrame = window.requestAnimationFrame(tick);
    } else {
      cover.classList.remove("is-typing");
    }
  }
  typingFrame = window.requestAnimationFrame(tick);
}

function line(points, color, width = 2) {
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.lineWidth = width;
  context.strokeStyle = color;
  context.stroke();
}

function label(text, x, y, color = "#c5dcd9") {
  context.fillStyle = color;
  context.font = "19px system-ui";
  context.fillText(text, x, y);
}

function signal(start, end, baseline, phase) {
  const points = [];
  for (let x = start; x <= end; x += 3) {
    const v = 14 * Math.sin(x * 0.056 + phase) + 6 * Math.sin(x * 0.17 + phase);
    const trend = (x - 15) * 0.05;
    points.push([x, baseline - v - trend]);
  }
  return points;
}

function seriesGrid() {
  for (let y = 28; y <= 133; y += 35) line([[17, y], [622, y]], "#c4e4de35", 1);
  line([[17, 133], [17, 26]], "#c4e4de55", 1);
  label(copy.time, 17, 160);
}

function drawWindows() {
  seriesGrid();
  const windows = [[120, 35, 210], [226, 43, 210], [332, 51, 210]];
  windows.forEach(([x, y, width], index) => {
    const color = colors[index];
    context.fillStyle = color + "22";
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.fillRect(x, y, width, 122 - y);
    context.strokeRect(x, y, width, 122 - y);
    label("W" + (index + 1), x + 6, y - 6, color);
  });
  line(signal(17, 622, 100, 0.8), "#edf8f2", 2.5);
}

function drawDomains() {
  const dots = [[-20,9],[-9,-15],[0,0],[11,14],[19,-11],[-20,-9],[7,-9],[20,4]];
  function cluster(x, y, color) {
    context.fillStyle = color;
    for (const [dx, dy] of dots) {
      context.beginPath();
      context.arc(x + dx, y + dy, 3.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  line([[17, 132], [277, 132]], "#c4e4de55", 1);
  line([[363, 132], [622, 132]], "#c4e4de55", 1);
  cluster(89, 90, colors[0]);
  cluster(206, 61, colors[1]);
  label(copy.source, 38, 156, colors[0]);
  label(copy.target, 166, 156, colors[1]);
  line([[299, 84], [338, 84], [329, 76]], "#c5dcd9", 2);
  line([[338, 84], [329, 92]], "#c5dcd9", 2);
  cluster(484, 78, colors[0]);
  cluster(496, 84, colors[1]);
  label(copy.aligned, 407, 156);
}

function drawRemainingUsefulLife() {
  const observedEnd = 278;
  const predictedFailure = 510;
  const threshold = 116;
  const observed = [[17, 40], [46, 44], [78, 41], [107, 52], [145, 54], [180, 51],
    [203, 62], [232, 64], [252, 75], [observedEnd, 77]];
  seriesGrid();
  line([[17, threshold], [622, threshold]], colors[2], 1.5);
  label(copy.threshold, 25, 108, colors[2]);
  line(observed, colors[0], 3);
  context.setLineDash([9, 7]);
  line([[observedEnd, 77], [398, 91], [predictedFailure, threshold]], colors[1], 3);
  context.setLineDash([]);
  line([[observedEnd, 128], [observedEnd, 143], [predictedFailure, 143], [predictedFailure, 128]], colors[1], 2);
  label("RUL", 368, 166, colors[1]);
}

function showDiagram(index) {
  const diagram = diagrams[index];
  plotTitle.textContent = diagram.title;
  plotCaption.textContent = diagram.description;
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (diagram.key === "windows") {
    drawWindows();
  } else if (diagram.key === "domains") {
    drawDomains();
  } else if (diagram.key === "rul") {
    drawRemainingUsefulLife();
  } else {
    seriesGrid();
    line(signal(17, 622, 77, 0), colors[0], 2.5);
    line(signal(17, 622, 111, 1.5), colors[1], 2.5);
  }
}

function updatePlayback() {
  window.clearTimeout(timer);
  toggle.textContent = playing ? copy.pause : copy.play;
  const video = media.querySelector("video");
  if (!playing || document.hidden) {
    video?.pause();
    return;
  }
  if (!video || video.error || video.ended) {
    timer = window.setTimeout(() => setSlide(slideIndex + 1), slideDelay);
    return;
  }
  video.play().catch(() => {
    if (video.isConnected && playing && !document.hidden) {
      timer = window.setTimeout(() => setSlide(slideIndex + 1), slideDelay);
    }
  });
}

function setSlide(index) {
  slideIndex = (index + slides.length) % slides.length;
  const { url, position, subtitle: topic, summary, poster, mirror, width, focusX } = slides[slideIndex];
  const video = Boolean(poster);
  const oldVideo = media.querySelector("video");
  oldVideo?.pause();
  const frame = document.createElement(video ? "video" : "img");
  frame.className = "cover-frame";
  frame.src = url;

  if (video) {
    frame.poster = poster;
    frame.muted = true;
    frame.playsInline = true;
    frame.preload = "metadata";
    frame.addEventListener("ended", () => {
      if (playing && !document.hidden) setSlide(slideIndex + 1);
    });
    frame.addEventListener("error", () => {
      if (!frame.isConnected) return;
      count.textContent += " · " + copy.unavailable;
      updatePlayback();
    });
  } else {
    frame.alt = "";
  }

  media.querySelector(".cover-frame").replaceWith(frame);
  media.querySelector(".cover-ambient").src = poster || url;
  media.classList.toggle("is-mirrored", mirror);
  media.classList.toggle("has-video", video);
  cover.style.setProperty("--media-x", focusX + "%");
  cover.style.setProperty("--media-y", position + "%");
  cover.style.setProperty("--media-width", width + "%");
  preloadNextSlide();
  typeSlideCopy(topic, summary);
  count.textContent = (slideIndex + 1) + " / " + slides.length;
  showDiagram(slideIndex % diagrams.length);
  updatePlayback();
}

cover.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset.coverAction;
  if (action === "toggle") {
    playing = !playing;
    updatePlayback();
  } else if (action) {
    // Keep manually selected clips running, but leave manually selected photos in place.
    const next = (slideIndex + (action === "previous" ? -1 : 1) + slides.length) % slides.length;
    playing = Boolean(slides[next].poster) && !motion.matches;
    setSlide(next);
  }
});

motion.addEventListener("change", () => {
  if (motion.matches) {
    playing = false;
    typeSlideCopy(slides[slideIndex].subtitle, slides[slideIndex].summary);
  }
  updatePlayback();
});
document.addEventListener("visibilitychange", updatePlayback);
cover.querySelector(".cover-figure").hidden = false;
cover.querySelector(".cover-controls").hidden = false;
setSlide(0);
