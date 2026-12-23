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
