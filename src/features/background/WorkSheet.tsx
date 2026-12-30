"use client"
import { BriefcaseBusiness } from "lucide-react"
import dynamic from "next/dynamic"
import { workApi } from "./api"
import WorkCard from "./cards/WorkCard"
import EntryFormSkeleton from "./forms/EntryFormSkeleton"
import EntrySheet from "./sheet/EntrySheet"

/** Loaded on its own, so that Visitors don't download the form. */
const WorkForm = dynamic(() => import("./forms/WorkForm"), {
  loading: EntryFormSkeleton,
})

/** The button and sheet for the Work Entries. */
const WorkSheet = ({ isAdmin }: { isAdmin: boolean }) => (
  <EntrySheet
    title="Work"
    noun="work entry"
    Icon={BriefcaseBusiness}
    api={workApi}
    getName={(work) => work.jobTitle}
    renderCard={(work, actions) => <WorkCard data={work} actions={actions} />}
    Form={WorkForm}
    isOngoing={(work) => !work.finishDate}
    isAdmin={isAdmin}
  />
)

export default WorkSheet
