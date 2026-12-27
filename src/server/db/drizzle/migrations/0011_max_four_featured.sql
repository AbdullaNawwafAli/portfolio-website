ALTER TABLE "projects" DROP CONSTRAINT "projects_featured_position_check";--> statement-breakpoint
-- The fifth place no longer exists, so its project stops being featured
UPDATE "projects" SET "featured_position" = NULL WHERE "featured_position" > 4;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_featured_position_check" CHECK ("projects"."featured_position" between 1 and 4);