import { processMarkdown } from "@monospaced/set-markdown";

import { specToArgTypes, specToComponentDescription } from "../../spec.js";
import { renderSetButton } from "../button/button.js";
import { renderSetSpinner } from "../spinner/spinner.js";
import { renderSetProse, SET_PROSE_SPEC, type SetProseProps } from "./prose.js";

const baseArgTypes = specToArgTypes(SET_PROSE_SPEC);

const meta = {
  argTypes: baseArgTypes,
  parameters: {
    docs: {
      description: {
        component: specToComponentDescription(SET_PROSE_SPEC),
      },
    },
    padding: "4.2rem 3rem",
  },
  title: "Typographic/Prose",
};

export default meta;

const markdown = `# An \`h1\` heading

This is a paragraph, lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.

_Emphasis_, \`code\`, ~~deleted~~,  and **bold**.

Here's a link to [a website](https://monospaced.com), to a [local
doc](/), and to a [section heading in the current
doc](#an-h2-heading). Here's a footnote [^1] and another one [^2]. And an autolink literal www.monospaced.com.

[^1]: Footnote text goes here.
[^2]: Another footnote

Colour chips are supported \`#ff69b4\`

## An \`h2\` heading

> One more attribute the modern typographer must have: the capacity for taking great pains with seemingly unimportant detail. To him, one typographical point must be as important as one inch, and he must harden his heart against the accusation of being too&nbsp;fussy.

[Hans P. Schmoller](http://www.germandesigners.net/designers/hans_peter_schmoller), in _Book Design Today_, _Printing Review_, Spring 1951

### An \`h3\` heading

Itemised lists look like

- this one
- that one
- the other one

Here's a numbered list

1.  first item
1.  second item
1.  third item
1.  fourth item
1.  fifth item
1.  sixth item
1.  seventh item
1.  eighth item
1.  ninth item
1.  tenth item

Now a nested list

1. First, get these ingredients
   - carrots
   - celery
   - lentils
2. Boil some water.
3. Dump everything in the pot

Do not bump wooden spoon or it will fall

#### An \`h4\` heading

Here's some code samples

\`\`\`
define foo() {
  print "bar";
}
\`\`\`

\`\`\`js
/* JavaScript */

console.log("oO0 iIlL1 g9qCGQ ~-+=>->");

function updateGutters(cm) {
  var gutters = cm.display.gutters,
      specs = cm.options.gutters;

  removeChildren(gutters);

  for (var i = 0; i < specs.length; ++i) {
    var gutterClass = specs[i];
    var gElt = gutters.appendChild(
      elt(
        "div",
        null,
        "CodeMirror-gutter " + gutterClass
      )
    );
    if (gutterClass == "CodeMirror-linenumbers") {
      cm.display.lineGutter = gElt;
      gElt.style.width = (cm.display.lineNumWidth || 1) + "px";
    }
  }
  gutters.style.display = i ? "" : "none";
  updateGutterSpace(cm);

  return false;
}
const total = price * quantity + tax;
\`\`\`

\`\`\`diff
@@ -1,4 +1,4 @@
 function updateGutters(cm) {
-  var gutters = cm.display.gutters,
-      specs = cm.options.gutters;
+  const { gutters } = cm.display;
+  const { gutters: specs } = cm.options;
   removeChildren(gutters);
\`\`\`

##### An \`h5\` heading

Images can be specified like so

![Monospaced](https://res.cloudinary.com/monospaced/image/upload/w_640,h_480,c_fill/v1789250805/2018-04-20_15.28.26--cyan--mid.png)

A horizontal rule follows.

---

###### An \`h6\` heading

Tables look like this

| Tables        |      Are       |  Cool |
| :------------ | :------------: | ----: |
| col 2 is      | centre-aligned |   £12 |
| col 3 is      | right-aligned  | £1600 |
| zebra stripes |    are neat    |    £1 |

Hamburgefonstiv

---

1. ## First \`h2\` item

   A short paragraph introducing the first item.

   - A related bullet
     - A nested bullet
     - Another nested bullet
   - Another bullet
   1. A nested numbered point
   1. Another numbered point

   A closing paragraph with a bit more detail.

1. ## Second \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

1. ## Third \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

1. ## Forth \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

1. ## Fifth \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

1. ## Sixth \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

1. ## Seventh \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

1. ## Eighth \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

1. ## Ninth \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

1. ## Tenth \`h2\` item
   Another paragraph to set the scene.
   - Bullet one
   - Bullet two
   1. Step one
   1. Step two
   1. Step three

   Final paragraph to wrap up this item.

## Smaller ideas

1. ### First \`h3\` item

   A quick paragraph for the smaller section.

   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Second \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Third \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Forth \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Fifth \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Sixth \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Seventh \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Eighth \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Ninth \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.

1. ### Tenth \`h3\` item
   A quick paragraph for the smaller section.
   - A short bullet
   - Another bullet
   1. First sub-step
   1. Second sub-step

   Closing line for this item.
`;

