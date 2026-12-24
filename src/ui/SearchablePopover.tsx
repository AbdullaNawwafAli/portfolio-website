"use client"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/ui/shadcn/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/shadcn/popover"
import { cn } from "@/utils/shadcn"
import { withoutAccents } from "@/utils/textUtils"
import { Check } from "lucide-react"
import type { ComponentProps, ReactElement } from "react"

/** Keeps the list's order, and only matches what was typed as a whole */
const matches = (value: string, search: string) =>
  withoutAccents(value)
    .toLowerCase()
    .includes(withoutAccents(search).trim().toLowerCase())
    ? 1
    : 0

export interface SearchableGroup {
  heading?: string
  /** The value is what gets searched and chosen, the label what is shown */
  options: readonly { value: string; label: string }[]
}

interface SearchablePopoverProps extends Pick<
  ComponentProps<typeof Popover>,
  "open" | "onOpenChange" | "modal"
> {
  value: string
  groups: readonly SearchableGroup[]
  onChoose: (value: string) => void
  /** Names the popover, such as "Choose a city" */
  title: string
  searchPlaceholder: string
  emptyText: string
  isPending?: boolean
  /** For the popover, such as another width */
  className?: string
  /** The button that opens the list */
  children: ReactElement
}

/** A drop-down list that can be searched, for picking one value */
const SearchablePopover = ({
  value,
  groups,
  onChoose,
  title,
  searchPlaceholder,
  emptyText,
  isPending,
  className,
  children,
  ...popoverProps
}: SearchablePopoverProps) => (
  <Popover {...popoverProps}>
    <PopoverTrigger asChild>{children}</PopoverTrigger>
    <PopoverContent
      align="start"
      className={cn("w-80 max-w-[calc(100vw-2.5rem)] p-0", className)}
      aria-label={title}
    >
      <Command
        label={title}
        defaultValue={value}
        filter={matches}
        aria-busy={isPending}
      >
        <CommandInput placeholder={searchPlaceholder} />
        <CommandList>
          <CommandEmpty>{emptyText}</CommandEmpty>
          {groups.map(({ heading, options }, index) => (
            <CommandGroup key={heading ?? index} heading={heading}>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  disabled={isPending}
                  onSelect={() => onChoose(option.value)}
                >
                  {option.label}
                  <Check
                    className={cn(
                      "ml-auto",
                      option.value !== value && "invisible"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
)

export default SearchablePopover
