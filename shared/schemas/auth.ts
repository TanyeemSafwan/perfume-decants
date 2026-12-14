import { z } from 'zod'
import { isValidBdPhone } from '../utils/phone'

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export const customerRegisterSchema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().refine(isValidBdPhone, 'Enter a valid Bangladeshi mobile number'),
  email: z.string().email().optional().or(z.literal('')),
  password: z.string().min(8),
})

export const customerLoginSchema = z.object({
  phone: z.string().refine(isValidBdPhone, 'Enter a valid Bangladeshi mobile number'),
  password: z.string().min(1),
})

export const addressBookEntrySchema = z.object({
  label: z.string().max(40).default('Home'),
  division: z.string().min(1),
  district: z.string().min(1),
  area: z.string().min(1),
  address: z.string().min(5),
  landmark: z.string().max(200).optional(),
})
