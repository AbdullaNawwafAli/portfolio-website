import { relations, sql } from "drizzle-orm"
import {
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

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

export const educationTable = pgTable("education", {
  id: uuid("id").primaryKey().defaultRandom(),
  institute: varchar("institute", { length: 255 }).notNull(),
  study: varchar("study", { length: 255 }).notNull(),
  city: varchar("city", { length: 255 }),
  country: varchar("country", { length: 255 }).notNull(),
  startDate: timestamp("start_date").notNull(),
  finishDate: timestamp("finish_date"),
})

export const skillTypeTable = pgTable("skill_type", {
  id: uuid("id").primaryKey().defaultRandom(),
  skillGroupName: varchar("skill_type_name", { length: 255 }).notNull(),
})

export const skillInfoTable = pgTable("skill_info", {
  id: uuid("id").primaryKey().defaultRandom(),
  skillGroupId: uuid("skill_type_id")
    .references(() => skillTypeTable.id, { onDelete: "cascade" })
    .notNull(),
  skillLogoCloudinaryId: varchar("skill_logo_cloudinary_id", {
    length: 255,
  }).notNull(),
  skillName: varchar("skill_name", { length: 255 }).notNull(),
  order: integer().default(0).notNull(),
})

export const skillTypeTableRelations = relations(skillTypeTable, ({ many }) => {
  return {
    skills: many(skillInfoTable),
  }
})

export const skillInfoTableRelations = relations(skillInfoTable, ({ one }) => {
  return {
    skillGroup: one(skillTypeTable, {
      fields: [skillInfoTable.skillGroupId],
      references: [skillTypeTable.id],
    }),
  }
})
