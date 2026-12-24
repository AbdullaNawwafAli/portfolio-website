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
  <Card>
    <CardHeader>
      <CardTitle>{data.jobTitle}</CardTitle>
      <CardDescription>
        {data.companyName}, {data.city}, {data.country}
        <br />
        {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
      </CardDescription>
      {actions}
    </CardHeader>
    {data.responsibilities.length > 0 && (
      <CardContent>
        <ul className="list-disc space-y-1 pl-4">
          {data.responsibilities.map((resp, index) => (
            <li key={index}>{resp}</li>
          ))}
        </ul>
      </CardContent>
    )}
  </Card>
)

export default WorkCard
