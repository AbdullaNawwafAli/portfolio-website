import { toLabel } from "@/lib/locations/locations"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/shadcn/card"
import { formatDateRange } from "@/utils/dateUtils"
import type { ReactNode } from "react"
import type { WorkData } from "@/features/background/types"

interface WorkCardProps {
  data: WorkData
  actions?: ReactNode
}

/** A Work Entry in the list. */
const WorkCard = ({ data, actions }: WorkCardProps) => (
  <Card className="entry-card">
    <CardHeader>
      <div className="entry-heading">
        <CardTitle className="entry-title">{data.companyName}</CardTitle>
        <CardDescription className="entry-dates">
          {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
        </CardDescription>
      </div>
      <CardDescription className="entry-meta">
        <span className="entry-place">{data.jobTitle}</span>
        {toLabel(data.city, data.country)}
      </CardDescription>
      {actions}
    </CardHeader>
    {data.responsibilities.length > 0 && (
      <CardContent>
        <ul className="entry-responsibilities">
          {data.responsibilities.map((resp, index) => (
            <li key={index}>{resp}</li>
          ))}
        </ul>
      </CardContent>
    )}
  </Card>
)

export default WorkCard
