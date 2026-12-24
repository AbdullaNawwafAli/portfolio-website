ALTER TABLE "bio" ADD COLUMN "based_in" varchar(100) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "bio" DROP COLUMN "nickname_intro";--> statement-breakpoint
ALTER TABLE "bio" DROP COLUMN "nickname";