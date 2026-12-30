import type { KeyboardEvent } from "react"

/**
 * Whether a key press only confirms a word being composed, as when typing
 * Japanese. Key code 229 is for Safari.
 */
export const isComposing = (e: KeyboardEvent) =>
  e.nativeEvent.isComposing || e.keyCode === 229
