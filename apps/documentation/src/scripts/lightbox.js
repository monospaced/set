/**
 * Docs lightbox: puts a button over each `.docs-lightbox-item`, which opens a
 * copy of its media in the page's one dialog. The arrow buttons, the arrow
 * keys and swiping go through every item on the page, in order, stopping at
 * either end.
 */
import { mountGraphic } from "./graphics.js";

const dialog = document.querySelector(".docs-lightbox");
const bar = dialog.querySelector(".bar");
const stage = dialog.querySelector(".stage");
const status = dialog.querySelector(".status");
const captionText = document.getElementById("docs-lightbox-caption");
const closeButton = document.getElementById("docs-lightbox-close");
const nextButton = document.getElementById("docs-lightbox-next");
const previousButton = document.getElementById("docs-lightbox-previous");

/** How far a finger moves before it counts as a swipe, in CSS pixels. */
const SWIPE_DISTANCE = 40;

/** Each item with its names, its trigger and, once made, its slide. */
const entries = [];
let current = 0;

/** The item's larger version if it has one, otherwise a copy of its media. */
const createSlide = (item) => {
  const full = item.querySelector("template");
  const slide = document.createElement("div");
  slide.className = "slide";
  slide.append(
    full
      ? document.importNode(full.content, true)
      : item.querySelector(".media").firstElementChild.cloneNode(true),
  );

  // A copied video doesn't start muted, so the browser would block autoplay.
  for (const video of slide.querySelectorAll("video")) {
    video.muted = video.defaultMuted;
  }

  return slide;
};

/**
 * Empties the stage. Drawn graphics stay in it, hidden, because they read
 * their colors from the page and reopening one shouldn't draw a second.
 */
const clearStage = () => {
  for (const slide of [...stage.children]) {
    if (slide.querySelector(".docs-graphic")) slide.hidden = true;
    else slide.remove();
  }
};

const show = (index) => {
  const entry = entries[index];
  const { height, width } = entry.item.getBoundingClientRect();

  current = index;
  entry.slide ??= createSlide(entry.item);
  entry.slide.style.setProperty(
    "--docs-lightbox-ratio",
    String(width / height),
  );

  clearStage();
  entry.slide.hidden = false;
  if (!entry.slide.isConnected) stage.append(entry.slide);

  // With motion off the video has lost its autoplay, and keeps its still.
  for (const video of entry.slide.querySelectorAll("video[autoplay]")) {
    video.currentTime = 0;
  }

  captionText.textContent = entry.caption;
  dialog.setAttribute("aria-label", entry.label);
  previousButton.disabled = index === 0;
  nextButton.disabled = index === entries.length - 1;

  const graphic = entry.slide.querySelector(".docs-graphic");
  if (graphic && !entry.mounted) {
    entry.mounted = true;
    delete graphic.dataset.drawn;
    mountGraphic(graphic);
  }

  // Made ahead, so their images are loading before they're asked for.
  for (const neighbor of [entries[index - 1], entries[index + 1]]) {
    if (neighbor) neighbor.slide ??= createSlide(neighbor.item);
  }
};

const open = (index) => {
  status.textContent = "";
  show(index);
  dialog.showModal();
  closeButton.focus();
};

const step = (offset) => {
  const entry = entries[current + offset];
  if (!entry) return;

  show(current + offset);
  status.textContent = entry.label;

  // A disabled button can't keep the focus.
  if (previousButton.disabled && document.activeElement === previousButton) {
    nextButton.focus();
  } else if (nextButton.disabled && document.activeElement === nextButton) {
    previousButton.focus();
  }

  // The page follows along behind, ready for the lightbox to close.
  entry.item.scrollIntoView({ block: "center" });
};

/** Goes to the item on that side, which depends on the writing direction. */
const stepToward = (side) => {
  const forward =
    getComputedStyle(dialog).direction === "rtl" ? "left" : "right";
  step(side === forward ? 1 : -1);
};

/**
 * An item's caption, its own or its figure's, and a label that adds its place
 * in a figure whose caption it shares.
 */
const getNames = (item) => {
  const own = item.dataset.label;
  if (own) return { caption: own, label: own };

  const figure = item.closest("figure");
  if (!figure) return { caption: "", label: "" };

  const caption = figure.querySelector("figcaption")?.textContent.trim() ?? "";
  const items = [...figure.querySelectorAll(".docs-lightbox-item")];
  const label =
    items.length > 1
      ? `${caption}, ${items.indexOf(item) + 1} of ${items.length}`
      : caption;
  return { caption, label };
};

for (const item of document.querySelectorAll(".docs-lightbox-item")) {
  const index = entries.length;
  const { caption, label } = getNames(item);

  const trigger = document.createElement("button");
  trigger.className = "trigger";
  trigger.type = "button";
  trigger.setAttribute("aria-haspopup", "dialog");
  const text = document.createElement("span");
  text.className = "visually-hidden";
  text.textContent = `Enlarge ${label}`;
  trigger.append(text);
  trigger.addEventListener("click", () => open(index));
  item.append(trigger);

  entries.push({ caption, item, label, trigger });
}

previousButton.addEventListener("click", () => step(-1));
nextButton.addEventListener("click", () => step(1));
closeButton.addEventListener("click", () => dialog.close());

// Anywhere but the bar, where a click may be a near miss for a button.
dialog.addEventListener("click", (event) => {
  if (!bar.contains(event.target)) dialog.close();
});

dialog.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

  event.preventDefault();
  stepToward(event.key === "ArrowRight" ? "right" : "left");
});

let swipeStart;

const onTouchStart = ({ touches }) => {
  // A second finger is a pinch, and a zoomed page needs its own panning.
  const zoomed = (window.visualViewport?.scale ?? 1) > 1.05;
  swipeStart =
    touches.length === 1 && !zoomed
      ? { x: touches[0].clientX, y: touches[0].clientY }
      : undefined;
};

// Steps as soon as the finger has gone far enough, and once per touch.
const onTouchMove = ({ touches }) => {
  if (!swipeStart) return;

  const x = touches[0].clientX - swipeStart.x;
  const y = touches[0].clientY - swipeStart.y;
  if (Math.hypot(x, y) < SWIPE_DISTANCE) return;

  swipeStart = undefined;
  // Swiping left pulls in the item on the right.
  if (Math.abs(x) > Math.abs(y)) stepToward(x < 0 ? "right" : "left");
};

dialog.addEventListener("touchstart", onTouchStart, { passive: true });
dialog.addEventListener("touchmove", onTouchMove, { passive: true });

// The event comes late, so the dialog may already be open again.
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  clearStage();
  entries[current].trigger.focus({ preventScroll: true });
});
