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

export interface createSkillDto {
  /** Set for a skill that already exists, which is then updated */
  id?: string
  skillName: string
  skillLogoCloudinaryId: string
}

export interface createSkillGroupDataDto {
  skillGroupName: string
  skills: createSkillDto[]
}

export interface updateSkillGroupDataDto {
  id: string
  updatedData: createSkillGroupDataDto
}

export interface deleteSkillGroupDataDto {
  id: string
}
