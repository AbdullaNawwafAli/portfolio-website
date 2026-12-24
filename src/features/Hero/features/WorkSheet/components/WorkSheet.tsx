"use client"
import createWorkQueryOptions from "../hooks/createWorkQueryOptions"
import { Button } from "@/ui/shadcn/button"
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
import { useQuery } from "@tanstack/react-query"
import { ChevronRight } from "lucide-react"
import WorkCard from "./WorkCard"
import { useState } from "react"

interface WorkSheetProps {
  displayMode?: boolean
}

const WorkSheet = ({ displayMode }: WorkSheetProps) => {
  const [addNewEntry, setAddNewEntry] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isFormSubmitting, setIsFormSubmitting] = useState(false)
  const { data, isPending, isError } = useQuery(
    createWorkQueryOptions({ staleTime: 1000 * 60 * 5 })
  )
  const isFormOpen = addNewEntry || editingId !== null

  const closeForm = () => {
    setAddNewEntry(false)
    setEditingId(null)
  }

  return (
    <Sheet onOpenChange={(open) => !open && closeForm()}>
      <SheetTrigger asChild>
        <Button variant="outline" className="bio-action">
          Work <ChevronRight />
        </Button>
      </SheetTrigger>
      <SheetContent side={"right"} className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Work</SheetTitle>
          <SheetDescription>Roles, most recent first.</SheetDescription>
        </SheetHeader>
        <div className="hero-sheet-body">
          {isPending && <Skeleton className="h-40 shrink-0" />}
          {isError && <p>Work could not be loaded. Please refresh the page.</p>}
          {data?.length === 0 && !addNewEntry && <p>No work added yet.</p>}
          {data?.map((work) => (
            <WorkCard
              data={work}
              // Remount when switching modes so the form starts from saved values
              key={`${work.id}-${editingId === work.id}`}
              formMode={editingId === work.id}
              editAllowed={!displayMode && !isFormOpen}
              onEdit={() => setEditingId(work.id)}
              onFormClose={closeForm}
              setIsFormSubmitting={setIsFormSubmitting}
            />
          ))}
          {addNewEntry && (
            <WorkCard
              formMode={true}
              onFormClose={closeForm}
              setIsFormSubmitting={setIsFormSubmitting}
            />
          )}
        </div>
        <SheetFooter>
          {isFormOpen ? (
            <>
              <Button
                type="submit"
                form="work-form"
                disabled={isFormSubmitting}
              >
                {isFormSubmitting ? "Saving..." : "Save"}
              </Button>
              <Button
                variant="outline"
                onClick={closeForm}
                disabled={isFormSubmitting}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              {!displayMode && (
                <Button onClick={() => setAddNewEntry(true)}>New Entry</Button>
              )}

              <SheetClose asChild>
                <Button variant="outline">Close</Button>
              </SheetClose>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default WorkSheet
