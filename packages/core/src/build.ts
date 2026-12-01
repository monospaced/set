/**
 * The library build's entry: the exports, plus the stylesheet so Vite writes
 * core.css. The types come from index.ts, which leaves the CSS out, so the
 * published declarations have no import a TypeScript consumer can't resolve.
 */
import "./styles.css";

export * from "./index.js";
