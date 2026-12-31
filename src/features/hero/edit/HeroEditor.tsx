import type { BioData } from "@/features/hero/types"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { Button } from "@/ui/shadcn/button"
import Link from "next/link"
import { useReplaceBioFile, useUpdateBioField } from "./useSaveBio"
import EditableHero from "./EditableHero"
import SetUpHero from "./SetUpHero"

/**
 * The hero for the Admin: editable once there is a Bio, and to be set up until
 * then.
 */
const HeroEditor = ({ bio }: { bio: BioData | null }) =>
  bio ? <SavedHero bio={bio} /> : <SetUpHero />

/** The hero of an existing Bio, where each part saves on its own. */
const SavedHero = ({ bio }: { bio: BioData }) => {
  const { bioPictureCloudinaryId, resumePdfCloudinaryId } = bio
  const updateField = useUpdateBioField()
  const replacePhoto = useReplaceBioFile("bioPictureCloudinaryId", "Photo")
  const replaceResume = useReplaceBioFile("resumePdfCloudinaryId", "Resume")

  return (
    <EditableHero
      fields={bio}
      photo={
        <CloudinaryImage
          src={bioPictureCloudinaryId}
          alt={bio.name}
          width={640}
          height={640}
          sizes="(min-width: 768px) 285px, 208px"
          preload
          className="hero-image"
        />
      }
      currentResume={
        <Button asChild size="sm" variant="link" className="ml-auto px-0">
          <Link
            href={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${resumePdfCloudinaryId}.pdf`}
            target="_blank"
          >
            View current PDF
          </Link>
        </Button>
      }
      onSaveField={(field, value) => updateField.mutateAsync({ field, value })}
      onSavePhoto={replacePhoto.mutateAsync}
      onSaveResume={replaceResume.mutateAsync}
    />
  )
}

export default HeroEditor
