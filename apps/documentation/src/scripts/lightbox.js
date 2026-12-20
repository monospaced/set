/**
 * Docs lightbox: puts a button over each `.docs-lightbox-item`, which opens a
 * copy of its media in the page's one dialog.
 */
import { mountGraphic } from "./graphics.js";

const dialog = document.querySelector(".docs-lightbox");
const stage = dialog.querySelector(".stage");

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

const enhance = (item, label) => {
  let slide;

  const open = () => {
    const { height, width } = item.getBoundingClientRect();
    const isNew = !slide;
    slide ??= createSlide(item);
    slide.style.setProperty("--docs-lightbox-ratio", String(width / height));

    clearStage();
    slide.hidden = false;
    if (!slide.isConnected) stage.append(slide);
    dialog.setAttribute("aria-label", label);
    dialog.showModal();

    const graphic = slide.querySelector(".docs-graphic");
    if (isNew && graphic) {
      delete graphic.dataset.drawn;
      mountGraphic(graphic);
    }
  };

  const trigger = document.createElement("button");
  trigger.className = "trigger";
  trigger.type = "button";
  trigger.setAttribute("aria-haspopup", "dialog");
  const text = document.createElement("span");
  text.className = "visually-hidden";
  text.textContent = `Enlarge ${label}`;
  trigger.append(text);
  trigger.addEventListener("click", open);
  item.append(trigger);
};

for (const figure of document.querySelectorAll("figure")) {
  const caption = figure.querySelector("figcaption")?.textContent.trim() ?? "";
  const items = [...figure.querySelectorAll(".docs-lightbox-item")];

  items.forEach((item, index) => {
    enhance(
      item,
      items.length > 1
        ? `${caption}, ${index + 1} of ${items.length}`
        : caption,
    );
  });
}

// Anywhere closes it, the close button included.
dialog.addEventListener("click", () => dialog.close());
// The event comes late, so the dialog may already be open again.
dialog.addEventListener("close", () => {
  if (!dialog.open) clearStage();
});
