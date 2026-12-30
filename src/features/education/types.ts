export interface EducationData {
  id: string
  institute: string
  study: string
  /** Missing on entries made before they had one */
  city: string | null
  country: string
  startDate: Date
  finishDate: Date | null
}
export interface createEducationDataDto {
  institute: string
  study: string
  city: string
  country: string
  startDate: Date
  finishDate: Date | null
}

export interface updateEducationDataDto {
  id: string
  updatedData: createEducationDataDto
}

export interface deleteEducationDataDto {
  id: string
}
