export interface WorkData {
  id: string
  companyName: string
  jobTitle: string
  country: string
  city: string
  startDate: Date
  finishDate?: Date
  responsibilities: string[]
}
export interface createWorkDataDto {
  companyName: string
  jobTitle: string
  country: string
  city: string
  startDate: Date
  finishDate?: Date
  responsibilities?: string[]
}

export interface updatedWorkData {
  companyName: string
  jobTitle: string
  country: string
  city: string
  startDate: Date
  finishDate: Date
  responsibilities: string[]
}
export interface updateWorkDataDto {
  id: string
  updatedData: updatedWorkData
}

export interface deleteWorkDataDto {
  id: string
}
