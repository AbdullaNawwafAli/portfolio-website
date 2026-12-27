ALTER TABLE "projects_media" ALTER COLUMN "description" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "projects_tags" ALTER COLUMN "text" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "projects_media" ADD COLUMN "is_thumbnail" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "live_url" varchar(2048);--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "source_url" varchar(2048);--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "featured_position" integer;--> statement-breakpoint
ALTER TABLE "projects_tags" ADD COLUMN "skill_id" uuid;--> statement-breakpoint
ALTER TABLE "skill_info" ADD COLUMN "order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "projects_tags" ADD CONSTRAINT "projects_tags_skill_id_skill_info_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skill_info"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- The first media item was the cover until now
UPDATE "projects_media" SET "is_thumbnail" = true WHERE "id" IN (
  SELECT DISTINCT ON ("project_id") "id" FROM "projects_media" ORDER BY "project_id", "order", "id"
);--> statement-breakpoint
-- Keep the order that skills were saved in
UPDATE "skill_info" SET "order" = "ranked"."position" FROM (
  SELECT "id", row_number() OVER (PARTITION BY "skill_type_id" ORDER BY ctid) - 1 AS "position" FROM "skill_info"
) AS "ranked" WHERE "skill_info"."id" = "ranked"."id";--> statement-breakpoint
CREATE UNIQUE INDEX "projects_media_one_thumbnail" ON "projects_media" USING btree ("project_id") WHERE "projects_media"."is_thumbnail";--> statement-breakpoint
-- Merge tags that only differ in capitals
INSERT INTO "projects_tags_relation_table" ("project_id", "tag_id")
SELECT "relation"."project_id", "kept"."id"
FROM "projects_tags_relation_table" AS "relation"
JOIN "projects_tags" AS "tag" ON "tag"."id" = "relation"."tag_id"
JOIN (
  SELECT DISTINCT ON (lower("text")) "id", lower("text") AS "name" FROM "projects_tags" ORDER BY lower("text"), "id"
) AS "kept" ON "kept"."name" = lower("tag"."text")
ON CONFLICT DO NOTHING;--> statement-breakpoint
DELETE FROM "projects_tags" WHERE "id" NOT IN (
  SELECT DISTINCT ON (lower("text")) "id" FROM "projects_tags" ORDER BY lower("text"), "id"
);--> statement-breakpoint
-- Link tags that are named after a skill
UPDATE "projects_tags" SET "skill_id" = "skill"."id", "text" = "skill"."skill_name" FROM (
  SELECT DISTINCT ON (lower("skill_name")) "id", "skill_name" FROM "skill_info" ORDER BY lower("skill_name"), "id"
) AS "skill" WHERE lower("projects_tags"."text") = lower("skill"."skill_name");--> statement-breakpoint
CREATE UNIQUE INDEX "projects_tags_text_unique" ON "projects_tags" USING btree (lower("text"));--> statement-breakpoint
-- Only five can stay featured, in their current order
UPDATE "projects" SET "featured_position" = "ranked"."position" FROM (
  SELECT "id", row_number() OVER (ORDER BY "order", "start_date" DESC, "id") AS "position" FROM "projects" WHERE "featured"
) AS "ranked" WHERE "projects"."id" = "ranked"."id" AND "ranked"."position" <= 5;--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "order";--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "featured";--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_featured_position_unique" UNIQUE("featured_position");--> statement-breakpoint
ALTER TABLE "projects_tags" ADD CONSTRAINT "projects_tags_skill_id_unique" UNIQUE("skill_id");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_featured_position_check" CHECK ("projects"."featured_position" between 1 and 5);