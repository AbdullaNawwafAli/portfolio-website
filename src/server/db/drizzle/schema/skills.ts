import { relations } from "drizzle-orm"
import { integer, pgTable, uuid, varchar } from "drizzle-orm/pg-core"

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

//Relations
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
