import { ArrowDownToLine, Mail } from "lucide-react"
import CloudinaryImage from "@/ui/CloudinaryImage"
import { Button } from "@/ui/shadcn/button"
import { toast } from "sonner"
import Link from "next/link"
import EducationSheet from "@/features/background/EducationSheet"
import SkillsSheet from "@/features/background/SkillsSheet"
import WorkSheet from "@/features/background/WorkSheet"
import HeroLayout from "./HeroLayout"
import LocalTime from "./LocalTime"
import { socialLinks } from "./socialLinks"
import type { BioData } from "./types"

/** The hero as Visitors see it. */
const HeroView = ({ bio }: { bio: BioData }) => {
  const handleEmailCopyClick = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email)
      toast.success("Email copied to clipboard")
    } catch {
      toast.error(`Could not copy. The address is ${email}`)
    }
  }

  return (
    <HeroLayout
      greeting={bio.greeting}
      name={bio.name}
      roleIntro={bio.roleIntro}
      role={bio.nameSubtext}
      openTo={
        bio.positions && (
          <>
            , {bio.openTo}{" "}
            <span className="intro-positions">{bio.positions}</span>
          </>
        )
      }
      basedIn={bio.basedIn}
      location={bio.location}
      localTime={<LocalTime location={bio.location} />}
      socialLinks={socialLinks.map(({ field, name, Icon }) => (
        <Button
          asChild
          key={field}
          variant="ghost"
          size="icon"
          className="intro-link"
        >
          <Link href={bio[field]} target="_blank" aria-label={name}>
            <Icon />
          </Link>
        </Button>
      ))}
      photo={
        <CloudinaryImage
          src={bio.bioPictureCloudinaryId}
          alt={bio.name}
          width={640}
          height={640}
          sizes="(min-width: 768px) 285px, 208px"
          preload
          className="hero-image"
        />
      }
      description={bio.heroDescription}
      background={
        <>
          <WorkSheet isAdmin={false} />
          <SkillsSheet isAdmin={false} />
          <EducationSheet isAdmin={false} />
        </>
      }
      contact={
        <>
          <Button
            variant="outline"
            className="bio-action"
            aria-label="Copy email"
            title="Copy email"
            onClick={() => handleEmailCopyClick(bio.email)}
          >
            Email <Mail />
          </Button>
          <Button asChild className="bio-action intro-resume">
            <a
              href={`/api/cloudinary/pdf-download?publicId=${encodeURIComponent(bio.resumePdfCloudinaryId)}`}
              download
            >
              Résumé <ArrowDownToLine />
            </a>
          </Button>
        </>
      }
    />
  )
}

export default HeroView
