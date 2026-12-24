/** Lets "male" find "Malé" */
export const withoutAccents = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "")
