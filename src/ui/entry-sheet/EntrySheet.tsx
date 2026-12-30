"use client"
import DiscardChangesDialog from "@/ui/DiscardChangesDialog"
import { useUnsavedChangesWarning } from "@/ui/form/useUnsavedChangesWarning"
import { Button } from "@/ui/shadcn/button"
import { Sheet, SheetContent, SheetTrigger } from "@/ui/shadcn/sheet"
import { Skeleton } from "@/ui/shadcn/skeleton"
import {
  type QueryKey,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query"
import { ChevronRight } from "lucide-react"
import { type ComponentType, useId, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { toast } from "sonner"
import EntryList, { type EntryListProps } from "./EntryList"
import EntryLoadError from "./EntryLoadError"
import { FormHeader, ListHeader } from "./EntrySheetHeaders"
import EntryUndo from "./EntryUndo"
import type { EntryFormProps } from "./types"
import useDeferredDelete from "./useDeferredDelete"

interface EntrySheetProps<T extends { id: string }> extends Pick<
  EntryListProps<T>,
  | "title"
  | "noun"
  | "Icon"
  | "getName"
  | "renderCard"
  | "isOngoing"
  | "displayMode"
> {
  queryOptions: UseQueryOptions<T[], Error, T[]> & { queryKey: QueryKey }
  deleteEntry: (id: string) => Promise<unknown>
  Form: ComponentType<EntryFormProps<T>>
}

type View<T> = { mode: "list" } | { mode: "form"; entry?: T }

/** Where leaving the form leads */
type Destination = "list" | "closed"

/**
 * A button that opens a sheet of entries, which the Admin can add, edit and
 * delete. The sheet shows either the list or the form.
 *
 * - Changes of view use flushSync, so that what gets focus next is on the page.
 * - Going back to the list restores its scroll position and focuses the Edit
 *   button of the entry, or the Add button without one.
 * - Leaving a form with unsaved changes asks first. Escape goes back one step
 *   instead of closing the whole sheet.
 * - Only the form has a description, so the list opts out of aria-describedby.
 */
const EntrySheet = <T extends { id: string }>({
  title,
  noun,
  Icon,
  queryOptions,
  deleteEntry,
  getName,
  renderCard,
  Form,
  isOngoing,
  displayMode,
}: EntrySheetProps<T>) => {
  const queryClient = useQueryClient()
  const { data, isPending, isError, isFetching, refetch } =
    useQuery(queryOptions)

  const [open, setOpen] = useState(false)
  const [view, setView] = useState<View<T>>({ mode: "list" })
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [leavingTo, setLeavingTo] = useState<Destination | null>(null)
  const [savedId, setSavedId] = useState<string | null>(null)

  const formId = useId()
  const contentRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const undoRef = useRef<HTMLButtonElement>(null)
  const listScroll = useRef(0)
  const lastEditedId = useRef<string | undefined>(undefined)
  const focusBeforeDialog = useRef<HTMLElement | null>(null)

  const { undoable, hiddenIds, remove, undo } = useDeferredDelete<T>({
    queryKey: queryOptions.queryKey,
    deleteEntry,
    onError: () => toast.error(`Failed to delete ${noun}. Please try again.`),
  })

  const entries = data?.filter((entry) => !hiddenIds.includes(entry.id))
  const isForm = view.mode === "form"
  const editedEntry = isForm ? view.entry : undefined
  const hasUnsavedChanges = open && isForm && isDirty

  useUnsavedChangesWarning(hasUnsavedChanges)

  const findEntry = (id: string) =>
    bodyRef.current?.querySelector<HTMLElement>(`[data-entry-id="${id}"]`)

  const focusInList = (id?: string) => {
    const target =
      (id && findEntry(id)?.querySelector<HTMLElement>("[data-entry-edit]")) ||
      contentRef.current?.querySelector<HTMLElement>("[data-entry-add]")
    target?.focus({ preventScroll: true })
  }

  const openForm = (entry?: T) => {
    listScroll.current = bodyRef.current?.scrollTop ?? 0
    lastEditedId.current = entry?.id
    flushSync(() => {
      setSavedId(null)
      setIsDirty(false)
      setView({ mode: "form", entry })
    })
    if (!bodyRef.current) return
    bodyRef.current.scrollTop = 0
    bodyRef.current
      .querySelector<HTMLElement>("input, textarea")
      ?.focus({ preventScroll: true })
  }

  const showList = () => {
    flushSync(() => {
      setIsDirty(false)
      setView({ mode: "list" })
    })
    if (bodyRef.current) bodyRef.current.scrollTop = listScroll.current
  }

  const leaveForm = (destination: Destination) => {
    if (destination === "closed") return setOpen(false)
    showList()
    focusInList(lastEditedId.current)
  }

  const requestLeave = (destination: Destination) => {
    if (isSaving) return
    if (!hasUnsavedChanges) return leaveForm(destination)

    focusBeforeDialog.current = document.activeElement as HTMLElement | null
    setLeavingTo(destination)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) return requestLeave("closed")
    setView({ mode: "list" })
    setIsDirty(false)
    setSavedId(null)
    setOpen(true)
  }

  const handleSave = async (request: () => Promise<string>) => {
    setIsSaving(true)
    try {
      const id = await request()
      await queryClient.invalidateQueries({ queryKey: queryOptions.queryKey })
      showList()
      setSavedId(id)
      findEntry(id)?.scrollIntoView({ block: "nearest" })
      focusInList(id)
      toast(`${noun[0].toUpperCase()}${noun.slice(1)} saved`)
    } catch {
      toast.error(`Failed to save ${noun}. Please try again.`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = (entry: T) => {
    flushSync(() => remove(entry))
    undoRef.current?.focus()
  }

  const handleUndo = () => {
    const entry = flushSync(undo)
    if (!entry || isForm) return
    findEntry(entry.id)?.scrollIntoView({ block: "nearest" })
    focusInList(entry.id)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button variant="outline" className="bio-action">
          {title} <ChevronRight />
        </Button>
      </SheetTrigger>
      <SheetContent
        ref={contentRef}
        side="right"
        showCloseButton={false}
        className="entry-sheet sm:max-w-xl"
        {...(!isForm && { "aria-describedby": undefined })}
        onEscapeKeyDown={(e) => {
          if (!isForm) return
          e.preventDefault()
          requestLeave("list")
        }}
      >
        {isForm ? (
          <FormHeader
            listTitle={title}
            heading={
              editedEntry ? `Edit ${getName(editedEntry)}` : `New ${noun}`
            }
            formId={formId}
            isSaving={isSaving}
            onBack={() => requestLeave("list")}
          />
        ) : (
          <ListHeader
            title={title}
            noun={noun}
            canAdd={!displayMode && !!entries?.length}
            onAdd={() => openForm()}
          />
        )}

        <div ref={bodyRef} className="hero-sheet-body">
          {isForm ? (
            <Form
              entry={editedEntry}
              formId={formId}
              onDirtyChange={setIsDirty}
              onSave={handleSave}
            />
          ) : (
            <>
              {isPending && <Skeleton className="h-40 shrink-0" />}
              {isError && (
                <EntryLoadError
                  title={title}
                  displayMode={displayMode}
                  isRetrying={isFetching}
                  onRetry={() => refetch()}
                />
              )}
              {entries && (
                <EntryList
                  title={title}
                  noun={noun}
                  Icon={Icon}
                  entries={entries}
                  savedId={savedId}
                  getName={getName}
                  renderCard={renderCard}
                  isOngoing={isOngoing}
                  displayMode={displayMode}
                  onAdd={() => openForm()}
                  onEdit={openForm}
                  onDelete={handleDelete}
                />
              )}
            </>
          )}
        </div>

        {!displayMode && (
          <EntryUndo
            name={undoable ? getName(undoable) : undefined}
            buttonRef={undoRef}
            onUndo={handleUndo}
          />
        )}

        <DiscardChangesDialog
          open={leavingTo !== null}
          onKeepEditing={() => setLeavingTo(null)}
          onDiscard={() => {
            setLeavingTo(null)
            if (leavingTo) leaveForm(leavingTo)
          }}
          onClosed={() => {
            if (focusBeforeDialog.current?.isConnected) {
              focusBeforeDialog.current.focus()
            } else {
              focusInList(lastEditedId.current)
            }
          }}
        />
      </SheetContent>
    </Sheet>
  )
}

export default EntrySheet
