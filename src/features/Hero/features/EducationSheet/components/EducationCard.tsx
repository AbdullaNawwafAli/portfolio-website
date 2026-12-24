import { Card, CardDescription, CardHeader, CardTitle } from "@/ui/shadcn/card"
import { formatDateRange } from "@/utils/dateUtils"
import type { ReactNode } from "react"
import type { EducationData } from "../types/educationData"

interface EducationCardProps {
  data: EducationData
  actions?: ReactNode
}

const EducationCard = ({ data, actions }: EducationCardProps) => (
  <Card>
    <CardHeader>
      <CardTitle>{data.study}</CardTitle>
      <CardDescription>
        {data.institute}, {data.country}
        <br />
        {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
      </CardDescription>
      {actions}
    </CardHeader>
  </Card>
)

export default EducationCard
