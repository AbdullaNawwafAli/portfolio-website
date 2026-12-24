import { CITIES_BY_COUNTRY } from "@/features/Hero/constants/cities"
import {
  LOCATIONS,
  withoutAccents,
  type Location,
} from "@/features/Hero/utils/locations"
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
import { useMutation } from "@tanstack/react-query"
import { Check } from "lucide-react"
import { useState, type ReactElement } from "react"

const COUNTRIES = Object.keys(CITIES_BY_COUNTRY)

/** Keeps the list's order, and only matches what was typed as a whole */
const matches = (label: string, search: string) =>
  withoutAccents(label)
    .toLowerCase()
    .includes(withoutAccents(search).trim().toLowerCase())
    ? 1
    : 0

interface EditableLocationProps {
  value: string
  onSave: (value: string) => Promise<unknown>
  /** The hero's own button, which opens the list */
  children: ReactElement
}

/** Picks the city the Admin is based in, which also sets the hero's clock */
const EditableLocation = ({
  value,
  onSave,
  children,
}: EditableLocationProps) => {
  const [open, setOpen] = useState(false)
  const { mutate, isPending } = useMutation({ mutationFn: onSave })

  const choose = ({ label }: Location) => {
    if (isPending) return
    if (label === value) return setOpen(false)
    mutate(label, { onSuccess: () => setOpen(false) })
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-80 max-w-[calc(100vw-2.5rem)] p-0"
        aria-label="Choose a city"
      >
        <Command
          label="Cities"
          defaultValue={value}
          filter={matches}
          aria-busy={isPending}
        >
          <CommandInput placeholder="Search for a city or country" />
          <CommandList>
            <CommandEmpty>No city found.</CommandEmpty>
            {COUNTRIES.map((country) => (
              <CommandGroup key={country} heading={country}>
                {LOCATIONS.filter((l) => l.country === country).map(
                  (location) => (
                    <CommandItem
                      key={location.label}
                      value={location.label}
                      disabled={isPending}
                      onSelect={() => choose(location)}
                    >
                      {location.city}
                      <Check
                        className={cn(
                          "ml-auto",
                          location.label !== value && "invisible"
                        )}
                      />
                    </CommandItem>
                  )
                )}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export default EditableLocation
