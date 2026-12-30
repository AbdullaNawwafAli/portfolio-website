import type { BioData } from "@/features/hero/types"
import { overwriteFileToCloudinaryApi } from "@/services/cloudinary"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { Button } from "@/ui/shadcn/button"
import { convertToBase64 } from "@/utils/fileUtils"
import { useMutation } from "@tanstack/react-query"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import useUpdateBioField from "./useUpdateBioField"
import EditableHero from "./EditableHero"
import SetUpHero from "./SetUpHero"

/**
 * The hero for the Admin: editable once there is a Bio, and to be set up until
 * then.
 */
const HeroEditor = ({ bio }: { bio: BioData | null }) =>
  bio ? <SavedHero bio={bio} /> : <SetUpHero />

/**
 * The hero of an existing Bio, where each part saves on its own. Replaced files
 * keep their address, so a new version number gets past the browser's cache.
 */
const SavedHero = ({ bio }: { bio: BioData }) => {
  const { bioPictureCloudinaryId, resumePdfCloudinaryId } = bio
  const [imgVersion, setImgVersion] = useState<number | undefined>(undefined)
  const [pdfVersion, setPdfVersion] = useState(() => Date.now())

  const updateField = useUpdateBioField()

  const replacePhoto = useMutation({
    mutationFn: async (photo: File) =>
      overwriteFileToCloudinaryApi({
        bioPictureCloudinaryId,
        base64File: await convertToBase64(photo),
      }),
    onSuccess: () => {
      toast("Hero Photo Changed Successfully")
      setImgVersion(Date.now())
    },
    onError: () => {
      toast.error("Failed to change photo. Please try again.")
    },
  })

  const replaceResume = useMutation({
    mutationFn: async (resume: File) =>
      overwriteFileToCloudinaryApi({
        resumePdfCloudinaryId,
        base64File: await convertToBase64(resume),
      }),
    onSuccess: () => {
      toast("Resume PDF changed Successfully")
      setPdfVersion(Date.now())
    },
    onError: () => {
      toast.error("Failed to change resume. Please try again.")
    },
  })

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
          version={imgVersion}
        />
      }
      currentResume={
        <Button asChild size="sm" variant="link" className="ml-auto px-0">
          <Link
            href={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${resumePdfCloudinaryId}.pdf?v=${pdfVersion}`}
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
