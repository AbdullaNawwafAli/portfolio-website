"use client"

import { createSkillsQueryOptions } from "@/features/skills/api"
import SkillLogo from "@/features/projects/components/SkillLogo"
import { createProjectsQueryOptions } from "@/features/projects/api"
import type { ProjectTagDto } from "@/features/projects/types"
import { Badge } from "@/ui/shadcn/badge"
import { Button } from "@/ui/shadcn/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/ui/shadcn/command"
import {
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
} from "@/ui/shadcn/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/shadcn/popover"
import { cn } from "@/utils/shadcn"
import { withoutAccents } from "@/utils/textUtils"
import { useQuery } from "@tanstack/react-query"
import { Check, Plus, X } from "lucide-react"
import { useRef, useState } from "react"

interface ProjectTagsFieldProps {
  tags: ProjectTagDto[]
  onChange: (tags: ProjectTagDto[]) => void
  errors?: Array<{ message?: string } | undefined>
}

/** Makes texts comparable for the search, without accents or capitals. */
const normalize = (text: string) => withoutAccents(text).trim().toLowerCase()
/** Whether two Tags have the same name, as the database compares them. */
const isSameTag = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase()

/** Options are told apart by id, and searched by name, which is the keyword */
const matches = (_value: string, search: string, keywords?: string[]) =>
  normalize(keywords?.[0] ?? "").includes(normalize(search)) ? 1 : 0

/**
 * Picks the Tags of a Project from the Skills and the Tags in use, including
 * new ones that aren't saved yet, or creates one. The option to create one is
 * always mounted, because the search is compared with its name from one letter
 * ago.
 */
const ProjectTagsField = ({
  tags,
  onChange,
  errors,
}: ProjectTagsFieldProps) => {
  const [search, setSearch] = useState("")
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const skillGroups = useQuery(createSkillsQueryOptions())
  const { data: projects } = useQuery(createProjectsQueryOptions())

  const skills = skillGroups.data?.flatMap((group) => group.skills) ?? []
  const customTags = [
    ...new Map(
      [...(projects ?? []).flatMap((project) => project.tags), ...tags]
        .filter((tag) => !tag.skillId)
        .map((tag) => [tag.text.toLowerCase(), tag.text])
    ).values(),
  ]
    .filter((text) => !skills.some((s) => isSameTag(s.skillName, text)))
    .sort((a, b) => a.localeCompare(b))

  const newTag = search.trim()
  const canCreate =
    !!newTag &&
    ![...skills.map((skill) => skill.skillName), ...customTags].some((text) =>
      isSameTag(text, newTag)
    )

  const isChosen = (text: string) =>
    tags.some((tag) => isSameTag(tag.text, text))

  const toggle = (tag: ProjectTagDto) => {
    onChange(
      isChosen(tag.text)
        ? tags.filter((chosen) => !isSameTag(chosen.text, tag.text))
        : [...tags, tag]
    )
    setSearch("")
  }

  const logoOf = (skillId: string | null) =>
    skills.find((skill) => skill.id === skillId)?.skillLogoCloudinaryId

  const hasErrors = !!errors?.length

  return (
    <FieldSet className="gap-4">
      <FieldContent>
        <FieldLegend variant="label" className="mb-0">
          Tags
        </FieldLegend>
        <FieldDescription>
          Choose from your skills, or type a new tag.
        </FieldDescription>
      </FieldContent>

      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag.text} className="max-w-full">
              <Badge
                variant="secondary"
                className="max-w-full gap-1.5 rounded-none border-input py-1 pr-1 text-sm"
              >
                <SkillLogo cloudinaryId={logoOf(tag.skillId)} />
                <span className="truncate">{tag.text}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="hover:bg-input/50 pointer-coarse:size-11"
                  onClick={() => {
                    onChange(tags.filter((other) => other !== tag))
                    addButtonRef.current?.focus()
                  }}
                  aria-label={`Remove ${tag.text}`}
                >
                  <X />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      )}

      <Popover onOpenChange={() => setSearch("")}>
        <PopoverTrigger asChild>
          <Button
            ref={addButtonRef}
            type="button"
            variant="outline"
            className="self-start pointer-coarse:h-11"
            aria-invalid={hasErrors}
            aria-describedby={hasErrors ? "tags-error" : undefined}
          >
            <Plus /> Add tags
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-80 max-w-[calc(100vw-2.5rem)] p-0"
          aria-label="Add tags"
        >
          <Command label="Tags" filter={matches}>
            <CommandInput
              placeholder="Search or type a new tag"
              value={search}
              onValueChange={setSearch}
              maxLength={255}
            />
            <CommandList>
              {!canCreate && (
                <CommandEmpty>
                  {skillGroups.isPending
                    ? "Loading your skills…"
                    : "Type a name to create a tag"}
                </CommandEmpty>
              )}
              {skillGroups.isError && (
                <p className="px-3 py-2 text-sm text-destructive">
                  Your skills could not be loaded.
                </p>
              )}
              {skillGroups.data?.map((group) => (
                <CommandGroup key={group.id} heading={group.skillGroupName}>
                  {group.skills.map((skill) => (
                    <TagOption
                      key={skill.id}
                      value={skill.id}
                      text={skill.skillName}
                      logo={skill.skillLogoCloudinaryId}
                      chosen={isChosen(skill.skillName)}
                      onChoose={() =>
                        toggle({ text: skill.skillName, skillId: skill.id })
                      }
                    />
                  ))}
                </CommandGroup>
              ))}
              {customTags.length > 0 && (
                <CommandGroup heading="Other tags">
                  {customTags.map((text) => (
                    <TagOption
                      key={text}
                      value={`tag-${text}`}
                      text={text}
                      chosen={isChosen(text)}
                      onChoose={() => toggle({ text, skillId: null })}
                    />
                  ))}
                </CommandGroup>
              )}
              {canCreate && (
                <CommandGroup heading="New tag" forceMount>
                  <CommandItem
                    value="create-tag"
                    forceMount
                    keywords={[newTag]}
                    onSelect={() => toggle({ text: newTag, skillId: null })}
                  >
                    <Plus />
                    <span className="truncate">Create “{newTag}”</span>
                  </CommandItem>
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <FieldError id="tags-error" errors={errors} />
    </FieldSet>
  )
}

interface TagOptionProps {
  value: string
  text: string
  logo?: string
  chosen: boolean
  onChoose: () => void
}

/** A Tag that can be added or removed. */
const TagOption = ({ value, text, logo, chosen, onChoose }: TagOptionProps) => (
  <CommandItem value={value} keywords={[text]} onSelect={onChoose}>
    <SkillLogo cloudinaryId={logo} />
    <span className="truncate">{text}</span>
    {chosen && <span className="sr-only">, added</span>}
    <Check className={cn("ml-auto", !chosen && "invisible")} />
  </CommandItem>
)

export default ProjectTagsField
