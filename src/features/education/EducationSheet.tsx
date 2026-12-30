"use client"
import EntrySheet from "@/ui/entry-sheet/EntrySheet"
import { GraduationCap } from "lucide-react"
import { createEducationQueryOptions, deleteEducationApi } from "./api"
import EducationCard from "./EducationCard"
import EducationForm from "./EducationForm"

/** The button and sheet for the Education Entries. */
const EducationSheet = ({ displayMode }: { displayMode?: boolean }) => (
  <EntrySheet
    title="Education"
    noun="education entry"
    Icon={GraduationCap}
    queryOptions={createEducationQueryOptions({ staleTime: 1000 * 60 * 5 })}
    deleteEntry={(id) => deleteEducationApi({ id })}
    getName={(education) => education.study}
    renderCard={(education, actions) => (
      <EducationCard data={education} actions={actions} />
    )}
    Form={EducationForm}
    isOngoing={(education) => !education.finishDate}
    displayMode={displayMode}
  />
)

export default EducationSheet
