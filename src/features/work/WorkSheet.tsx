"use client"
import EntrySheet from "@/ui/entry-sheet/EntrySheet"
import { BriefcaseBusiness } from "lucide-react"
import { createWorkQueryOptions, deleteWorkApi } from "./api"
import WorkCard from "./WorkCard"
import WorkForm from "./WorkForm"

/** The button and sheet for the Work Entries. */
const WorkSheet = ({ displayMode }: { displayMode?: boolean }) => (
  <EntrySheet
    title="Work"
    noun="work entry"
    Icon={BriefcaseBusiness}
    queryOptions={createWorkQueryOptions({ staleTime: 1000 * 60 * 5 })}
    deleteEntry={(id) => deleteWorkApi({ id })}
    getName={(work) => work.jobTitle}
    renderCard={(work, actions) => <WorkCard data={work} actions={actions} />}
    Form={WorkForm}
    isOngoing={(work) => !work.finishDate}
    displayMode={displayMode}
  />
)

export default WorkSheet
