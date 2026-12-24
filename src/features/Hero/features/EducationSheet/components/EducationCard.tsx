import { toLabel } from "@/features/Hero/utils/locations"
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
      <div className="entry-heading">
        <CardTitle className="entry-title">{data.study}</CardTitle>
        <CardDescription className="entry-dates">
          {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
        </CardDescription>
      </div>
      <CardDescription className="entry-meta">
        <span className="entry-place">{data.institute}</span>
        {data.city ? toLabel(data.city, data.country) : data.country}
      </CardDescription>
      {actions}
    </CardHeader>
  </Card>
)

export default EducationCard
