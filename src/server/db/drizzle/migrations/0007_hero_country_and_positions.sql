ALTER TABLE "bio" ALTER COLUMN "based_in" SET DEFAULT 'Based in';--> statement-breakpoint
ALTER TABLE "bio" ADD COLUMN "country" varchar(100) DEFAULT 'Maldives' NOT NULL;--> statement-breakpoint
ALTER TABLE "bio" ADD COLUMN "open_to" varchar(60) DEFAULT 'open to' NOT NULL;--> statement-breakpoint
ALTER TABLE "bio" ADD COLUMN "positions" varchar(100) DEFAULT '' NOT NULL;--> statement-breakpoint
-- "Based in X" used to be one text: move X into its own column
UPDATE "bio" SET
  "country" = regexp_replace("based_in", '^\s*based in\s+', '', 'i'),
  "based_in" = 'Based in'
WHERE "based_in" ~* '^\s*based in\s+\S';--> statement-breakpoint
UPDATE "bio" SET "based_in" = 'Based in' WHERE "based_in" = '';
