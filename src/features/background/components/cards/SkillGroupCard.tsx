import CloudinaryImage from "@/ui/CloudinaryImage"
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/shadcn/card"
import { Separator } from "@/ui/shadcn/separator"
import type { ReactNode } from "react"
import type { SkillGroupData } from "@/features/background/data/schemas"

interface SkillGroupCardProps {
  data: SkillGroupData
  actions?: ReactNode
}

/** A Skill Group in the list, with the logos and names of its Skills. */
const SkillGroupCard = ({ data, actions }: SkillGroupCardProps) => (
  <Card className="entry-card">
    <CardHeader>
      <CardTitle className="entry-title">{data.skillGroupName}</CardTitle>
      {actions}
    </CardHeader>
    <Separator />
    <CardContent className="@container">
      <ul className="entry-skills">
        {data.skills.map((skill) => (
          <li key={skill.id} className="entry-skill">
            <span className="entry-skill-logo">
              <CloudinaryImage
                src={skill.skillLogoCloudinaryId}
                alt=""
                width={48}
                height={48}
                className="size-12 object-contain"
              />
            </span>
            <span className="entry-skill-name">{skill.skillName}</span>
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
)

export default SkillGroupCard
