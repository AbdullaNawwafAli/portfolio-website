import {
  createProjectDataDto,
  deleteProjectDataDto,
  ProjectMediaDto,
  updateProjectDataDto,
} from "@/features/Projects/types/projectData"
import { CloudinaryFile } from "@/server/cloudinary/deleteCloudinaryFiles"
import { db } from "@/server/db/drizzle"
import {
  projectsMediaTable,
  projectsTable,
  projectsTagsRelationTable,
  projectsTagsTable,
} from "@/server/db/drizzle/schema"
import { getRemovedFiles } from "@/utils/getRemovedFiles"
import { asc, desc, eq } from "drizzle-orm"

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

export async function getProjectsDb() {
  const projects = await db.query.projectsTable.findMany({
    orderBy: [asc(projectsTable.order), desc(projectsTable.startDate)],
    with: {
      media: { orderBy: asc(projectsMediaTable.order) },
      tags: { with: { tag: true } },
    },
  })

  return projects.map((project) => ({
    ...project,
    tags: project.tags.map((t) => t.tag),
  }))
}

export async function getProjectByIdDb(id: string) {
  const project = await db.query.projectsTable.findFirst({
    where: eq(projectsTable.id, id),
    with: {
      media: { orderBy: asc(projectsMediaTable.order) },
      tags: { with: { tag: true } },
    },
  })

  if (!project) return undefined

  return { ...project, tags: project.tags.map((t) => t.tag) }
}

export async function createProjectDb(createProjectData: createProjectDataDto) {
  return db.transaction(async (tx) => {
    const [project] = await tx
      .insert(projectsTable)
      .values({
        name: createProjectData.name,
        description: createProjectData.description,
        startDate: createProjectData.startDate,
        finishDate: createProjectData.finishDate,
        order: createProjectData.order ?? 0,
        featured: createProjectData.featured,
      })
      .returning({ id: projectsTable.id })

    await insertMedia(tx, project.id, createProjectData.media)
    await insertTags(tx, project.id, createProjectData.tags)

    return project
  })
}

export async function updateProjectDb({
  id,
  updatedData,
}: updateProjectDataDto) {
  return db.transaction(async (tx) => {
    const [project] = await tx
      .update(projectsTable)
      .set({
        name: updatedData.name,
        description: updatedData.description,
        startDate: updatedData.startDate,
        finishDate: updatedData.finishDate,
        order: updatedData.order ?? 0,
        featured: updatedData.featured,
      })
      .where(eq(projectsTable.id, id))
      .returning({ id: projectsTable.id })

    if (!project) return null

    const previousMedia = await tx
      .delete(projectsMediaTable)
      .where(eq(projectsMediaTable.projectId, id))
      .returning()
    await insertMedia(tx, id, updatedData.media)

    await tx
      .delete(projectsTagsRelationTable)
      .where(eq(projectsTagsRelationTable.projectId, id))
    await insertTags(tx, id, updatedData.tags)

    return {
      id,
      removedFiles: getRemovedFiles(
        toCloudinaryFiles(previousMedia),
        updatedData.media ?? []
      ),
    }
  })
}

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

    return { id, removedFiles: toCloudinaryFiles(media) }
  })
}

async function insertMedia(
  tx: Transaction,
  projectId: string,
  media: ProjectMediaDto[] = []
) {
  if (!media.length) return

  await tx.insert(projectsMediaTable).values(
    media.map((item, index) => ({
      projectId,
      cloudinaryId: item.cloudinaryId,
      type: item.type,
      description: item.description,
      alt: item.alt,
      order: item.order ?? index,
    }))
  )
}

/** Tags are shared between projects, so existing ones are reused. */
async function insertTags(
  tx: Transaction,
  projectId: string,
  tags: string[] = []
) {
  for (const text of tags) {
    let tag = await tx.query.projectsTagsTable.findFirst({
      where: eq(projectsTagsTable.text, text),
    })

    if (!tag) {
      ;[tag] = await tx.insert(projectsTagsTable).values({ text }).returning()
    }

    await tx
      .insert(projectsTagsRelationTable)
      .values({ projectId, tagId: tag.id })
      .onConflictDoNothing()
  }
}

function toCloudinaryFiles(
  media: Pick<ProjectMediaDto, "cloudinaryId" | "type">[]
): CloudinaryFile[] {
  return media.map((item) => ({
    cloudinaryId: item.cloudinaryId,
    resourceType: item.type === "vid" ? "video" : "image",
  }))
}
