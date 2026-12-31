import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test"
import { readFileSync } from "node:fs"
import { drizzle } from "drizzle-orm/node-postgres"
import { Client, Pool } from "pg"
import type {
  createProjectDataDto,
  ProjectMediaDto,
} from "@/features/projects/data/schemas"
import * as schema from "@/server/db/drizzle/schema"

// Runs in its own database, made for this run and dropped afterwards. Without
// the local Postgres from `bun run docker:up`, these tests are skipped.
const localUrl = process.env.DATABASE_URL_LOCAL
const databaseName = `portfolio_test_${process.pid}`

const connect = async () => {
  if (!localUrl) return null
  const client = new Client({
    connectionString: localUrl,
    connectionTimeoutMillis: 2000,
  })
  return client.connect().then(
    () => client,
    () => null
  )
}

const server = await connect()
if (!server) console.warn("No local database, so its tests are skipped")

const migrationsFolder = "src/server/db/drizzle/migrations"
const migrations: string[] = JSON.parse(
  readFileSync(`${migrationsFolder}/meta/_journal.json`, "utf8")
).entries.map((entry: { tag: string }) => entry.tag)
const rebuild = migrations.indexOf("0010_projects_rebuild")

describe.skipIf(!server)("projects database", () => {
  let pool: Pool
  let projects: typeof import("@/features/projects/data/db")
  let skills: typeof import("@/features/background/data/db")
  let hero: typeof import("@/features/hero/data/db")

  const migrate = async (tags: string[]) => {
    for (const tag of tags) {
      const sql = readFileSync(`${migrationsFolder}/${tag}.sql`, "utf8")
      for (const statement of sql.split("--> statement-breakpoint")) {
        await pool.query(statement)
      }
    }
  }

  beforeAll(async () => {
    await server!.query(`CREATE DATABASE ${databaseName}`)
    const url = new URL(localUrl!)
    url.pathname = `/${databaseName}`
    pool = new Pool({ connectionString: url.href })
    mock.module("@/server/db/drizzle", () => ({
      db: drizzle(pool, { schema }),
    }))
    projects = await import("@/features/projects/data/db")
    skills = await import("@/features/background/data/db")
    hero = await import("@/features/hero/data/db")
  })

  afterAll(async () => {
    await pool?.end()
    await server!.query(`DROP DATABASE IF EXISTS ${databaseName}`)
    await server!.end()
  })

  const photo = (changes: Partial<ProjectMediaDto> = {}): ProjectMediaDto => ({
    cloudinaryId: "photo",
    type: "img",
    description: null,
    alt: "A photo",
    isThumbnail: true,
    ...changes,
  })

  const project = (
    name: string,
    changes: Partial<createProjectDataDto> = {}
  ): createProjectDataDto => ({
    name,
    description: "About it",
    startDate: new Date("2024-01-01"),
    finishDate: new Date("2024-02-01"),
    liveUrl: null,
    sourceUrl: null,
    featured: false,
    media: [photo()],
    tags: [{ text: "Web", skillId: null }],
    ...changes,
  })

  const names = async () =>
    (await projects.getProjectsDb()).map((saved) => saved.name)

  const clear = async () => {
    await pool.query("DELETE FROM projects")
    await pool.query("DELETE FROM projects_tags")
    await pool.query("DELETE FROM skill_type")
  }

  test("the migration keeps featured order, covers, tags and skill order", async () => {
    await migrate(migrations.slice(0, rebuild))
    for (let n = 1; n <= 7; n++) {
      await pool.query(
        `INSERT INTO projects (name, description, start_date, "order", featured)
         VALUES ($1, 'd', '2024-01-01', $2, $3)`,
        [`P${n}`, 10 - n, n !== 7]
      )
    }
    await pool.query(`
      INSERT INTO projects_media (project_id, cloudinary_id, description, alt_text, "order")
      SELECT id, 'second', 'd', 'a', 1 FROM projects WHERE name = 'P1'
      UNION ALL SELECT id, 'first', 'd', 'a', 0 FROM projects WHERE name = 'P1';
      INSERT INTO projects_tags (text) VALUES ('React'), ('react');
      INSERT INTO projects_tags_relation_table (project_id, tag_id)
      SELECT p.id, t.id FROM projects p, projects_tags t
      WHERE p.name = 'P1' OR (p.name = 'P2' AND t.text = 'react');
      INSERT INTO skill_type (skill_type_name) VALUES ('Languages');
      INSERT INTO skill_info (skill_type_id, skill_logo_cloudinary_id, skill_name)
      SELECT id, 'logo', unnest(ARRAY['Zig', 'REACT', 'Ada']) FROM skill_type;
    `)

    await migrate(migrations.slice(rebuild))

    const saved = await projects.getProjectsDb()
    const positions = saved.map((p) => [p.name, p.featuredPosition])
    expect(positions.slice(0, 4)).toEqual([
      ["P6", 1],
      ["P5", 2],
      ["P4", 3],
      ["P3", 4],
    ])
    expect(positions.slice(4).map(([, position]) => position)).toEqual([
      null,
      null,
      null,
    ])

    const p1 = saved.find((p) => p.name === "P1")!
    const p2 = saved.find((p) => p.name === "P2")!
    expect(p1.media.map((m) => [m.cloudinaryId, m.isThumbnail])).toEqual([
      ["first", true],
      ["second", false],
    ])
    expect(p1.tags).toEqual(p2.tags)
    expect(p1.tags).toMatchObject([
      { text: "REACT", skillLogoCloudinaryId: "logo" },
    ])
    expect(
      (await skills.getSkillsDb())[0].skills.map((s) => s.skillName)
    ).toEqual(["Zig", "REACT", "Ada"])
    await clear()
  })

  test("lists featured, then ongoing, then the latest finished", async () => {
    const day = (value: string) => new Date(value)
    for (const p of [
      project("Finished 2023", { finishDate: day("2023-05-01") }),
      project("Ongoing older", { finishDate: null }),
      project("Finished 2025", { finishDate: day("2025-05-01") }),
      project("Same finish, later start", {
        startDate: day("2024-01-15"),
        finishDate: day("2025-05-01"),
      }),
      project("Ongoing newer", {
        startDate: day("2025-01-01"),
        finishDate: null,
      }),
      project("Featured", {
        featured: true,
        startDate: day("2020-01-01"),
        finishDate: day("2020-02-01"),
      }),
    ]) {
      await projects.createProjectDb(p)
    }

    expect(await names()).toEqual([
      "Featured",
      "Ongoing newer",
      "Ongoing older",
      "Same finish, later start",
      "Finished 2025",
      "Finished 2023",
    ])
    await clear()
  })

  test("features at most four, in the chosen order", async () => {
    const ids: string[] = []
    for (const name of ["A", "B", "C", "D"]) {
      const { id } = await projects.createProjectDb(
        project(name, { featured: true })
      )
      ids.push(id)
    }

    // A refused project isn't half saved
    await expect(
      projects.createProjectDb(project("E", { featured: true }))
    ).rejects.toBeInstanceOf(projects.FeaturedLimitError)
    expect(await names()).toEqual(["A", "B", "C", "D"])

    await projects.updateFeaturedDb({ ids: [...ids].reverse() })
    expect(await names()).toEqual(["D", "C", "B", "A"])

    // Saving a featured project keeps its place, and the rest close up
    await projects.updateProjectDb({
      id: ids[2],
      updatedData: project("C", { featured: true }),
    })
    await projects.deleteProjectDb({ id: ids[3] })
    const saved = await projects.getProjectsDb()
    expect(saved.map((p) => [p.name, p.featuredPosition])).toEqual([
      ["C", 1],
      ["B", 2],
      ["A", 3],
    ])

    expect(
      await projects.updateFeaturedDb({ ids: [ids[0], crypto.randomUUID()] })
    ).toBeNull()
    expect(await names()).toEqual(["C", "B", "A"])
    await clear()
  })

  test("the database itself refuses a second thumbnail or a fifth place", async () => {
    await expect(
      projects.createProjectDb(
        project("Two", { media: [photo(), photo({ cloudinaryId: "b" })] })
      )
    ).rejects.toThrow()

    const { id } = await projects.createProjectDb(project("One"))
    await expect(
      pool.query("UPDATE projects SET featured_position = 5 WHERE id = $1", [
        id,
      ])
    ).rejects.toThrow()
    await clear()
  })

  test("saving media keeps its order and reports removed files", async () => {
    const { id } = await projects.createProjectDb(
      project("P", {
        media: [photo(), photo({ cloudinaryId: "b", isThumbnail: false })],
      })
    )
    const updated = await projects.updateProjectDb({
      id,
      updatedData: project("P", {
        media: [
          photo({ cloudinaryId: "c", isThumbnail: false }),
          photo({ cloudinaryId: "b" }),
        ],
      }),
    })

    expect(updated?.removedFiles).toEqual([
      { cloudinaryId: "photo", resourceType: "image" },
    ])
    const saved = await projects.getProjectByIdDb(id)
    expect(saved?.media.map((m) => [m.cloudinaryId, m.isThumbnail])).toEqual([
      ["c", false],
      ["b", true],
    ])
    await clear()
  })

  test("saving the bio reports only the files it replaced", async () => {
    const text = {
      greeting: "Hello, my name is",
      name: "Ada Lovelace",
      roleIntro: "and I am a",
      nameSubtext: "Mathematician",
      basedIn: "Based in",
      location: "London, United Kingdom",
      openTo: "open to",
      positions: "",
      heroDescription: "I write programs for engines.",
      email: "ada@example.com",
      instagramUrl: "https://instagram.com/ada",
      linkedInUrl: "https://linkedin.com/in/ada",
      githubUrl: "https://github.com/ada",
    }
    const [{ id }] = await hero.createBioDb({
      ...text,
      bioPictureCloudinaryId: "photo",
      resumePdfCloudinaryId: "resume",
    })

    const edited = { ...text, name: "Ada King" }
    expect(await hero.updateBioDb({ id, updatedData: edited })).toEqual({
      id,
      removedFiles: [],
    })
    expect(
      await hero.updateBioDb({
        id,
        updatedData: { ...edited, bioPictureCloudinaryId: "new-photo" },
      })
    ).toEqual({
      id,
      removedFiles: [{ cloudinaryId: "photo", resourceType: "image" }],
    })
    expect(await hero.getBioDb()).toEqual({
      id,
      ...edited,
      bioPictureCloudinaryId: "new-photo",
      resumePdfCloudinaryId: "resume",
    })

    expect(
      await hero.updateBioDb({ id: crypto.randomUUID(), updatedData: text })
    ).toBeNull()
  })

  test("tags are shared, whatever their capitals, and go when unused", async () => {
    const a = await projects.createProjectDb(
      project("A", { tags: [{ text: "Client work", skillId: null }] })
    )
    const b = await projects.createProjectDb(
      project("B", { tags: [{ text: "client WORK", skillId: null }] })
    )
    const tagsOf = async (id: string) =>
      (await projects.getProjectByIdDb(id))?.tags
    expect(await tagsOf(a.id)).toEqual(await tagsOf(b.id))

    await projects.deleteProjectDb(a)
    await projects.deleteProjectDb(b)
    expect((await pool.query("SELECT * FROM projects_tags")).rowCount).toBe(0)
    await clear()
  })

  test("skill tags survive edits, renames, swaps and deletion", async () => {
    const logo = { skillLogoCloudinaryId: "logo" }
    const group = await skills.createSkillsDb({
      skillGroupName: "Tools",
      skills: [
        { skillName: "Reactt", ...logo },
        { skillName: "Bun", ...logo },
      ],
    })
    const savedSkills = async () => (await skills.getSkillsDb())[0].skills
    const save = (list: { id?: string; skillName: string }[]) =>
      skills.updateSkillsDb({
        id: group.id,
        updatedData: {
          skillGroupName: "Tools",
          skills: list.map((skill) => ({ ...skill, ...logo })),
        },
      })
    const [react, bun] = await savedSkills()

    const linked = await projects.createProjectDb(
      project("Linked", {
        tags: [react, bun].map((s) => ({ text: s.skillName, skillId: s.id })),
      })
    )
    const custom = await projects.createProjectDb(
      project("Custom", { tags: [{ text: "react", skillId: null }] })
    )
    const tagsOf = async (id: string) =>
      (await projects.getProjectByIdDb(id))!.tags.map((t) => [
        t.text,
        t.skillId,
      ])

    // The rename meets a custom tag of the same name, so the two merge
    await save([
      { id: bun.id, skillName: "Bun" },
      { id: react.id, skillName: "React" },
      { skillName: "Ada" },
    ])
    expect((await savedSkills()).map((s) => s.skillName)).toEqual([
      "Bun",
      "React",
      "Ada",
    ])
    expect(await tagsOf(linked.id)).toEqual([
      ["Bun", bun.id],
      ["React", react.id],
    ])
    expect(await tagsOf(custom.id)).toEqual([["React", react.id]])

    await save([
      { id: bun.id, skillName: "React" },
      { id: react.id, skillName: "Bun" },
    ])
    expect(await tagsOf(custom.id)).toEqual([["Bun", react.id]])

    await save([{ id: bun.id, skillName: "React" }])
    expect(await tagsOf(linked.id)).toEqual([
      ["Bun", null],
      ["React", bun.id],
    ])

    await skills.deleteSkillsDb({ id: group.id })
    expect(await tagsOf(linked.id)).toEqual([
      ["Bun", null],
      ["React", null],
    ])
  })
})
