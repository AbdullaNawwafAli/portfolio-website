import { MAX_FEATURED_PROJECTS } from "./constants"
import {
  createProjectDataDto,
  deleteProjectDataDto,
  ProjectMediaDto,
  updateFeaturedDataDto,
  updateProjectDataDto,
} from "./types"
import { CloudinaryFile } from "@/server/cloudinary/deleteCloudinaryFiles"
import { db, type Transaction } from "@/server/db/drizzle"
import {
  projectsMediaTable,
  projectsTable,
} from "@/server/db/drizzle/schema/index"
import { getRemovedFiles } from "@/utils/getRemovedFiles"
import { asc, desc, eq, inArray, isNotNull } from "drizzle-orm"
import { deleteUnusedTags, setProjectTags } from "./tagsDb"

/** Thrown, so that the transaction it happens in is undone */
export class FeaturedLimitError extends Error {}

const projectDetails = {
  media: { orderBy: asc(projectsMediaTable.order) },
  tags: {
    with: {
      tag: { with: { skill: { columns: { skillLogoCloudinaryId: true } } } },
    },
  },
} as const

interface TagRelation {
  tag: {
    id: string
    text: string
    skillId: string | null
    skill: { skillLogoCloudinaryId: string } | null
  }
}

/**
 * Turns the tag relations of a Project into its Tags, in alphabetical order.
 */
const toTags = (relations: TagRelation[]) =>
  relations
    .map(({ tag: { skill, ...tag } }) => ({
      ...tag,
      skillLogoCloudinaryId: skill?.skillLogoCloudinaryId ?? null,
    }))
    .sort((a, b) => a.text.localeCompare(b.text))

/**
 * Reads every Project: featured ones first, then ongoing ones, then the latest
 * finished. This relies on Postgres putting nulls last when ascending and first
 * when descending.
 */
export async function getProjectsDb() {
  const projects = await db.query.projectsTable.findMany({
    orderBy: [
      asc(projectsTable.featuredPosition),
      desc(projectsTable.finishDate),
      desc(projectsTable.startDate),
      asc(projectsTable.name),
    ],
    with: projectDetails,
  })

  return projects.map((project) => ({ ...project, tags: toTags(project.tags) }))
}

/** Reads one Project, or undefined when it doesn't exist. */
export async function getProjectByIdDb(id: string) {
  const project = await db.query.projectsTable.findFirst({
    where: eq(projectsTable.id, id),
    with: projectDetails,
  })

  if (!project) return undefined

  return { ...project, tags: toTags(project.tags) }
}

/** Adds a Project with its Media and Tags, and returns its id. */
export async function createProjectDb({
  media,
  tags,
  featured,
  ...details
}: createProjectDataDto) {
  return db.transaction(async (tx) => {
    const [project] = await tx
      .insert(projectsTable)
      .values(details)
      .returning({ id: projectsTable.id })

    await insertMedia(tx, project.id, media)
    await setProjectTags(tx, project.id, tags)
    await setFeatured(tx, project.id, featured)

    return project
  })
}

/**
 * Replaces a Project with its Media and Tags. Returns the files that are no
 * longer used, or null when the Project doesn't exist.
 */
export async function updateProjectDb({
  id,
  updatedData: { media, tags, featured, ...details },
}: updateProjectDataDto) {
  return db.transaction(async (tx) => {
    const [project] = await tx
      .update(projectsTable)
      .set(details)
      .where(eq(projectsTable.id, id))
      .returning({ id: projectsTable.id })

    if (!project) return null

    const previousMedia = await tx
      .delete(projectsMediaTable)
      .where(eq(projectsMediaTable.projectId, id))
      .returning()
    await insertMedia(tx, id, media)
    await setProjectTags(tx, id, tags)
    await setFeatured(tx, id, featured)

    return {
      id,
      removedFiles: getRemovedFiles(toCloudinaryFiles(previousMedia), media),
    }
  })
}

/**
 * Deletes a Project and closes the gap it leaves among the featured ones.
 * Returns its files, or null when the Project doesn't exist.
 */
export async function deleteProjectDb({ id }: deleteProjectDataDto) {
  return db.transaction(async (tx) => {
    const media = await tx.query.projectsMediaTable.findMany({
      where: eq(projectsMediaTable.projectId, id),
    })

    const [project] = await tx
      .delete(projectsTable)
      .where(eq(projectsTable.id, id))
      .returning({ id: projectsTable.id })

    if (!project) return null

    await deleteUnusedTags(tx)
    await saveFeaturedOrder(tx, await getFeaturedIds(tx))

    return { id, removedFiles: toCloudinaryFiles(media) }
  })
}

/** Returns null, changing nothing, when one of the projects doesn't exist. */
export async function updateFeaturedDb({ ids }: updateFeaturedDataDto) {
  return db.transaction(async (tx) => {
    const found = ids.length
      ? await tx
          .select({ id: projectsTable.id })
          .from(projectsTable)
          .where(inArray(projectsTable.id, ids))
      : []
    if (found.length !== ids.length) return null

    await saveFeaturedOrder(tx, ids)
    return { ids }
  })
}

/** Reads the ids of the Featured Projects, in order. */
async function getFeaturedIds(tx: Transaction) {
  const featured = await tx
    .select({ id: projectsTable.id })
    .from(projectsTable)
    .where(isNotNull(projectsTable.featuredPosition))
    .orderBy(asc(projectsTable.featuredPosition))

  return featured.map((project) => project.id)
}

/** A newly featured project goes after the others. */
async function setFeatured(tx: Transaction, id: string, featured: boolean) {
  const current = await getFeaturedIds(tx)
  if (current.includes(id) === featured) return

  await saveFeaturedOrder(
    tx,
    featured ? [...current, id] : current.filter((other) => other !== id)
  )
}

/**
 * Features exactly these Projects, in this order. Positions are unique, so they
 * are all freed before being given out again.
 */
async function saveFeaturedOrder(tx: Transaction, ids: string[]) {
  if (ids.length > MAX_FEATURED_PROJECTS) throw new FeaturedLimitError()

  await tx
    .update(projectsTable)
    .set({ featuredPosition: null })
    .where(isNotNull(projectsTable.featuredPosition))

  for (const [index, id] of ids.entries()) {
    await tx
      .update(projectsTable)
      .set({ featuredPosition: index + 1 })
      .where(eq(projectsTable.id, id))
  }
}

/** Adds Media to a Project, in the given order. */
async function insertMedia(
  tx: Transaction,
  projectId: string,
  media: ProjectMediaDto[]
) {
  await tx
    .insert(projectsMediaTable)
    .values(media.map((item, order) => ({ ...item, projectId, order })))
}

/** Turns Media into the files to delete from Cloudinary. */
function toCloudinaryFiles(
  media: Pick<ProjectMediaDto, "cloudinaryId" | "type">[]
): CloudinaryFile[] {
  return media.map((item) => ({
    cloudinaryId: item.cloudinaryId,
    resourceType: item.type === "vid" ? "video" : "image",
  }))
}
