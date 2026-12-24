import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

/** Label + control + inline error, wired with aria-invalid / aria-describedby. */
export function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
  className,
  large,
  describedBy: extra,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  optional?: boolean
  children: ReactElement<Record<string, unknown>>
  className?: string
  /** larger label + hint, for the plain-language Get Support form */
  large?: boolean
  /** id of extra help shown outside Field (e.g. a character counter) */
  describedBy?: string
}) {
  const describedBy = [hint && `${id}-hint`, extra, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={id} className={cn('font-semibold', large ? 'text-lg md:text-xl' : 'text-base')}>
        {label} {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {hint && <p id={`${id}-hint`} className={cn('text-muted-foreground', large ? 'text-base md:text-lg' : 'text-sm')}>{hint}</p>}
      {isValidElement(children) && cloneElement(children, { id, 'aria-invalid': !!error, 'aria-describedby': describedBy })}
      <FieldError id={`${id}-error`} error={error} />
    </div>
  )
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null
  return (
    <p id={id} role="alert" className="text-sm font-medium text-destructive">
      {error}
    </p>
  )
}

/** Shared look for text inputs: 48px tall, rounded, warm border. */
export const inputClass = 'min-h-12 rounded-xl border-input bg-surface px-4 text-base shadow-none'

/** A group of chip-styled native radios or checkboxes (keyboard + screen-reader friendly by default). */
export function ChoiceChips({
  legend,
  name,
  type,
  options,
  isChecked,
  onToggle,
  error,
  hideLegend,
  layout = 'wrap',
}: {
  legend: ReactNode
  name: string
  type: 'radio' | 'checkbox'
  options: { value: string; label: ReactNode }[]
  isChecked: (value: string) => boolean
  onToggle: (value: string) => void
  error?: string
  hideLegend?: boolean
  /** 'grid' = equal-width chips, 2 per row on mobile, 4 on larger screens */
  layout?: 'wrap' | 'grid'
}) {
  const errorId = `${name}-error`
  return (
    <fieldset aria-describedby={error ? errorId : undefined} className="space-y-3">
      <legend className={cn('text-base font-semibold', hideLegend && 'sr-only')}>{legend}</legend>
      <div className={layout === 'grid' ? 'grid grid-cols-2 gap-2.5 sm:grid-cols-4' : 'flex flex-wrap gap-2.5'}>
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'relative inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border-2 px-5 font-medium transition-colors',
              'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-green',
              isChecked(o.value) ? 'border-primary bg-primary text-white' : 'border-input bg-surface hover:border-primary/60',
            )}
          >
            <input
              type={type}
              name={name}
              value={o.value}
              checked={isChecked(o.value)}
              onChange={() => onToggle(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
      <FieldError id={errorId} error={error} />
    </fieldset>
  )
}

/** shadcn Select adapted to the Field wrapper (id + aria props land on the trigger). */
export function SelectWrap({
  value,
  onChange,
  options,
  placeholder = 'Choose…',
  ...aria
}: {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  id?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger {...aria} className={cn(inputClass, 'w-full data-[size=default]:h-12')}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="min-h-11 text-base">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
