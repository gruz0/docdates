import { AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { type FormEvent, useRef, useState } from 'react'
import { getDocumentConfig } from '../lib/documents'
import { ALL_REMINDER_DAYS, formatReminderDay, parseCardExpiry, ReminderProfiles, toCardExpiry } from '../lib/reminders'
import type { DocumentType, ReminderItem, ReminderProfile } from '../lib/types'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Textarea } from './ui/textarea'

interface DocumentDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus: (event: Event) => void
  selectedDocType: DocumentType
  editingItem: ReminderItem | null
  expiryDate: string
  onExpiryDateChange: (date: string) => void
  label: string
  onLabelChange: (label: string) => void
  notes: string
  onNotesChange: (notes: string) => void
  reminderProfile: ReminderProfile
  onReminderProfileChange: (profile: ReminderProfile, customDays?: number[]) => void
  onSave: () => void
  customDays?: number[]
}

const isPastDate = (dateStr: string) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(`${dateStr}T00:00:00`) < today
}

export function DocumentDialog({
  isOpen,
  onOpenChange,
  onCloseAutoFocus,
  selectedDocType,
  editingItem,
  expiryDate,
  onExpiryDateChange,
  label,
  onLabelChange,
  notes,
  onNotesChange,
  reminderProfile,
  onReminderProfileChange,
  onSave,
  customDays = [],
}: DocumentDialogProps) {
  // An entry that already has a label or notes opens with them showing
  const [expandedSections, setExpandedSections] = useState({ label: !!label, notes: !!notes })
  const [submitted, setSubmitted] = useState(false)
  const isCard = selectedDocType === 'credit_card'
  // The text as typed; `expiryDate` stays empty until it reads as a month and year
  const [cardExpiry, setCardExpiry] = useState(() => toCardExpiry(expiryDate))
  const dateRef = useRef<HTMLInputElement>(null)
  const firstDayRef = useRef<HTMLButtonElement>(null)

  const isDateMissing = !expiryDate
  const isDaysMissing = reminderProfile === 'custom' && customDays.length === 0
  const showDateError = submitted && isDateMissing
  const showPastWarning = !!expiryDate && isPastDate(expiryDate)

  const handleCustomDaysChange = (day: number, checked: boolean) => {
    const newDays = checked ? [...customDays, day].sort((a, b) => b - a) : customDays.filter((d) => d !== day)
    onReminderProfileChange('custom', newDays)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (isDateMissing) dateRef.current?.focus()
    else if (isDaysMissing) firstDayRef.current?.focus()
    else onSave()
  }

  const toggleSection = (section: 'label' | 'notes') => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  const documentConfig = getDocumentConfig(selectedDocType)

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[500px] flex-col overflow-y-auto overscroll-contain sm:mx-0"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className="shrink-0 space-y-2 border-b pb-2">
          <DialogTitle>
            {editingItem ? 'Edit' : 'Add'}
            {` ${documentConfig.label}`}
          </DialogTitle>
          <DialogDescription>{documentConfig.helperText}</DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col gap-4">
          <div className="min-h-32 space-y-6 overflow-y-auto overscroll-contain px-2 py-4">
            <div className="space-y-2">
              <Label htmlFor="expiry-date" className="text-sm md:text-base">
                {documentConfig.label} expiry date{' '}
                <span aria-hidden="true" className="text-destructive">
                  *
                </span>
              </Label>
              <Input
                ref={dateRef}
                id="expiry-date"
                {...(isCard
                  ? {
                      type: 'text',
                      inputMode: 'numeric',
                      autoComplete: 'cc-exp',
                      placeholder: 'MM/YY',
                      maxLength: 9,
                      className: 'w-32',
                      value: cardExpiry,
                      onChange: (e) => {
                        setCardExpiry(e.target.value)
                        onExpiryDateChange(parseCardExpiry(e.target.value) ?? '')
                      },
                    }
                  : {
                      type: 'date',
                      autoComplete: 'off',
                      className: 'w-auto',
                      value: expiryDate,
                      onChange: (e) => onExpiryDateChange(e.target.value),
                    })}
                required
                aria-invalid={showDateError}
                aria-describedby={
                  showDateError ? 'expiry-date-error' : showPastWarning ? 'expiry-date-warning' : undefined
                }
              />
              {showDateError && (
                <p id="expiry-date-error" className="text-destructive flex items-center gap-1 text-sm">
                  <AlertCircle className="h-4 w-4" />
                  {isCard ? 'Enter the expiry as MM/YY, such as 09/27' : 'Enter the expiry date'}
                </p>
              )}
              {showPastWarning && (
                <p
                  id="expiry-date-warning"
                  className="flex items-center gap-1 text-sm text-orange-700 dark:text-orange-400"
                >
                  <AlertCircle className="h-4 w-4" />
                  This date is in the past
                </p>
              )}
            </div>

            <div className="space-y-3">
              <p id="reminder-heading" className="text-sm leading-none font-medium md:text-base">
                When should we remind you?{' '}
                <span aria-hidden="true" className="text-destructive">
                  *
                </span>
              </p>
              <RadioGroup
                aria-labelledby="reminder-heading"
                value={reminderProfile}
                onValueChange={(value) => onReminderProfileChange(value as ReminderProfile)}
              >
                {Object.entries(ReminderProfiles).map(([key, profile]) => (
                  <Label
                    htmlFor={key}
                    key={key}
                    className="hover:bg-accent flex cursor-pointer items-start space-y-0 space-x-1 rounded-lg border p-3"
                  >
                    <RadioGroupItem value={key} id={key} className="mt-1" />
                    <div className="flex-1">
                      <div className="mb-1 text-sm font-semibold md:text-base">{profile.label}</div>
                      <p className="text-muted-foreground text-xs md:text-sm">
                        {key === 'custom' ? 'Select your preferred reminder days below' : profile.description}
                      </p>
                    </div>
                  </Label>
                ))}
              </RadioGroup>

              {reminderProfile === 'custom' && (
                <fieldset
                  className="space-y-3 rounded-lg border p-4"
                  aria-describedby={isDaysMissing ? 'custom-days-error' : undefined}
                >
                  <legend className="float-left w-full text-sm leading-none font-medium md:text-base">
                    Choose reminder days
                  </legend>
                  {isDaysMissing && (
                    <p id="custom-days-error" className="clear-left text-sm text-orange-700 dark:text-orange-400">
                      Select at least one reminder day
                    </p>
                  )}
                  <div className="clear-left grid grid-cols-2 gap-4">
                    {ALL_REMINDER_DAYS.map((day) => (
                      <div key={day} className="flex items-center space-x-2">
                        <Checkbox
                          ref={day === ALL_REMINDER_DAYS[0] ? firstDayRef : undefined}
                          id={`day-${day}`}
                          checked={customDays.includes(day)}
                          aria-invalid={submitted && isDaysMissing}
                          onCheckedChange={(checked) => handleCustomDaysChange(day, checked === true)}
                        />
                        <Label htmlFor={`day-${day}`} className="text-xs leading-normal font-medium md:text-sm">
                          {formatReminderDay(day)}
                        </Label>
                      </div>
                    ))}
                  </div>
                </fieldset>
              )}

              <p className="text-muted-foreground text-sm">We’ll add these as calendar alerts.</p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-2 text-sm font-medium md:text-base"
                id="label-toggle"
                aria-expanded={expandedSections.label}
                aria-controls="label-section"
                onClick={() => toggleSection('label')}
              >
                {expandedSections.label ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                Short label
              </button>
              <div id="label-section" hidden={!expandedSections.label} className="space-y-2">
                <Input
                  id="label"
                  aria-labelledby="label-toggle"
                  aria-describedby="label-hint"
                  placeholder="e.g., Dad, Toyota, Home, Office"
                  value={label}
                  onChange={(e) => onLabelChange(e.target.value)}
                  maxLength={50}
                />
                <div className="text-muted-foreground flex justify-between gap-2 text-xs">
                  <p id="label-hint" className="md:text-sm">
                    Shows in your calendar.
                  </p>
                  <p className="tabular-nums">{label.length}/50</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-2 text-sm font-medium md:text-base"
                id="notes-toggle"
                aria-expanded={expandedSections.notes}
                aria-controls="notes-section"
                onClick={() => toggleSection('notes')}
              >
                {expandedSections.notes ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                Notes
              </button>
              <div id="notes-section" hidden={!expandedSections.notes} className="space-y-2">
                <Textarea
                  id="notes"
                  aria-labelledby="notes-toggle"
                  aria-describedby="notes-hint"
                  placeholder={documentConfig.notesPlaceholder}
                  value={notes}
                  onChange={(e) => onNotesChange(e.target.value)}
                  rows={3}
                  maxLength={500}
                />
                <div className="text-muted-foreground flex justify-between gap-2 text-xs">
                  <p id="notes-hint" className="md:text-sm">
                    Anything you want in the event.
                  </p>
                  <p className="tabular-nums">{notes.length}/500</p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="shrink-0 border-t pt-2">
            <div className="flex w-full gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                {editingItem ? 'Update' : 'Save'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
