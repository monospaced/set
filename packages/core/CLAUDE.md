# Core components

Each prop is documented twice, for different readers. Don't copy one into the other.

- **JSDoc on the props type** is an editor hint. One short sentence saying what the prop is, plus `@default` if it has one. No conditions, usage advice, emitted attributes or rationale.
- **`description` in `SET_*_SPEC`** is the documentation. People read it in Storybook and agents read it before using the component. Say what the prop does, what its values mean, when to use it and what the consumer must handle. Keep it short when the prop is obvious.
- **Conditions** go in the SPEC's `ignoredWhen` and `requiredWhen`, not in either text.

```ts
// Props type
/** Activity-indicator state. */
activity?: SetButtonActivity;

// SPEC
activity: {
  description:
    "Opts into the activity indicator and sets its state. `idle` primes it […]; `busy` reveals the spinner […]",
  type: { kind: "enum", values: ["idle", "busy"] },
},
```

HTML props are typed `string`, like escaped text, so their JSDoc says HTML: `/** Panel content, as HTML. */`. Don't add warnings about trusted or sanitized content: the README covers that once.

When you change a prop's behavior, update the SPEC. The JSDoc rarely changes. Before finishing, check that every fact in the JSDoc is also in the SPEC, then cut the JSDoc to one sentence. Props with no SPEC entry, such as those of `renderSetPosterImage`, keep what they need in the JSDoc.
