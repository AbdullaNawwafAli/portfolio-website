"use client"
import createEducationQueryOptions from "../hooks/createEducationQueryOptions"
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
import EducationCard from "./EducationCard"
import { useState } from "react"

interface EducationSheetProps {
  displayMode?: boolean
}

const EducationSheet = ({ displayMode }: EducationSheetProps) => {
  const [addNewEntry, setAddNewEntry] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isFormSubmitting, setIsFormSubmitting] = useState(false)
  const { data, isPending, isError } = useQuery(
    createEducationQueryOptions({ staleTime: 1000 * 60 * 5 })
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
          Education <ChevronRight />
        </Button>
      </SheetTrigger>
      <SheetContent side={"right"} className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Education</SheetTitle>
          <SheetDescription>Courses, most recent first.</SheetDescription>
        </SheetHeader>
        <div className="hero-sheet-body">
          {isPending && <Skeleton className="h-40 shrink-0" />}
          {isError && (
            <p>Education could not be loaded. Please refresh the page.</p>
          )}
          {data?.length === 0 && !addNewEntry && <p>No education added yet.</p>}
          {data?.map((entry) => (
            <EducationCard
              data={entry}
              // Remount when switching modes so the form starts from saved values
              key={`${entry.id}-${editingId === entry.id}`}
              formMode={editingId === entry.id}
              editAllowed={!displayMode && !isFormOpen}
              onEdit={() => setEditingId(entry.id)}
              onFormClose={closeForm}
              setIsFormSubmitting={setIsFormSubmitting}
            />
          ))}
          {addNewEntry && (
            <EducationCard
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
                form="education-form"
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

export default EducationSheet
