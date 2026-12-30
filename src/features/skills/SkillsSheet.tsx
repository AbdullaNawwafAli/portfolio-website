"use client"
import EntrySheet from "@/ui/entry-sheet/EntrySheet"
import { Wrench } from "lucide-react"
import { createSkillsQueryOptions, deleteSkillsApi } from "./api"
import SkillGroupCard from "./SkillGroupCard"
import SkillGroupForm from "./SkillGroupForm"

/** The button and sheet for the Skill Groups. */
const SkillsSheet = ({ displayMode }: { displayMode?: boolean }) => (
  <EntrySheet
    title="Skills"
    noun="skill group"
    Icon={Wrench}
    queryOptions={createSkillsQueryOptions({ staleTime: 1000 * 60 * 5 })}
    deleteEntry={(id) => deleteSkillsApi({ id })}
    getName={(skillGroup) => skillGroup.skillGroupName}
    renderCard={(skillGroup, actions) => (
      <SkillGroupCard data={skillGroup} actions={actions} />
    )}
    Form={SkillGroupForm}
    displayMode={displayMode}
  />
)

export default SkillsSheet
