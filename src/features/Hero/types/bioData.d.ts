export interface BioData {
  id: string
  greeting: string
  name: string
  roleIntro: string
  nameSubtext: string
  basedIn: string
  country: string
  openTo: string
  /** Empty when there are none, which hides them and openTo from Visitors */
  positions: string
  heroDescription: string
  email: string
  bioPictureCloudinaryId: string
  resumePdfCloudinaryId: string
  instagramUrl: string
  linkedInUrl: string
  githubUrl: string
}

export interface updatedBioDataDto {
  greeting: string
  name: string
  roleIntro: string
  nameSubtext: string
  basedIn: string
  country: string
  openTo: string
  /** Empty when there are none, which hides them and openTo from Visitors */
  positions: string
  heroDescription: string
  email: string
  instagramUrl: string
  linkedInUrl: string
  githubUrl: string
}

export interface createBioDataDto {
  greeting: string
  name: string
  roleIntro: string
  nameSubtext: string
  basedIn: string
  country: string
  openTo: string
  /** Empty when there are none, which hides them and openTo from Visitors */
  positions: string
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
