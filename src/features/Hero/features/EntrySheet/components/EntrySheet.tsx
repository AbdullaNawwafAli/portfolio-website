"use client"
import { Button } from "@/ui/shadcn/button"
import { Empty, EmptyHeader, EmptyTitle } from "@/ui/shadcn/empty"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/ui/shadcn/sheet"
import { Skeleton } from "@/ui/shadcn/skeleton"
import {
  type QueryKey,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query"
import { ArrowLeft, ChevronRight, Plus } from "lucide-react"
import {
  type ComponentType,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react"
import { flushSync } from "react-dom"
import { toast } from "sonner"
import useDeferredDelete from "../hooks/useDeferredDelete"
import type { EntryFormProps } from "../types/entryForm"
import DiscardChangesDialog from "./DiscardChangesDialog"
import EntryActions from "./EntryActions"

interface EntrySheetProps<T extends { id: string }> {
  title: string
  description: string
  /** What one entry is called, in lower case: "work entry" */
  noun: string
  queryOptions: UseQueryOptions<T[], Error, T[]> & { queryKey: QueryKey }
  deleteEntry: (id: string) => Promise<unknown>
  getName: (entry: T) => string
  /** The actions are left out for visitors */
  renderCard: (entry: T, actions: ReactNode) => ReactNode
  Form: ComponentType<EntryFormProps<T>>
  /** For visitors: nothing can be changed */
  displayMode?: boolean
}

type View<T> = { mode: "list" } | { mode: "form"; entry?: T }

/** Where leaving the form leads */
type Destination = "list" | "closed"

/** A sheet listing entries, which the Admin can add, edit and delete */
const EntrySheet = <T extends { id: string }>({
  title,
  description,
  noun,
  queryOptions,
  deleteEntry,
  getName,
  renderCard,
  Form,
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

  useEffect(() => {
    if (!hasUnsavedChanges) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [hasUnsavedChanges])

  const findEntry = (id: string) =>
    bodyRef.current?.querySelector<HTMLElement>(`[data-entry-id="${id}"]`)

  /** Focuses an entry's Edit button, or the Add button without an entry */
  const focusInList = (id?: string) => {
    const target =
      (id && findEntry(id)?.querySelector<HTMLElement>("[data-entry-edit]")) ||
      contentRef.current?.querySelector<HTMLElement>("[data-entry-add]")
    target?.focus({ preventScroll: true })
  }

  const openForm = (entry?: T) => {
    listScroll.current = bodyRef.current?.scrollTop ?? 0
    lastEditedId.current = entry?.id
    // Rendered at once, so that there is a field to focus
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

  /** Asks first when there is something to lose */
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

  const list = (
    <>
      {isPending && <Skeleton className="h-40 shrink-0" />}
      {isError &&
        (displayMode ? (
          <p>{title} could not be loaded. Please refresh the page.</p>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <p>{title} could not be loaded.</p>
            <Button
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              {isFetching ? "Retrying..." : "Retry"}
            </Button>
          </div>
        ))}
      {entries?.length === 0 &&
        (displayMode ? (
          <p>No {title.toLowerCase()} added yet.</p>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No {title.toLowerCase()} added yet</EmptyTitle>
            </EmptyHeader>
            <Button data-entry-add onClick={() => openForm()}>
              <Plus /> Add your first {noun}
            </Button>
          </Empty>
        ))}
      {entries && entries.length > 0 && (
        <ul className="flex flex-col gap-4">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="entry-item"
              data-entry-id={entry.id}
              data-saved={entry.id === savedId || undefined}
            >
              {renderCard(
                entry,
                displayMode ? null : (
                  <EntryActions
                    name={getName(entry)}
                    onEdit={() => openForm(entry)}
                    onDelete={() => handleDelete(entry)}
                  />
                )
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  )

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
        className="sm:max-w-xl"
        onEscapeKeyDown={(e) => {
          if (!isForm) return
          // Escape goes back one step instead of closing the whole sheet
          e.preventDefault()
          requestLeave("list")
        }}
      >
        {isForm ? (
          <SheetHeader className="flex-row items-center gap-2 pr-12">
            <Button
              variant="ghost"
              size="icon"
              className="-ml-2 pointer-coarse:size-11"
              onClick={() => requestLeave("list")}
              disabled={isSaving}
              aria-label={`Back to ${title.toLowerCase()}`}
            >
              <ArrowLeft />
            </Button>
            <SheetTitle className="min-w-0 wrap-anywhere">
              {editedEntry ? `Edit ${getName(editedEntry)}` : `New ${noun}`}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Fill in the details, then save.
            </SheetDescription>
          </SheetHeader>
        ) : (
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>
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
            list
          )}
        </div>

        {!displayMode && (
          // In the sheet because it is modal: a toast outside it can't be used
          <div role="status" className="entry-undo-region">
            {undoable && (
              <div className="entry-undo">
                <span className="min-w-0 wrap-anywhere">
                  {getName(undoable)} deleted
                </span>
                <Button
                  ref={undoRef}
                  variant="outline"
                  size="sm"
                  className="pointer-coarse:h-11"
                  onClick={handleUndo}
                  aria-label={`Undo deleting ${getName(undoable)}`}
                >
                  Undo
                </Button>
              </div>
            )}
          </div>
        )}

        <SheetFooter>
          {isForm ? (
            <>
              {/* Keyed: if React turned the "New" button into this one mid-click,
                  that click would submit the empty form */}
              <Button
                key="save"
                type="submit"
                form={formId}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save"}
              </Button>
              <Button
                variant="outline"
                onClick={() => requestLeave("list")}
                disabled={isSaving}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              {!displayMode && !!entries?.length && (
                <Button key="new" data-entry-add onClick={() => openForm()}>
                  <Plus /> New {noun}
                </Button>
              )}
              <SheetClose asChild>
                <Button variant="outline">Close</Button>
              </SheetClose>
            </>
          )}
        </SheetFooter>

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
