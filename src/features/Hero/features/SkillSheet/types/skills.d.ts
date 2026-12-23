export interface SkillGroupData {
  id: string
  skillGroupName: string
  skills: Skill[]
}

export interface Skill {
  id: string
  skillGroupId: string
  skillLogoCloudinaryId: string
  skillName: string
}
export interface createSkillGroupDataDto {
  skillGroupName: string
  skills: Skill[]
}

export interface updatedSkillGroupData {
  skillGroupName: string
  skills: Skill[]
}
export interface updateSkillGroupDataDto {
  id: string
  updatedData: updatedSkillGroupData
}

export interface deleteSkillGroupDataDto {
  id: string
}
