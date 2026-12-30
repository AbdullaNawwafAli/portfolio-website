/**
 * Takes the Admin to the first problem after a refused save. It waits for the
 * next render, which puts the errors on the page.
 */
export function focusFirstInvalid(formId: string) {
  setTimeout(() => {
    document
      .getElementById(formId)
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus()
  })
}
