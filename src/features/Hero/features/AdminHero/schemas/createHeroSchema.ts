import { changeHeroPhotoSchema } from "./changeHeroPhotoSchema"
import { changeResumePdfSchema } from "./changeResumePdfSchema"
import { editHeroFormSchema } from "./editHeroSchema"

/** Everything a Bio needs before it can be created */
export const createHeroSchema = editHeroFormSchema.extend({
  ...changeHeroPhotoSchema.shape,
  ...changeResumePdfSchema.shape,
})
