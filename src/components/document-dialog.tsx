import { AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { getDocumentConfig } from '../lib/documents'
import { ALL_REMINDER_DAYS, ReminderProfiles } from '../lib/reminders'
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
  const [expandedSections, setExpandedSections] = useState({ label: false, notes: false })
  const [selectedCustomDays, setSelectedCustomDays] = useState<number[]>(customDays)

  const handleCustomDaysChange = (day: number, checked: boolean) => {
    const newDays = checked
      ? [...selectedCustomDays, day].sort((a, b) => b - a)
      : selectedCustomDays.filter((d) => d !== day)
    setSelectedCustomDays(newDays)
    if (reminderProfile === 'custom') {
      onReminderProfileChange('custom', newDays)
    }
  }

  const toggleSection = (section: 'label' | 'notes') => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  const documentConfig = getDocumentConfig(selectedDocType)

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[500px] sm:mx-0">
        <DialogHeader className="space-y-2 border-b pb-2">
          <DialogTitle>
            {editingItem ? 'Edit' : 'Add'}
            {` ${documentConfig.label}`}
          </DialogTitle>
          <DialogDescription>{documentConfig.helperText}</DialogDescription>
        </DialogHeader>

        <div className="max-h-[55vh] space-y-6 overflow-y-auto px-2 py-4">
          <div className="space-y-2">
            <Label htmlFor="expiry-date" className="text-sm md:text-base">
              {documentConfig.label} expiry date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="expiry-date"
              type="date"
              value={expiryDate}
              onChange={(e) => onExpiryDateChange(e.target.value)}
              className="w-auto text-sm md:text-base"
              autoComplete="off"
            />
            {expiryDate && isPastDate(expiryDate) && (
              <p className="flex items-center gap-1 text-sm text-orange-600 dark:text-orange-400">
                <AlertCircle className="h-4 w-4" />
                This date is in the past
              </p>
            )}
          </div>

          <div className="space-y-3">
            <Label className="text-sm md:text-base">
              When should we remind you? <span className="text-destructive">*</span>
            </Label>
            <RadioGroup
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
              <div className="space-y-3 rounded-lg border p-4">
                <Label className="text-sm font-medium md:text-base">Choose reminder days</Label>
                <div className="grid grid-cols-2 gap-4">
                  {ALL_REMINDER_DAYS.map((day) => (
                    <div key={day} className="flex items-center space-x-2">
                      <Checkbox
                        id={`day-${day}`}
                        checked={selectedCustomDays.includes(day)}
                        onCheckedChange={(checked) => handleCustomDaysChange(day, checked === true)}
                      />
                      <Label htmlFor={`day-${day}`} className="text-xs font-medium md:text-sm">
                        {day === 0 ? 'On the day' : `${day} days before`}
                      </Label>
                    </div>
                  ))}
                </div>
                {selectedCustomDays.length === 0 && (
                  <p className="text-sm text-orange-600 dark:text-orange-400">
                    Please select at least one reminder day
                  </p>
                )}
              </div>
            )}

            <p className="text-muted-foreground flex items-center gap-1 text-sm">We’ll add these as calendar alerts.</p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-2 text-sm font-medium md:text-base"
              onClick={() => toggleSection('label')}
            >
              {expandedSections.label ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              Short label
            </button>
            {expandedSections.label && (
              <>
                <Input
                  id="label"
                  placeholder="e.g., Dad, Toyota, Home, Office"
                  value={label}
                  onChange={(e) => onLabelChange(e.target.value)}
                  maxLength={50}
                  className="text-sm md:text-base"
                />
                <div className="text-muted-foreground flex justify-between text-xs">
                  <p className="md:text-sm">Shows in your calendar.</p>
                  <p>{label.length}/50</p>
                </div>
              </>
            )}
          </div>

          <div className="space-y-2">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-2 text-sm font-medium md:text-base"
              onClick={() => toggleSection('notes')}
            >
              {expandedSections.notes ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              Notes
            </button>
            {expandedSections.notes && (
              <>
                <Textarea
                  id="notes"
                  placeholder={documentConfig.notesPlaceholder}
                  value={notes}
                  onChange={(e) => onNotesChange(e.target.value)}
                  rows={3}
                  maxLength={500}
                  className="text-sm md:text-base"
                />
                <div className="text-muted-foreground flex justify-between text-xs">
                  <p className="md:text-sm">Anything you want in the event.</p>
                  <p>{notes.length}/500</p>
                </div>
              </>
            )}
          </div>
        </div>

        <DialogFooter className="flex-shrink-0 border-t pt-2">
          <div className="flex w-full gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={onSave}
              disabled={!expiryDate || (reminderProfile === 'custom' && selectedCustomDays.length === 0)}
              className="flex-1"
            >
              {editingItem ? 'Update' : 'Save'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
