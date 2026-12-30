export interface WorkData {
  id: string
  companyName: string
  jobTitle: string
  country: string
  city: string
  startDate: Date
  finishDate: Date | null
  responsibilities: string[]
}
export interface createWorkDataDto {
  companyName: string
  jobTitle: string
  country: string
  city: string
  startDate: Date
  finishDate: Date | null
  responsibilities?: string[]
}

export interface updateWorkDataDto {
  id: string
  updatedData: createWorkDataDto
}

export interface deleteWorkDataDto {
  id: string
}
