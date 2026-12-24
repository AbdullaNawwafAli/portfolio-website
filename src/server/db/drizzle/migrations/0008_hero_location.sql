ALTER TABLE "bio" RENAME COLUMN "country" TO "location";--> statement-breakpoint
ALTER TABLE "bio" ALTER COLUMN "location" SET DEFAULT 'Malé, Maldives';--> statement-breakpoint
-- It used to be free text, and now has to be a city from the list
UPDATE "bio" SET "location" = 'Malé, Maldives';
