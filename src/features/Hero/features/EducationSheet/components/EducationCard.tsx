import { Card, CardDescription, CardHeader, CardTitle } from "@/ui/shadcn/card"
import { formatDateRange } from "@/utils/dateUtils"
import type { ReactNode } from "react"
import type { EducationData } from "../types/educationData"

interface EducationCardProps {
  data: EducationData
  actions?: ReactNode
}

const EducationCard = ({ data, actions }: EducationCardProps) => (
  <Card className="entry-card">
    <CardHeader>
      <CardTitle className="entry-title">{data.study}</CardTitle>
      <CardDescription className="entry-meta">
        <span className="entry-place">{data.institute}</span>, {data.country}
        <span className="entry-dates">
          {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
        </span>
      </CardDescription>
      {actions}
    </CardHeader>
  </Card>
)

export default EducationCard
