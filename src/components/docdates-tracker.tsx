import { ChevronDownIcon, Clock, DownloadIcon, Edit2, Plus, Share2, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { documentCards, getDocumentConfig } from '../lib/documents'
import { buildCSV, buildICS } from '../lib/export'
import { getDaysUntil, getNextReminderDate } from '../lib/reminders'
import { buildShareURL, clearItemsFromURL, getItemsFromURL } from '../lib/share'
import { loadItems, saveItems } from '../lib/storage'
import type { DocumentType, ReminderItem, ReminderProfile } from '../lib/types'
import { downloadFile } from '../lib/utils'
import { DocumentDialog } from './document-dialog'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { ButtonGroup } from './ui/button-group'
import { Card, CardContent } from './ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'

const formatDate = (dateStr: string) =>
  new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

const today = () => new Date().toISOString().split('T')[0]

// A link carrying items wins over what is saved in this browser
function readInitialItems() {
  const sharedItems = getItemsFromURL()
  return sharedItems.length > 0 ? sharedItems : loadItems()
}

export function DocDatesTracker() {
  const [items, setItems] = useState<ReminderItem[]>(readInitialItems)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedDocType, setSelectedDocType] = useState<DocumentType | null>(null)
  const [editingItem, setEditingItem] = useState<ReminderItem | null>(null)

  // Form state
  const [expiryDate, setExpiryDate] = useState('')
  const [label, setLabel] = useState('')
  const [notes, setNotes] = useState('')
  const [reminderProfile, setReminderProfile] = useState<ReminderProfile>('balanced')
  const [selectedCustomDays, setSelectedCustomDays] = useState<number[]>([])

  // Entries live in localStorage, not in the page address: take them out of the address bar once they are read.
  // A link pasted while the tool is open changes only the `#` part, which does not reload the page.
  useEffect(() => {
    clearItemsFromURL()

    const loadSharedItems = () => {
      const sharedItems = getItemsFromURL()
      clearItemsFromURL()
      if (sharedItems.length > 0) setItems(sharedItems)
    }

    window.addEventListener('hashchange', loadSharedItems)
    return () => window.removeEventListener('hashchange', loadSharedItems)
  }, [])

  useEffect(() => {
    saveItems(items)
  }, [items])

  const openAddDialog = (docType: DocumentType) => {
    setSelectedDocType(docType)
    setEditingItem(null)
    setExpiryDate('')
    setLabel('')
    setNotes('')
    setReminderProfile('balanced')
    setSelectedCustomDays([])
    setIsDialogOpen(true)
  }

  const openEditDialog = (item: ReminderItem) => {
    setSelectedDocType(item.documentType)
    setEditingItem(item)
    setExpiryDate(item.expiryDate)
    setLabel(item.label || '')
    setNotes(item.notes || '')
    setReminderProfile(item.reminderProfile)
    setSelectedCustomDays(item.customDays || [])
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (!selectedDocType || !expiryDate) return

    const newItem: ReminderItem = {
      id: editingItem?.id || crypto.randomUUID(),
      documentType: selectedDocType,
      expiryDate,
      label: label.trim() || undefined,
      notes: notes.trim() || undefined,
      reminderProfile,
      customDays: reminderProfile === 'custom' ? selectedCustomDays : undefined,
    }

    setItems(editingItem ? items.map((item) => (item.id === editingItem.id ? newItem : item)) : [...items, newItem])
    setIsDialogOpen(false)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Remove this document reminder?')) return
    setItems(items.filter((item) => item.id !== id))
  }

  const handleShare = () => {
    navigator.clipboard
      .writeText(buildShareURL(items))
      .then(() => alert('Link copied to clipboard!'))
      .catch((error: unknown) => {
        console.error('Failed to copy URL:', error)
        alert('Failed to copy URL')
      })
  }

  const exportICS = () =>
    downloadFile(buildICS(items), `docdates-reminders-${today()}.ics`, 'text/calendar;charset=utf-8')

  const exportCSV = () => downloadFile(buildCSV(items), `docdates-reminders-${today()}.csv`, 'text/csv;charset=utf-8')

  const sortedItems = [...items].sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {documentCards.map((card) => {
          const Icon = card.icon
          return (
            <button
              type="button"
              key={card.type}
              onClick={() => openAddDialog(card.type)}
              className="group bg-card hover:border-primary focus-visible:ring-ring/50 relative flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 p-4 transition-all outline-none hover:shadow-lg focus-visible:ring-[3px] active:scale-95 md:p-6"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl md:h-14 md:w-14 ${card.color} transition-transform group-hover:scale-110`}
              >
                <Icon className="h-6 w-6 text-white md:h-7 md:w-7" />
              </div>
              <span className="text-center text-sm font-medium md:text-base">{card.label}</span>
              <Plus className="text-muted-foreground absolute top-2 right-2 h-5 w-5 opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          )
        })}
      </div>

      {items.length > 0 ? (
        <div className="pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your reminders ({items.length})</h2>
            <div className="flex items-center gap-3">
              <Button onClick={handleShare} variant="outline" className="cursor-pointer gap-2">
                <Share2 className="h-4 w-4" />
                <span className="hidden sm:block">Share</span>
              </Button>
              <ButtonGroup>
                <Button variant="default" onClick={exportICS} className="cursor-pointer gap-2">
                  <DownloadIcon className="h-4 w-4" />
                  Export to Calendar
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="default" size="icon" className="cursor-pointer" aria-label="More export options">
                      <ChevronDownIcon className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuGroup>
                      <DropdownMenuItem onClick={exportCSV}>
                        <DownloadIcon />
                        Download Spreadsheet (.csv)
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        onClick={() => {
                          if (confirm('Are you sure you want to delete all reminders?')) setItems([])
                        }}
                      >
                        <Trash2 />
                        Delete All
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </ButtonGroup>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {sortedItems.map((item) => {
              const config = getDocumentConfig(item.documentType)
              const Icon = config.icon
              const daysUntil = getDaysUntil(item.expiryDate)
              const isExpired = daysUntil < 0
              const isUrgent = daysUntil >= 0 && daysUntil <= 30
              const nextReminderDate = getNextReminderDate(item.expiryDate, item.reminderProfile, item.customDays)

              return (
                <Card key={item.id} className="gap-0 py-0 transition-all hover:shadow-md">
                  <CardContent className="px-4 py-4 md:px-6">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg md:h-10 md:w-10 ${config.color}`}
                      >
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex items-center justify-between gap-2 md:mb-3">
                          <h3 className="min-w-0 flex-1 font-semibold">
                            {config.label}
                            {item.label && (
                              <span className="ml-2 text-sm font-normal text-blue-600 dark:text-blue-400">
                                ({item.label})
                              </span>
                            )}
                          </h3>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 flex-shrink-0 cursor-pointer"
                              onClick={() => openEditDialog(item)}
                              aria-label={`Edit ${config.label}`}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 flex-shrink-0 cursor-pointer text-red-600 hover:text-red-700"
                              onClick={() => handleDelete(item.id)}
                              aria-label={`Remove ${config.label}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground font-medium">Days left:</span>
                            {isExpired ? (
                              <Badge variant="destructive" className="text-white">
                                Expired
                              </Badge>
                            ) : isUrgent ? (
                              <Badge className="bg-orange-500">{daysUntil} days left</Badge>
                            ) : (
                              <Badge variant="secondary">{daysUntil} days left</Badge>
                            )}
                          </div>
                          {nextReminderDate && (
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground font-medium">Next reminder:</span>
                              <span className="font-medium">{formatDate(nextReminderDate)}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground font-medium">Expires:</span>
                            <span className={`font-semibold ${isExpired ? 'text-red-600 dark:text-red-400' : ''}`}>
                              {formatDate(item.expiryDate)}
                            </span>
                          </div>
                        </div>

                        {item.notes && (
                          <p className="text-muted-foreground mt-2 line-clamp-2 border-t pt-2 text-sm">{item.notes}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      ) : (
        <Card className="border-2 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-4 text-center md:py-8 lg:py-12">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
              <Clock className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="mb-2 text-lg font-semibold">No reminders yet</h2>
            <p className="text-muted-foreground max-w-sm">
              Select a document type above to add your first expiry date and create smart calendar reminders.
            </p>
          </CardContent>
        </Card>
      )}

      {selectedDocType && (
        <DocumentDialog
          key={selectedDocType}
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          selectedDocType={selectedDocType}
          editingItem={editingItem}
          expiryDate={expiryDate}
          onExpiryDateChange={setExpiryDate}
          label={label}
          onLabelChange={setLabel}
          notes={notes}
          onNotesChange={setNotes}
          reminderProfile={reminderProfile}
          onReminderProfileChange={(profile, customDays) => {
            setReminderProfile(profile)
            if (customDays) setSelectedCustomDays(customDays)
          }}
          onSave={handleSave}
          customDays={selectedCustomDays}
        />
      )}
    </div>
  )
}
