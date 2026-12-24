"use client"
import EntrySheet from "@/features/Hero/features/EntrySheet/components/EntrySheet"
import { GraduationCap } from "lucide-react"
import createEducationQueryOptions from "../hooks/createEducationQueryOptions"
import { deleteEducationApi } from "../services/education"
import EducationCard from "./EducationCard"
import EducationForm from "./EducationForm"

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
