import CloudinaryImage from "@/ui/CloudinaryImage"
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/shadcn/card"
import type { ReactNode } from "react"
import type { SkillGroupData } from "../types/skills"

interface SkillGroupCardProps {
  data: SkillGroupData
  actions?: ReactNode
}

const SkillGroupCard = ({ data, actions }: SkillGroupCardProps) => (
  <Card className="entry-card">
    <CardHeader>
      <CardTitle className="entry-title">{data.skillGroupName}</CardTitle>
      {actions}
    </CardHeader>
    <CardContent>
      <ul className="grid grid-cols-2 gap-3">
        {data.skills.map((skill) => (
          <li key={skill.id} className="flex min-w-0 items-center gap-3">
            <span className="entry-skill-logo">
              <CloudinaryImage
                src={skill.skillLogoCloudinaryId}
                alt=""
                width={24}
                height={24}
                className="size-6 object-contain"
              />
            </span>
            <span className="min-w-0 wrap-anywhere">{skill.skillName}</span>
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
)

export default SkillGroupCard
