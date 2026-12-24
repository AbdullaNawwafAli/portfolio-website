export interface EntryFormProps<T> {
  /** Left out when adding a new entry */
  entry?: T
  /** Ties the form to the Save button in the sheet's footer */
  formId: string
  onDirtyChange: (isDirty: boolean) => void
  /** Runs the request, which returns the saved entry's id, and closes the form */
  onSave: (request: () => Promise<string>) => Promise<void>
}
