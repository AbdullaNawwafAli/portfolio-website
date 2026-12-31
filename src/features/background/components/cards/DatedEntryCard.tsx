import type {
  EducationData,
  WorkData,
} from "@/features/background/data/schemas"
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

interface DatedEntryCardProps {
  title: string
  subtitle: string
  entry: WorkData | EducationData
  responsibilities?: string[]
  actions?: ReactNode
}

/** A Work Entry or Education Entry in the list. */
const DatedEntryCard = ({
  title,
  subtitle,
  entry: { startDate, finishDate, city, country },
  responsibilities = [],
  actions,
}: DatedEntryCardProps) => (
  <Card className="entry-card">
    <CardHeader>
      <div className="entry-heading">
        <CardTitle className="entry-title">{title}</CardTitle>
        <CardDescription className="entry-dates">
          {formatDateRange(startDate, finishDate)}
        </CardDescription>
      </div>
      <CardDescription className="entry-meta">
        <span className="entry-place">{subtitle}</span>
        {city ? toLabel(city, country) : country}
      </CardDescription>
      {actions}
    </CardHeader>
    {responsibilities.length > 0 && (
      <CardContent>
        <ul className="entry-responsibilities">
          {responsibilities.map((responsibility, index) => (
            <li key={index}>{responsibility}</li>
          ))}
        </ul>
      </CardContent>
    )}
  </Card>
)

export default DatedEntryCard
