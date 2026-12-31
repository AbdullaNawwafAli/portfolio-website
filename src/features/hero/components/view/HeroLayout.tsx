import CrescentIcon from "@/ui/icons/CrescentIcon"
import { Separator } from "@/ui/shadcn/separator"
import { cn } from "@/utils/shadcn"
import type { ReactNode } from "react"
import { GithubIcon, InstagramIcon, LinkedinIcon } from "@/ui/icons/SocialIcons"

/** The Bio's links to other sites, in the order they are shown */
export const socialLinks = [
  { field: "githubUrl", name: "GitHub", Icon: GithubIcon },
  { field: "linkedInUrl", name: "LinkedIn", Icon: LinkedinIcon },
  { field: "instagramUrl", name: "Instagram", Icon: InstagramIcon },
] as const

interface HeroLayoutProps {
  greeting: ReactNode
  name: ReactNode
  roleIntro: ReactNode
  role: ReactNode
  /** Follows the role, with its own comma. Left out without positions */
  openTo: ReactNode
  basedIn: ReactNode
  location: ReactNode
  /** The time where the Admin is */
  localTime: ReactNode
  socialLinks: ReactNode
  photo: ReactNode
  description: ReactNode
  /** The ways into Work Entries, Skill Groups and Education Entries */
  background: ReactNode
  contact: ReactNode
}

/** A crescent between two branches */
const CrescentDivider = ({ className }: { className?: string }) => (
  <Separator className={cn("intro-ornament", className)} />
)

/** The hero's markup, shared so the public and admin heroes always match */
const HeroLayout = ({
  greeting,
  name,
  roleIntro,
  role,
  openTo,
  basedIn,
  location,
  localTime,
  socialLinks,
  photo,
  description,
  background,
  contact,
}: HeroLayoutProps) => (
  <section className="intro-container">
    <div className="intro-main">
      <div className="intro-text">
        <h1>
          <span className="intro-greeting">{greeting}</span>{" "}
          <span className="intro-name">{name}</span>
        </h1>
        <p className="intro-subtext">
          {roleIntro} <span className="intro-role">{role}</span>
          {openTo}
        </p>
        <p className="intro-subtext">
          {basedIn} <span className="intro-location">{location}</span>
        </p>
        {localTime}
        <div className="intro-links">{socialLinks}</div>
      </div>

      <div className="intro-photo">
        <CrescentIcon className="intro-crescent" />
        <div className="intro-photo-frame">{photo}</div>
      </div>
    </div>

    <div className="intro-details">
      <p className="intro-description">{description}</p>
      <CrescentDivider className="intro-details-divider" />
      <div className="intro-actions">
        <div className="hero-links">{background}</div>
        <div className="intro-contact">{contact}</div>
      </div>
    </div>
  </section>
)

export default HeroLayout
