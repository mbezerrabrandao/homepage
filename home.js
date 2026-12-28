const hash = window.location.hash;
const oldResearchAnchors = ["#archive", "#madteacher", "#turbofan-rul", "#daisy"];
if (oldResearchAnchors.includes(hash)) window.location.replace("research.html" + hash);
if (hash === "#contact") window.location.replace("contact.html");

const cover = document.querySelector("#cover");
const { slides, diagrams, plotLabels, ...copy } = JSON.parse(cover.dataset.cover);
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
const colors = ["#adebd1", "#92caff", "#ffd199"];
const plotInk = "#d9ece8";
const axisColor = "#98b7b8";
const gridColor = "#c4e4de30";
const plotWidth = 640;
const plotHeight = 320;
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

function line(points, color, width = 2, dash = []) {
  context.save();
  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.setLineDash(dash);
  context.stroke();
  context.restore();
}

function label(text, x, y, options = {}) {
  const { color = plotInk, size = 23, align = "left", weight = 500 } = options;
  context.save();
  context.fillStyle = color;
  context.font = weight + " " + size + "px system-ui";
  context.textAlign = align;
  context.textBaseline = "middle";
  context.fillText(text, x, y);
  context.restore();
}

function scale(value, domain, range) {
  return range[0] + (value - domain[0]) / (domain[1] - domain[0]) * (range[1] - range[0]);
}

function plotAxes(bounds, config) {
  const { left, top, right, bottom } = bounds;
  const { xDomain, yDomain, xTicks, yTicks, xLabel, yLabel } = config;
  const x = (value) => scale(value, xDomain, [left, right]);
  const y = (value) => scale(value, yDomain, [bottom, top]);

  for (const tick of xTicks) {
    line([[x(tick), top], [x(tick), bottom]], gridColor, 1);
    label(String(tick), x(tick), bottom + 19, { align: "center", size: 22, color: axisColor });
  }
  for (const tick of yTicks) {
    line([[left, y(tick)], [right, y(tick)]], gridColor, 1);
    label(String(tick), left - 11, y(tick), { align: "right", size: 22, color: axisColor });
  }
  line([[left, top], [left, bottom], [right, bottom]], axisColor, 1.5);
  if (xLabel) label(xLabel, (left + right) / 2, bottom + 48, { align: "center", size: 24 });
  if (yLabel) {
    context.save();
    context.translate(left - 58, (top + bottom) / 2);
    context.rotate(-Math.PI / 2);
    label(yLabel, 0, 0, { align: "center", size: 23 });
    context.restore();
  }
  return { x, y };
}

function trace(values, axes, color, width = 3, dash = []) {
  line(values.map(([t, value]) => [axes.x(t), axes.y(value)]), color, width, dash);
}

