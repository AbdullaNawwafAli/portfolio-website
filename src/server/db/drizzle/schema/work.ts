import { sql } from "drizzle-orm"
import { pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core"

export const workTable = pgTable("work", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  country: varchar("country", { length: 255 }).notNull(),
  city: varchar("city", { length: 255 }).notNull(),
  jobTitle: varchar("job_title", { length: 255 }).notNull(),
  startDate: timestamp("start_date").notNull(),
  finishDate: timestamp("finish_date"),
  responsibilities: text(" responsibilities")
    .array()
    .notNull()
    .default(sql`ARRAY[]::text[]`),
})
