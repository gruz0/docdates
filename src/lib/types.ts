export type DocumentType =
  | 'passport'
  | 'residence_visa'
  | 'emirates_id'
  | 'driving_license'
  | 'ejari'
  | 'vehicle_registration'
  | 'vehicle_insurance'
  | 'medical_insurance'
  | 'credit_card'
  | 'other_visa'
  | 'custom_document'
  | 'trade_license'

export type ReminderProfile = 'careful' | 'balanced' | 'lastMinute' | 'custom'

export interface ReminderItem {
  id: string
  documentType: DocumentType
  expiryDate: string
  label?: string
  notes?: string
  reminderProfile: ReminderProfile
  customDays?: number[]
}
