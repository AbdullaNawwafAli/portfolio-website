"use client"
import { Wrench } from "lucide-react"
import dynamic from "next/dynamic"
import { skillsApi } from "./api"
import SkillGroupCard from "./cards/SkillGroupCard"
import EntryFormSkeleton from "./forms/EntryFormSkeleton"
import EntrySheet from "./sheet/EntrySheet"

/** Loaded on its own, so that Visitors don't download the form. */
const SkillGroupForm = dynamic(() => import("./forms/SkillGroupForm"), {
  loading: EntryFormSkeleton,
})

/** The button and sheet for the Skill Groups. */
const SkillsSheet = ({ isAdmin }: { isAdmin: boolean }) => (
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
)

export default SkillsSheet
