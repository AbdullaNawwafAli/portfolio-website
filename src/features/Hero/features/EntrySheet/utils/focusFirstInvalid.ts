/** Takes the Admin to the first problem after a refused save */
export function focusFirstInvalid(formId: string) {
  // The errors are only on the page after the next render
  setTimeout(() => {
    document
      .getElementById(formId)
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus()
  })
}
