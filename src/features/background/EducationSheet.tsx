"use client"
import { GraduationCap } from "lucide-react"
import dynamic from "next/dynamic"
import { educationApi } from "./api"
import EducationCard from "./cards/EducationCard"
import EntryFormSkeleton from "./forms/EntryFormSkeleton"
import EntrySheet from "./sheet/EntrySheet"

/** Loaded on its own, so that Visitors don't download the form. */
const EducationForm = dynamic(() => import("./forms/EducationForm"), {
  loading: EntryFormSkeleton,
})

/** The button and sheet for the Education Entries. */
const EducationSheet = ({ isAdmin }: { isAdmin: boolean }) => (
  <EntrySheet
    title="Education"
    noun="education entry"
    Icon={GraduationCap}
    api={educationApi}
    getName={(education) => education.study}
    renderCard={(education, actions) => (
      <EducationCard data={education} actions={actions} />
    )}
    Form={EducationForm}
    isOngoing={(education) => !education.finishDate}
    isAdmin={isAdmin}
  />
)

export default EducationSheet
