import { relations, sql } from "drizzle-orm"
import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"
import { skillInfoTable } from "./background"

export const MediaType = pgEnum("mediaType", ["img", "vid"])

/**
 * The Projects. Featured positions are unique and from 1 to 4, so there can
 * never be more than four. Keep the check in step with MAX_FEATURED_PROJECTS.
 */
export const projectsTable = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 255 }).notNull(),
    description: varchar("description", { length: 1024 }).notNull(),
    startDate: timestamp("start_date").notNull(),
    finishDate: timestamp("finish_date"),
    liveUrl: varchar("live_url", { length: 2048 }),
    sourceUrl: varchar("source_url", { length: 2048 }),
    /** Its place among the Featured Projects, or null when it isn't one */
    featuredPosition: integer("featured_position").unique(),
  },
  (table) => [
    check(
      "projects_featured_position_check",
      sql`${table.featuredPosition} between 1 and 4`
    ),
  ]
)

export const projectsMediaTable = pgTable(
  "projects_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projectsTable.id, { onDelete: "cascade" }),
    cloudinaryId: varchar("cloudinary_id", { length: 255 }).notNull(),
    type: MediaType("mediaType").default("img").notNull(),
    /** An optional caption */
    description: varchar("description", { length: 255 }),
    alt: varchar("alt_text", { length: 50 }).notNull(),
    order: integer().default(0).notNull(),
    isThumbnail: boolean("is_thumbnail").default(false).notNull(),
  },
  (table) => [
    uniqueIndex("projects_media_one_thumbnail")
      .on(table.projectId)
      .where(sql`${table.isThumbnail}`),
  ]
)

export const projectsTagsTable = pgTable(
  "projects_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Kept the same as the Skill's name while the Tag is linked to one */
    text: varchar("text", { length: 255 }).notNull(),
    skillId: uuid("skill_id")
      .unique()
      .references(() => skillInfoTable.id, { onDelete: "set null" }),
  },
  (table) => [
    uniqueIndex("projects_tags_text_unique").on(sql`lower(${table.text})`),
  ]
)

/** Which Projects have which Tags. */
export const projectsTagsRelationTable = pgTable(
  "projects_tags_relation_table",
  {
    projectId: uuid("project_id")
      .references(() => projectsTable.id, { onDelete: "cascade" })
      .notNull(),
    tagId: uuid("tag_id")
      .references(() => projectsTagsTable.id, { onDelete: "cascade" })
      .notNull(),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.projectId, table.tagId] }),
    }
  }
)

/** What a Project can be queried with. */
export const projectsTableRelations = relations(projectsTable, ({ many }) => {
  return {
    media: many(projectsMediaTable),
    tags: many(projectsTagsRelationTable),
  }
})

export const projectsMediaTableRelations = relations(
  projectsMediaTable,
  ({ one }) => {
    return {
      projects: one(projectsTable, {
        fields: [projectsMediaTable.projectId],
        references: [projectsTable.id],
      }),
    }
  }
)

export const projectsTagTableRelations = relations(
  projectsTagsTable,
  ({ many, one }) => {
    return {
      projectsTagsRelation: many(projectsTagsRelationTable),
      skill: one(skillInfoTable, {
        fields: [projectsTagsTable.skillId],
        references: [skillInfoTable.id],
      }),
    }
  }
)

export const projectsTagRelationTableRelations = relations(
  projectsTagsRelationTable,
  ({ one }) => {
    return {
      project: one(projectsTable, {
        fields: [projectsTagsRelationTable.projectId],
        references: [projectsTable.id],
      }),
      tag: one(projectsTagsTable, {
        fields: [projectsTagsRelationTable.tagId],
        references: [projectsTagsTable.id],
      }),
    }
  }
)
