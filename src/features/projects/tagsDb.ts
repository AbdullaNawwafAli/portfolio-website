import type { ProjectTagDto } from "./types"
import type { Transaction } from "@/server/db/drizzle"
import {
  projectsTagsRelationTable,
  projectsTagsTable,
  skillInfoTable,
} from "@/server/db/drizzle/schema/index"
import { and, eq, inArray, isNull, notExists, sql } from "drizzle-orm"

/** Matches Tags by name, whatever their capitals. */
const hasText = (text: string) =>
  sql`lower(${projectsTagsTable.text}) = lower(${text})`

/** Replaces the project's tags. Tags are shared, so existing ones are reused. */
export async function setProjectTags(
  tx: Transaction,
  projectId: string,
  tags: ProjectTagDto[]
) {
  await tx
    .delete(projectsTagsRelationTable)
    .where(eq(projectsTagsRelationTable.projectId, projectId))

  for (const tag of tags) {
    await tx
      .insert(projectsTagsRelationTable)
      .values({ projectId, tagId: await findOrCreateTag(tx, tag) })
      .onConflictDoNothing()
  }

  await deleteUnusedTags(tx)
}

/** Custom tags only exist while a project has them. */
export async function deleteUnusedTags(tx: Transaction) {
  await tx
    .delete(projectsTagsTable)
    .where(
      notExists(
        tx
          .select()
          .from(projectsTagsRelationTable)
          .where(eq(projectsTagsRelationTable.tagId, projectsTagsTable.id))
      )
    )
}

/**
 * Returns the id of a Tag, creating it if needed. A Tag for a Skill takes the
 * name the Skill has now, as it may have been renamed or deleted since the form
 * was opened.
 */
async function findOrCreateTag(
  tx: Transaction,
  { text, skillId }: ProjectTagDto
) {
  const skill = skillId
    ? await tx.query.skillInfoTable.findFirst({
        where: eq(skillInfoTable.id, skillId),
      })
    : undefined

  if (skill) {
    const linked = await tx.query.projectsTagsTable.findFirst({
      where: eq(projectsTagsTable.skillId, skill.id),
    })
    if (linked) return linked.id
  }

  const name = skill?.skillName ?? text
  const existing = await tx.query.projectsTagsTable.findFirst({
    where: hasText(name),
  })

  if (!existing) {
    const [created] = await tx
      .insert(projectsTagsTable)
      .values({ text: name, skillId: skill?.id })
      .returning()
    return created.id
  }

  if (skill && !existing.skillId) {
    await tx
      .update(projectsTagsTable)
      .set({ text: name, skillId: skill.id })
      .where(eq(projectsTagsTable.id, existing.id))
  }
  return existing.id
}

/**
 * Renames the tags linked to these skills, after the skills were renamed.
 *
 * - Names are unique, so they are all freed first, in case two skills swapped
 *   names.
 * - When another tag already has the new name, that tag takes over the projects
 *   and the skill.
 */
export async function syncSkillTags(
  tx: Transaction,
  skills: { id: string; skillName: string }[]
) {
  if (!skills.length) return

  const linkedTags = await tx.query.projectsTagsTable.findMany({
    where: inArray(
      projectsTagsTable.skillId,
      skills.map((skill) => skill.id)
    ),
  })
  const renamed = skills.flatMap(({ id, skillName }) => {
    const tag = linkedTags.find((linked) => linked.skillId === id)
    return tag && tag.text !== skillName ? [{ ...tag, skillName }] : []
  })

  for (const { id } of renamed) {
    await tx
      .update(projectsTagsTable)
      .set({ text: id })
      .where(eq(projectsTagsTable.id, id))
  }

  for (const { id, skillId, skillName } of renamed) {
    const sameName = await tx.query.projectsTagsTable.findFirst({
      where: hasText(skillName),
    })

    if (!sameName) {
      await tx
        .update(projectsTagsTable)
        .set({ text: skillName })
        .where(eq(projectsTagsTable.id, id))
      continue
    }

    const relations = await tx.query.projectsTagsRelationTable.findMany({
      where: eq(projectsTagsRelationTable.tagId, id),
    })
    if (relations.length) {
      await tx
        .insert(projectsTagsRelationTable)
        .values(
          relations.map(({ projectId }) => ({ projectId, tagId: sameName.id }))
        )
        .onConflictDoNothing()
    }
    await tx.delete(projectsTagsTable).where(eq(projectsTagsTable.id, id))
    await tx
      .update(projectsTagsTable)
      .set({ text: skillName, skillId })
      .where(
        and(
          eq(projectsTagsTable.id, sameName.id),
          isNull(projectsTagsTable.skillId)
        )
      )
  }
}
