import {
  Briefcase,
  CalendarDays,
  Car,
  CreditCard,
  FileText,
  Heart,
  Home,
  IdCard,
  type LucideIcon,
  Wallet,
} from 'lucide-react'
import type { DocumentType } from './types'

export interface DocumentCardConfig {
  type: DocumentType
  label: string
  icon: LucideIcon
  color: string
  helperText: string
  notesPlaceholder: string
}

export const documentCards: DocumentCardConfig[] = [
  {
    type: 'passport',
    label: 'Passport',
    icon: FileText,
    color: 'bg-blue-500',
    helperText: 'Renew ahead of travel, valid for 5-10 years',
    notesPlaceholder: 'e.g., Renew ahead of travel, valid for 5-10 years...',
  },
  {
    type: 'residence_visa',
    label: 'UAE Residence Visa',
    icon: IdCard,
    color: 'bg-purple-500',
    helperText: 'Check biometrics slot, valid for 1-3 years',
    notesPlaceholder: 'e.g., Check biometrics slot, valid for 1-3 years...',
  },
  {
    type: 'emirates_id',
    label: 'Emirates ID',
    icon: CreditCard,
    color: 'bg-green-500',
    helperText: 'Valid for 1-5 years, required for most services',
    notesPlaceholder: 'e.g., Valid for 5 years, required for most services...',
  },
  {
    type: 'driving_license',
    label: 'Driving License',
    icon: Car,
    color: 'bg-cyan-500',
    helperText: 'Valid for 5 years, renew online via RTA',
    notesPlaceholder: 'e.g., Valid for 5 years, renew online via RTA...',
  },
  {
    type: 'ejari',
    label: 'Tenancy (Ejari)',
    icon: Home,
    color: 'bg-pink-500',
    helperText: 'Annual renewal, attach family members',
    notesPlaceholder: 'e.g., Annual renewal, attach family members...',
  },
  {
    type: 'vehicle_registration',
    label: 'Vehicle Registration',
    icon: CalendarDays,
    color: 'bg-indigo-500',
    helperText: 'Annual renewal, different date than insurance',
    notesPlaceholder: 'e.g., Annual renewal, different date than insurance...',
  },
  {
    type: 'vehicle_insurance',
    label: 'Vehicle Insurance',
    icon: Car,
    color: 'bg-emerald-500',
    helperText: 'Annual renewal, required for registration',
    notesPlaceholder: 'e.g., Annual renewal, required for registration...',
  },
  {
    type: 'medical_insurance',
    label: 'Medical Insurance',
    icon: Heart,
    color: 'bg-red-500',
    helperText: 'Annual renewal, check coverage details',
    notesPlaceholder: 'e.g., Annual renewal, check coverage details...',
  },
  {
    type: 'credit_card',
    label: 'Credit/Debit Card',
    icon: Wallet,
    color: 'bg-yellow-500',
    helperText: 'Enter MM/YY, auto-set to last day of month',
    notesPlaceholder: 'e.g., Bank name, card type, renewal process...',
  },
  {
    type: 'trade_license',
    label: 'Trade License',
    icon: Briefcase,
    color: 'bg-orange-500',
    helperText: 'Annual renewal for founders/freelancers',
    notesPlaceholder: 'e.g., Annual renewal for founders/freelancers...',
  },
  {
    type: 'other_visa',
    label: 'Other Visa',
    icon: FileText,
    color: 'bg-slate-500',
    helperText: 'Schengen, US, UK, etc. visas and permits',
    notesPlaceholder: 'e.g., Schengen, US, UK - renewal requirements...',
  },
  {
    type: 'custom_document',
    label: 'Custom Document',
    icon: FileText,
    color: 'bg-gray-500',
    helperText: 'Parking permits, IDP, school IDs, etc.',
    notesPlaceholder: 'e.g., Parking permit, IDP, school ID - renewal info...',
  },
]

export function getDocumentConfig(type: DocumentType) {
  const config = documentCards.find((card) => card.type === type)
  if (!config) throw new Error(`Document config not found for type: ${type}`)
  return config
}
