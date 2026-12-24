import { pgTable, text, uuid, varchar } from "drizzle-orm/pg-core"
import {
  DEFAULT_GREETING,
  DEFAULT_NICKNAME_INTRO,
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
  nicknameIntro: varchar("nickname_intro", { length: 60 })
    .notNull()
    .default(DEFAULT_NICKNAME_INTRO),
  nickname: varchar("nickname", { length: 100 }).notNull().default(""),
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
