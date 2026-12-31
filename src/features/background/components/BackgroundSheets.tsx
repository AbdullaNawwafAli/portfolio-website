"use client"
import { Skeleton } from "@/ui/shadcn/skeleton"
import { BriefcaseBusiness, GraduationCap, Wrench } from "lucide-react"
import dynamic from "next/dynamic"
import {
  educationApi,
  skillsApi,
  workApi,
} from "@/features/background/data/api"
import DatedEntryCard from "./cards/DatedEntryCard"
import SkillGroupCard from "./cards/SkillGroupCard"
import EntrySheet from "./sheet/EntrySheet"

/** Stands in for a form while its code loads. */
const loading = () => <Skeleton className="h-40 shrink-0" />

/** The forms are loaded on their own, so that Visitors don't download them. */
const WorkForm = dynamic(() => import("./forms/WorkForm"), { loading })
const SkillGroupForm = dynamic(() => import("./forms/SkillGroupForm"), {
  loading,
})
const EducationForm = dynamic(() => import("./forms/EducationForm"), {
  loading,
})

/** The buttons and sheets for the Work Entries, Skill Groups and Education Entries. */
const BackgroundSheets = ({ isAdmin }: { isAdmin: boolean }) => (
  <>
    <EntrySheet
      title="Work"
      noun="work entry"
      Icon={BriefcaseBusiness}
      api={workApi}
      getName={(work) => work.jobTitle}
      renderCard={(work, actions) => (
        <DatedEntryCard
          title={work.companyName}
          subtitle={work.jobTitle}
          entry={work}
          responsibilities={work.responsibilities}
          actions={actions}
        />
      )}
      Form={WorkForm}
      isOngoing={(work) => !work.finishDate}
      isAdmin={isAdmin}
    />
    <EntrySheet
      title="Skills"
      noun="skill group"
      Icon={Wrench}
      api={skillsApi}
      getName={(skillGroup) => skillGroup.skillGroupName}
      renderCard={(skillGroup, actions) => (
        <SkillGroupCard data={skillGroup} actions={actions} />
      )}
      Form={SkillGroupForm}
      isAdmin={isAdmin}
    />
    <EntrySheet
      title="Education"
      noun="education entry"
      Icon={GraduationCap}
      api={educationApi}
      getName={(education) => education.study}
      renderCard={(education, actions) => (
        <DatedEntryCard
          title={education.study}
          subtitle={education.institute}
          entry={education}
          actions={actions}
        />
      )}
      Form={EducationForm}
      isOngoing={(education) => !education.finishDate}
      isAdmin={isAdmin}
    />
  </>
)

export default BackgroundSheets
