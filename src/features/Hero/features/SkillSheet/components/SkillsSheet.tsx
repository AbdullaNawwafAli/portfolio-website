"use client"
import EntrySheet from "@/features/Hero/features/EntrySheet/components/EntrySheet"
import { Wrench } from "lucide-react"
import createSkillsQueryOptions from "../hooks/createSkillsQueryOptions"
import { deleteSkillsApi } from "../services/skills"
import SkillGroupCard from "./SkillGroupCard"
import SkillGroupForm from "./SkillGroupForm"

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
