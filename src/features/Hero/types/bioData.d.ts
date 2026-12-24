export interface BioData {
  id: string
  greeting: string
  name: string
  roleIntro: string
  nameSubtext: string
  nicknameIntro: string
  /** Empty when there is none, which hides its line from Visitors */
  nickname: string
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
  nicknameIntro: string
  /** Empty when there is none, which hides its line from Visitors */
  nickname: string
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
  nicknameIntro: string
  /** Empty when there is none, which hides its line from Visitors */
  nickname: string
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
