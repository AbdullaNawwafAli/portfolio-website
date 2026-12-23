ALTER TABLE "projects_tags_relation_table" DROP CONSTRAINT "projects_tags_relation_table_project_id_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_tags_relation_table" DROP CONSTRAINT "projects_tags_relation_table_tag_id_projects_tags_id_fk";
--> statement-breakpoint
ALTER TABLE "skill_info" DROP CONSTRAINT "skill_info_skill_type_id_skill_type_id_fk";
--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "study" varchar(255) NOT NULL;--> statement-breakpoint
ALTER TABLE "projects_tags_relation_table" ADD CONSTRAINT "projects_tags_relation_table_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_tags_relation_table" ADD CONSTRAINT "projects_tags_relation_table_tag_id_projects_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."projects_tags"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skill_info" ADD CONSTRAINT "skill_info_skill_type_id_skill_type_id_fk" FOREIGN KEY ("skill_type_id") REFERENCES "public"."skill_type"("id") ON DELETE cascade ON UPDATE no action;