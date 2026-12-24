import { CITY_GROUPS } from "@/features/Hero/utils/locations"
import SearchablePopover from "@/ui/SearchablePopover"
import { useMutation } from "@tanstack/react-query"
import { useState, type ReactElement } from "react"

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

  const choose = (label: string) => {
    if (isPending) return
    if (label === value) return setOpen(false)
    mutate(label, { onSuccess: () => setOpen(false) })
  }

  return (
    <SearchablePopover
      open={open}
      onOpenChange={setOpen}
      value={value}
      groups={CITY_GROUPS}
      onChoose={choose}
      title="Choose a city"
      searchPlaceholder="Search for a city or country"
      emptyText="No city found."
      isPending={isPending}
    >
      {children}
    </SearchablePopover>
  )
}

export default EditableLocation
