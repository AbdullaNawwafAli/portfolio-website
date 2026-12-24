"use client"
import createSkillsQueryOptions from "../hooks/createSkillsQueryOptions"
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
import SkillGroupCard from "./SkillGroupCard"
import { useState } from "react"

interface SkillsSheetProps {
  displayMode?: boolean
}

const SkillsSheet = ({ displayMode }: SkillsSheetProps) => {
  const [addNewEntry, setAddNewEntry] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isFormSubmitting, setIsFormSubmitting] = useState(false)
  const { data, isPending, isError } = useQuery(
    createSkillsQueryOptions({ staleTime: 1000 * 60 * 5 })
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
          Skills <ChevronRight />
        </Button>
      </SheetTrigger>
      <SheetContent side={"right"} className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Skills</SheetTitle>
          <SheetDescription>Tools and technologies, by group.</SheetDescription>
        </SheetHeader>
        <div className="hero-sheet-body">
          {isPending && <Skeleton className="h-40 shrink-0" />}
          {isError && (
            <p>Skills could not be loaded. Please refresh the page.</p>
          )}
          {data?.length === 0 && !addNewEntry && <p>No skills added yet.</p>}
          {data?.map((skillGroup) => (
            <SkillGroupCard
              data={skillGroup}
              // Remount when switching modes so the form starts from saved values
              key={`${skillGroup.id}-${editingId === skillGroup.id}`}
              formMode={editingId === skillGroup.id}
              editAllowed={!displayMode && !isFormOpen}
              onEdit={() => setEditingId(skillGroup.id)}
              onFormClose={closeForm}
              setIsFormSubmitting={setIsFormSubmitting}
            />
          ))}
          {addNewEntry && (
            <SkillGroupCard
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
                form="skills-form"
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
                <Button onClick={() => setAddNewEntry(true)}>
                  New Skill Group
                </Button>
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

export default SkillsSheet
