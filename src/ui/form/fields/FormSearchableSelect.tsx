"use client"
import SearchablePopover, { type SearchableGroup } from "@/ui/SearchablePopover"
import { Button } from "@/ui/shadcn/button"
import { cn } from "@/utils/shadcn"
import { ChevronDown } from "lucide-react"
import { useState } from "react"
import FormBase, { type FormControlProps, useControl } from "@/ui/form/FormBase"

interface FormSearchableSelectProps extends FormControlProps {
  groups: readonly SearchableGroup[]
  searchPlaceholder: string
  emptyText: string
}

/**
 * A field that picks one option from a searchable list. The list is modal,
 * because it otherwise can't be scrolled from within a sheet.
 */
const FormSearchableSelect = ({
  groups,
  searchPlaceholder,
  emptyText,
  ...props
}: FormSearchableSelectProps) => {
  const { field, isInvalid } = useControl<string>()
  const [open, setOpen] = useState(false)
  const { value } = field.state

  return (
    <FormBase label={props.label}>
      <SearchablePopover
        modal
        open={open}
        onOpenChange={setOpen}
        value={value}
        groups={groups}
        onChoose={(chosen) => {
          field.handleChange(chosen)
          setOpen(false)
        }}
        title={`Choose a ${props.label.toLowerCase()}`}
        searchPlaceholder={searchPlaceholder}
        emptyText={emptyText}
        className="w-(--radix-popover-trigger-width)"
      >
        <Button
          type="button"
          variant="outline"
          id={field.name}
          className="min-w-0 justify-between font-normal"
          onBlur={field.handleBlur}
          aria-invalid={isInvalid}
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || (props.placeholder ?? "Select")}
          </span>
          <ChevronDown className="text-muted-foreground" />
        </Button>
      </SearchablePopover>
    </FormBase>
  )
}

export default FormSearchableSelect
