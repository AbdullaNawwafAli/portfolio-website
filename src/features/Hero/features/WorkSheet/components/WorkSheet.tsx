"use client"
import EntrySheet from "@/features/Hero/features/EntrySheet/components/EntrySheet"
import { BriefcaseBusiness } from "lucide-react"
import createWorkQueryOptions from "../hooks/createWorkQueryOptions"
import { deleteWorkApi } from "../services/work"
import WorkCard from "./WorkCard"
import WorkForm from "./WorkForm"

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
