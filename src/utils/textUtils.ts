import type { KeyboardEvent } from "react"

/** Lets "male" find "Malé" */
export const withoutAccents = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "")

const numerals: [number, string][] = [
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
]

/** Writes a whole number above 0 in Roman numerals. */
export function romanNumeral(value: number) {
  let rest = value
  let result = ""
  for (const [amount, numeral] of numerals) {
    while (rest >= amount) {
      result += numeral
      rest -= amount
    }
  }
  return result
}

/**
 * Whether a key press only confirms a word being composed, as when typing
 * Japanese. Key code 229 is for Safari.
 */
export const isComposing = (e: KeyboardEvent) =>
  e.nativeEvent.isComposing || e.keyCode === 229
