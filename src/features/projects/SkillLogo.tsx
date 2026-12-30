import CloudinaryImage from "@/ui/CloudinaryImage"

/** The small logo in front of a tag that is linked to a skill */
const SkillLogo = ({ cloudinaryId }: { cloudinaryId?: string | null }) =>
  cloudinaryId ? (
    <CloudinaryImage
      src={cloudinaryId}
      alt=""
      width={16}
      height={16}
      className="size-4 shrink-0 object-contain"
    />
  ) : null

export default SkillLogo
