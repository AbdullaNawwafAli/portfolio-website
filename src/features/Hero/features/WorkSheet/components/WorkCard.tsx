import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/shadcn/card"
import { formatDateRange } from "@/utils/dateUtils"
import type { ReactNode } from "react"
import type { WorkData } from "../types/workData"

interface WorkCardProps {
  data: WorkData
  actions?: ReactNode
}

const WorkCard = ({ data, actions }: WorkCardProps) => (
  <Card className="entry-card">
    <CardHeader>
      <CardTitle className="entry-title">{data.jobTitle}</CardTitle>
      <CardDescription className="entry-meta">
        <span className="entry-place">{data.companyName}</span>, {data.city},{" "}
        {data.country}
        <span className="entry-dates">
          {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
        </span>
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