export const Default = {
  args: {
    align: "start",
    hangingPunctuation: undefined,
    id: "",
    linkVisited: true,
    measured: true,
    monospaced: false,
    responsive: false,
    streaming: false,
    tone: "default",
    children: processMarkdown(markdown),
  } satisfies SetProseProps,
  render: (args: SetProseProps) => renderSetProse({ ...args }),
};

const STREAMING_DEMO_TAG_NAME = "set-story-streaming";
const STREAMING_WAIT = 1500;
const STREAMING_STALL = 4000;

// Replaces only the blocks that changed, so finished ones keep their selection,
// focus and scroll position.
const updateBlocks = (prose: Element, html: string): void => {
  const template = document.createElement("template");
  template.innerHTML = html;

  const current = [...prose.childNodes];
  const next = [...template.content.childNodes];

  next.forEach((node, index) => {
    const existing = current[index];
    if (!existing) prose.append(node);
    else if (!existing.isEqualNode(node)) existing.replaceWith(node);
  });
  current.slice(next.length).forEach((node) => node.remove());
};

// Plays the app's part: a wait, uneven chunks, a stall partway, then the end.
class StreamingDemoElement extends HTMLElement {
  #timer: number | undefined;

  #onClick = (event: Event) => {
    if (event.target instanceof Element && event.target.closest("button")) {
      this.#stream();
    }
  };

  connectedCallback(): void {
    this.addEventListener("click", this.#onClick);
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.#onClick);
    window.clearTimeout(this.#timer);
  }

  #stream(): void {
    const prose = this.querySelector(".set-prose");
    if (!prose) return;

    const words = markdown.split(/(?<=\s)/);
    const stallAt = words.indexOf("tempor ") + 1;
    let count = 0;

    const next = () => {
      count = Math.min(
        count + 1 + Math.floor(Math.random() * 8),
        count < stallAt ? stallAt : words.length,
      );
      const done = count === words.length;

      updateBlocks(
        prose,
        processMarkdown(words.slice(0, count).join(""), { streaming: !done }),
      );
      prose.toggleAttribute("data-streaming", !done);

      if (!done) {
        this.#timer = window.setTimeout(
          next,
          count === stallAt ? STREAMING_STALL : 40 + Math.random() * 160,
        );
      }
    };

    window.clearTimeout(this.#timer);
    prose.removeAttribute("data-streaming");
    prose.innerHTML = renderSetSpinner({
      label: "Streaming…",
      labelVisibility: "visible",
    });
    this.#timer = window.setTimeout(next, STREAMING_WAIT);
  }
}

if (!customElements.get(STREAMING_DEMO_TAG_NAME)) {
  customElements.define(STREAMING_DEMO_TAG_NAME, StreamingDemoElement);
}

export const Streaming = {
  args: {
    children: "",
  } satisfies SetProseProps,
  render: (args: SetProseProps) =>
    `<${STREAMING_DEMO_TAG_NAME}>${renderSetButton({
      label: "Stream",
      size: "sm",
    })}<br><br>${renderSetProse(args)}</${STREAMING_DEMO_TAG_NAME}>`,
};
