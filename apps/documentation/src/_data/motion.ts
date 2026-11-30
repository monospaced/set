/**
 * Motion page metadata and hero content, available as `data.motion.*`.
 */
export default {
  strapline:
    "Set's motion tokens set the durations and easing curves for transitions, and the frame rates for stepped animation. Use them so motion stays consistent.",
  title: "Motion",
} as const;

export type MotionData = typeof import("./motion").default;
