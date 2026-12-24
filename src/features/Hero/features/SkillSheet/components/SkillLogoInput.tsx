import { useFieldContext } from "@/features/TanstackForm/hooks/hooks"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { convertToBase64 } from "@/utils/fileUtils"
import { ImagePlus } from "lucide-react"
import Image from "next/image"
import { useEffect, useState } from "react"

interface SkillLogoInputProps {
  skillName: string
  /** The logo already uploaded, shown until another one is chosen */
  savedLogoId?: string
  errorId: string
}

/** A small square showing the logo, which opens the file picker when clicked */
const SkillLogoInput = ({
  skillName,
  savedLogoId,
  errorId,
}: SkillLogoInputProps) => {
  const field = useFieldContext<File | undefined>()
  const file = field.state.value
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const [preview, setPreview] = useState<{ file: File; url: string }>()

  useEffect(() => {
    if (!file) return
    let cancelled = false
    convertToBase64(file).then(
      (url) => {
        if (!cancelled) setPreview({ file, url })
      },
      // Without a preview the placeholder stays, and saving still works
      () => {}
    )
    return () => {
      cancelled = true
    }
  }, [file])

  const hasLogo = !!file || !!savedLogoId

  return (
    <label className="skill-logo" title={hasLogo ? "Change logo" : "Add logo"}>
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label={`${hasLogo ? "Change" : "Add"} logo for ${skillName.trim() || "new skill"}`}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? errorId : undefined}
        onBlur={field.handleBlur}
        onChange={(e) => {
          // Cancelling the file picker keeps the logo chosen before
          const chosen = e.target.files?.[0]
          if (chosen) field.handleChange(chosen)
        }}
      />
      {file && preview?.file === file ? (
        <Image src={preview.url} alt="" width={24} height={24} unoptimized />
      ) : !file && savedLogoId ? (
        <CloudinaryImage src={savedLogoId} alt="" width={24} height={24} />
      ) : (
        <ImagePlus className="size-4" />
      )}
    </label>
  )
}

export default SkillLogoInput
