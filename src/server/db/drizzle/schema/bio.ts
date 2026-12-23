import { pgTable, text, uuid, varchar } from "drizzle-orm/pg-core"

export const bioTable = pgTable("bio", {
  id: uuid("id").primaryKey().defaultRandom(),
  bioPictureCloudinaryId: varchar("bio_picture_cloudinary_id", {
    length: 255,
  }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  nameSubtext: varchar("name_subtext", { length: 100 }).notNull(),
  heroDescription: text("hero_description").notNull(),
  email: varchar("email", {
    length: 100,
  }).notNull(),
  resumePdfCloudinaryId: varchar("resume_pdf_cloudinary_id", {
    length: 255,
  }).notNull(),
  instagramUrl: varchar("instagram_url", {
    length: 255,
  }).notNull(),
  linkedInUrl: varchar("linked_in_url", {
    length: 255,
  }).notNull(),
  githubUrl: varchar("github_url", {
    length: 255,
  }).notNull(),
})
