import CloudinaryImage from "@/ui/CloudinaryImage"
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/shadcn/card"
import type { ReactNode } from "react"
import type { SkillGroupData } from "../types/skills"

interface SkillGroupCardProps {
  data: SkillGroupData
  actions?: ReactNode
}

const SkillGroupCard = ({ data, actions }: SkillGroupCardProps) => (
  <Card>
    <CardHeader>
      <CardTitle>{data.skillGroupName}</CardTitle>
      {actions}
    </CardHeader>
    <CardContent>
      <ul className="grid grid-cols-2 gap-3">
        {data.skills.map((skill) => (
          <li key={skill.id} className="flex items-center gap-2">
            <CloudinaryImage
              src={skill.skillLogoCloudinaryId}
              alt=""
              width={24}
              height={24}
              className="size-6 object-contain"
            />
            {skill.skillName}
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
)

export default SkillGroupCard