// Deterministic synthetic observations, not experimental sensor records.
function noise(sample, seed) {
  const value = Math.sin((sample + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return 2 * (value - Math.floor(value)) - 1;
}

function sensorValue(cycle, seed, offset, trend, phase) {
  return offset + trend * (cycle / 100) ** 1.7 +
    0.2 * Math.sin(cycle * 0.18 + phase) +
    0.09 * Math.sin(cycle * 0.7 + phase) +
    0.11 * noise(cycle, seed);
}

function lineLegend(x, y, labelText, color, dash = []) {
  line([[x, y], [x + 32, y]], color, 3, dash);
  label(labelText, x + 42, y, { size: 22 });
}

function drawTimeSeries() {
  const axes = plotAxes({ left: 91, top: 45, right: 611, bottom: 253 }, {
    xDomain: [0, 100], yDomain: [-1, 2],
    xTicks: [0, 25, 50, 75, 100], yTicks: [-1, 0, 1, 2],
    xLabel: plotLabels.cycles, yLabel: plotLabels.sensor,
  });
  const machineA = Array.from({ length: 101 }, (_, t) => [t, sensorValue(t, 1, -0.45, 1.5, 0)]);
  const machineB = Array.from({ length: 101 }, (_, t) => [t, sensorValue(t, 2, 0.65, 0.2, 1.4)]);
  trace(machineA, axes, colors[0], 3);
  trace(machineB, axes, colors[1], 3, [8, 5]);
  lineLegend(91, 19, plotLabels.machineA, colors[0]);
  lineLegend(348, 19, plotLabels.machineB, colors[1], [8, 5]);
}

function drawWindows() {
  const axes = plotAxes({ left: 91, top: 40, right: 611, bottom: 154 }, {
    xDomain: [0, 40], yDomain: [-1, 1],
    xTicks: [0, 10, 20, 30, 40], yTicks: [-1, 0, 1],
    yLabel: plotLabels.sensor,
  });
  label("L = 20  ·  s = 10", 91, 18, { weight: 600 });
  const samples = Array.from({ length: 40 }, (_, t) => [t,
    0.44 * Math.sin(t * 0.27) + 0.18 * Math.sin(t * 0.72) + 0.1 * noise(t, 3)]);
  trace(samples, axes, plotInk, 2.6);
  for (const [t, value] of samples) {
    context.beginPath();
    context.arc(axes.x(t), axes.y(value), 2.6, 0, Math.PI * 2);
    context.fillStyle = plotInk;
    context.fill();
  }

  const windowLength = 20;
  const stride = 10;
  for (let index = 0; index < 3; index++) {
    const begin = index * stride;
    const left = axes.x(begin);
    const width = axes.x(begin + windowLength) - left;
    const top = 194 + index * 35;
    context.fillStyle = colors[index] + "32";
    context.strokeStyle = colors[index];
    context.lineWidth = 2;
    context.fillRect(left, top, width, 26);
    context.strokeRect(left, top, width, 26);
    label("W" + (index + 1), left + width / 2, top + 13, {
      color: colors[index], size: 22, align: "center", weight: 650,
    });
  }
  label(plotLabels.cycles, 611, 309, { align: "right", size: 22 });
}

function marker(x, y, color, target, radius = 6) {
  context.save();
  context.beginPath();
  if (target) {
    context.moveTo(x, y - radius);
    context.lineTo(x - radius * 0.95, y + radius * 0.8);
    context.lineTo(x + radius * 0.95, y + radius * 0.8);
    context.closePath();
    context.strokeStyle = color;
    context.lineWidth = 2.4;
    context.stroke();
  } else {
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
  }
  context.restore();
}

function drawDomains() {
  const config = {
    xDomain: [-2.5, 2.5], yDomain: [-2.5, 2.5],
    xTicks: [-2, 0, 2], yTicks: [-2, 0, 2],
  };
  const before = plotAxes({ left: 70, top: 72, right: 286, bottom: 246 }, { ...config, xLabel: "x₁", yLabel: "x₂" });
  const after = plotAxes({ left: 390, top: 72, right: 600, bottom: 246 }, { ...config, xLabel: "z₁" });
  context.save();
  context.translate(626, 159);
  context.rotate(-Math.PI / 2);
  label("z₂", 0, 0, { align: "center", size: 23 });
  context.restore();
  label(plotLabels.before, 178, 53, { align: "center", size: 22, weight: 600 });
  label(plotLabels.after, 495, 53, { align: "center", size: 22, weight: 600 });
  marker(94, 19, colors[0], false, 6.5);
  label(plotLabels.source, 110, 19, { size: 23 });
  marker(355, 19, colors[1], true, 7);
  label(plotLabels.target, 371, 19, { size: 23 });

  const latent = Array.from({ length: 14 }, (_, i) => {
    const progress = i / 13;
    return [-1.1 + 2.2 * progress + 0.15 * noise(i, 4),
      -0.55 + 1.2 * progress + 0.48 * noise(i, 5)];
  });
  for (const [i, [z1, z2]] of latent.entries()) {
    const targetX = z1 + 0.19 * noise(i, 6);
    const targetY = z2 + 0.18 * noise(i, 7);
    marker(before.x(z1 - 1.05), before.y(z2 - 0.6), colors[0], false);
    marker(before.x(targetX + 1.05), before.y(targetY + 0.6), colors[1], true);
    marker(after.x(z1 - 0.07), after.y(z2 - 0.11), colors[0], false);
    marker(after.x(targetX + 0.11), after.y(targetY + 0.13), colors[1], true);
  }
  line([[305, 152], [341, 152]], plotInk, 2.5);
  line([[332, 144], [341, 152], [332, 160]], plotInk, 2.5);
}

function drawRemainingUsefulLife() {
  const observedEnd = 60;
  const predictedFailure = 95;
  const lastObservation = 0.45;
  const failureThreshold = 1;
  const slope = 0.008;
  const rul = predictedFailure - observedEnd;
  const curvature = (failureThreshold - lastObservation - slope * rul) / rul ** 2;

  const axes = plotAxes({ left: 91, top: 45, right: 611, bottom: 238 }, {
    xDomain: [0, 120], yDomain: [0, 1.3],
    xTicks: [0, 30, 60, 90, 120], yTicks: [0, 0.5, 1],
    yLabel: plotLabels.degradation,
  });
  lineLegend(91, 19, plotLabels.observed, colors[0]);
  lineLegend(350, 19, plotLabels.forecast, colors[1], [9, 6]);
  line([[axes.x(0), axes.y(failureThreshold)], [axes.x(120), axes.y(failureThreshold)]], colors[2], 2, [7, 5]);
  label(plotLabels.threshold, axes.x(2), axes.y(failureThreshold) - 16, { color: colors[2], size: 21 });
  line([[axes.x(observedEnd), axes.y(0)], [axes.x(observedEnd), axes.y(lastObservation)]], axisColor, 1.5, [5, 5]);
  line([[axes.x(predictedFailure), axes.y(0)], [axes.x(predictedFailure), axes.y(failureThreshold)]], axisColor, 1.5, [5, 5]);

  const observed = Array.from({ length: observedEnd + 1 }, (_, t) => [t,
    t === observedEnd ? lastObservation : Math.max(0, 0.05 + 0.4 * (t / observedEnd) ** 1.6 + 0.025 * noise(t, 8))]);
  const forecast = Array.from({ length: rul + 1 }, (_, i) => [observedEnd + i,
    lastObservation + slope * i + curvature * i ** 2]);
  trace(observed, axes, colors[0], 3);
  trace(forecast, axes, colors[1], 3, [9, 6]);
  marker(axes.x(predictedFailure), axes.y(failureThreshold), colors[2], false, 5.8);

  const bracketY = 285;
  line([[axes.x(observedEnd), bracketY - 6], [axes.x(observedEnd), bracketY],
    [axes.x(predictedFailure), bracketY], [axes.x(predictedFailure), bracketY - 6]], colors[1], 2);
  label("RUL = " + rul + " " + plotLabels.cycles.toLowerCase(), (axes.x(observedEnd) + axes.x(predictedFailure)) / 2, 307, {
    align: "center", color: colors[1], size: 22, weight: 650,
  });
  label(plotLabels.cycles, 611, 307, { align: "right", size: 22 });
}

function drawTransferComparison() {
  // Relative RMSE change: 100 × (transfer − target-only) / target-only.
  const transfers = [["A → B", -11], ["B → C", -3], ["C → A", 8]];
  const x = (value) => scale(value, [-15, 15], [135, 600]);
  const zero = x(0);
  const bottom = 240;
  const warm = "#ffbd8c";

  label(plotLabels.lowerError, x(-7.5), 25, { align: "center", color: colors[0] });
  label(plotLabels.higherError, x(7.5), 25, { align: "center", color: warm });
  for (const tick of [-15, -10, -5, 0, 5, 10, 15]) {
    line([[x(tick), 52], [x(tick), bottom]], tick === 0 ? axisColor : gridColor, tick === 0 ? 2 : 1);
    label(String(tick), x(tick), bottom + 21, { align: "center", size: 21, color: axisColor });
  }
  line([[x(-15), bottom], [x(15), bottom]], axisColor, 1.5);

  transfers.forEach(([pair, change], index) => {
    const y = 83 + index * 59;
    const end = x(change);
    const improvement = change < 0;
    const color = improvement ? colors[0] : warm;
    label(pair, 112, y, { align: "right", size: 24 });
    context.fillStyle = color;
    context.fillRect(Math.min(zero, end), y - 12, Math.abs(end - zero), 24);
    label((improvement ? "−" : "+") + Math.abs(change) + "%", end + (improvement ? -8 : 8), y,
      { align: improvement ? "right" : "left", color, size: 21, weight: 650 });
  });

  label("ΔRMSE (%)", zero, 296, { align: "center", size: 24 });
}

function showDiagram(index) {
  const diagram = diagrams[index];
  plotTitle.textContent = diagram.title;
  plotCaption.textContent = diagram.description;
  if (!context) return;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.setTransform(canvas.width / plotWidth, 0, 0, canvas.height / plotHeight, 0, 0);
  if (diagram.key === "windows") drawWindows();
  else if (diagram.key === "domains") drawDomains();
  else if (diagram.key === "rul") drawRemainingUsefulLife();
  else if (diagram.key === "transfer") drawTransferComparison();
  else drawTimeSeries();
}

function updatePlayback() {
  window.clearTimeout(timer);
  const actionLabel = playing ? copy.pause : copy.play;
  toggle.setAttribute("aria-label", actionLabel);
  toggle.title = actionLabel;
  toggle.querySelector(".play-icon").hidden = playing;
  toggle.querySelector(".pause-icon").hidden = !playing;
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
  const { url, position, subtitle: topic, summary, poster, mirror, width, focusX, portrait, diagram } = slides[slideIndex];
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
  media.classList.toggle("has-portrait-video", portrait);
  cover.style.setProperty("--media-x", focusX + "%");
  cover.style.setProperty("--media-y", position + "%");
  cover.style.setProperty("--media-width", width + "%");
  preloadNextSlide();
  typeSlideCopy(topic, summary);
  count.textContent = (slideIndex + 1) + " / " + slides.length;
  showDiagram(diagram);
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
