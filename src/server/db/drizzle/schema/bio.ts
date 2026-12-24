import { pgTable, text, uuid, varchar } from "drizzle-orm/pg-core"
import {
  DEFAULT_BASED_IN,
  DEFAULT_GREETING,
  DEFAULT_LOCATION,
  DEFAULT_OPEN_TO,
  DEFAULT_ROLE_INTRO,
} from "../../../../features/Hero/constants/greeting"

export const bioTable = pgTable("bio", {
  id: uuid("id").primaryKey().defaultRandom(),
  bioPictureCloudinaryId: varchar("bio_picture_cloudinary_id", {
    length: 255,
  }).notNull(),
  greeting: varchar("greeting", { length: 60 })
    .notNull()
    .default(DEFAULT_GREETING),
  name: varchar("name", { length: 100 }).notNull(),
  roleIntro: varchar("role_intro", { length: 60 })
    .notNull()
    .default(DEFAULT_ROLE_INTRO),
  nameSubtext: varchar("name_subtext", { length: 100 }).notNull(),
  basedIn: varchar("based_in", { length: 100 })
    .notNull()
    .default(DEFAULT_BASED_IN),
  location: varchar("location", { length: 100 })
    .notNull()
    .default(DEFAULT_LOCATION),
  openTo: varchar("open_to", { length: 60 }).notNull().default(DEFAULT_OPEN_TO),
  positions: varchar("positions", { length: 100 }).notNull().default(""),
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
