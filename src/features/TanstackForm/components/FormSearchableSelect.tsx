"use client"
import SearchablePopover, { type SearchableGroup } from "@/ui/SearchablePopover"
import { Button } from "@/ui/shadcn/button"
import { cn } from "@/utils/shadcn"
import { ChevronDown } from "lucide-react"
import { useState } from "react"
import { useFieldContext } from "../hooks/hooks"
import FormBase, { type FormControlProps } from "./FormBase"

interface FormSearchableSelectProps extends FormControlProps {
  groups: readonly SearchableGroup[]
  searchPlaceholder: string
  emptyText: string
}

const FormSearchableSelect = ({
  groups,
  searchPlaceholder,
  emptyText,
  ...props
}: FormSearchableSelectProps) => {
  const field = useFieldContext<string>()
  const [open, setOpen] = useState(false)
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const { value } = field.state

  return (
    <FormBase {...props}>
      <SearchablePopover
        // Otherwise the list can't be scrolled from within a sheet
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
