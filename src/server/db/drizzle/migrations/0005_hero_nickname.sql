ALTER TABLE "bio" ADD COLUMN "nickname_intro" varchar(60) DEFAULT 'You can call me' NOT NULL;--> statement-breakpoint
ALTER TABLE "bio" ADD COLUMN "nickname" varchar(100) DEFAULT '' NOT NULL;