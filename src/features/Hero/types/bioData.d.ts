export interface BioData {
  id: string
  name: string
  nameSubtext: string
  heroDescription: string
  email: string
  bioPictureCloudinaryId: string
  resumePdfCloudinaryId: string
  instagramUrl: string
  linkedInUrl: string
  githubUrl: string
}

export interface updatedBioDataDto {
  name: string
  nameSubtext: string
  heroDescription: string
  email: string
  instagramUrl: string
  linkedInUrl: string
  githubUrl: string
}

export interface createBioDataDto {
  name: string
  nameSubtext: string
  heroDescription: string
  email: string
  bioPictureCloudinaryId: string
  resumePdfCloudinaryId: string
  instagramUrl: string
  linkedInUrl: string
  githubUrl: string
}

export interface updateBioDataDto {
  id: string
  updatedData: updatedBioDataDto
}
