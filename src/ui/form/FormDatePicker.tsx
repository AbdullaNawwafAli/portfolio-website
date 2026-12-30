"use client"

import * as React from "react"
import { useFieldContext } from "./useAppForm"
import FormBase, { FormControlProps } from "./FormBase"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/shadcn/popover"
import { Button } from "@/ui/shadcn/button"
import { X } from "lucide-react"
import { Calendar } from "@/ui/shadcn/calendar"
import { cn } from "@/utils/shadcn"

interface FormDatePickerProps extends FormControlProps {
  /** For optional dates: adds a button that empties the field */
  clearable?: boolean
  disabled?: boolean
  /** Earlier days can't be picked */
  earliest?: Date
}

/** A date field that opens a calendar. */
const FormDatePicker = ({
  clearable,
  disabled,
  earliest,
  ...props
}: FormDatePickerProps) => {
  const field = useFieldContext<Date | undefined>()
  const [open, setOpen] = React.useState(false)
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <FormBase {...props}>
      <div className="flex gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              id={field.name}
              className={cn(
                "flex-1 justify-start font-normal",
                props.className
              )}
              aria-invalid={isInvalid}
              disabled={disabled}
            >
              {field.state.value && !disabled
                ? field.state.value.toLocaleDateString()
                : (props.placeholder ?? "Select date")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={field.state.value}
              defaultMonth={field.state.value ?? earliest}
              disabled={earliest && { before: earliest }}
              captionLayout="dropdown"
              onSelect={(date) => {
                field.handleChange(date)
                setOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
        {clearable && !disabled && field.state.value && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className={props.className}
            aria-label={`Clear ${props.label.toLowerCase()}`}
            onClick={() => field.handleChange(undefined)}
          >
            <X />
          </Button>
        )}
      </div>
    </FormBase>
  )
}

export default FormDatePicker
