import { z } from 'zod';
import { ITEM_CATEGORIES, CAMPUS_LOCATIONS } from '../lib/constants';

const categoryValues = ITEM_CATEGORIES as unknown as [string, ...string[]];
const locationValues = CAMPUS_LOCATIONS as unknown as [string, ...string[]];

const isNotFutureDate = (val: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const today = new Date();
  const localTodayStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
  return val <= localTodayStr;
};

export const reportLostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Item name must be at least 3 characters')
    .max(100, 'Item name cannot exceed 100 characters'),
  category: z.enum(categoryValues, {
    errorMap: () => ({ message: 'Please select a valid category' }),
  }),
  location: z.enum(locationValues, {
    errorMap: () => ({ message: 'Please select a campus location' }),
  }),
  incident_date: z
    .string()
    .min(1, 'Please select the date when the item was lost')
    .refine(isNotFutureDate, 'Date cannot be in the future'),
  approximate_time: z.string().optional(),
  description: z
    .string()
    .trim()
    .min(10, 'Item description must be at least 10 characters')
    .max(1000, 'Item description cannot exceed 1000 characters'),
  image_path: z
    .string()
    .trim()
    .min(1, 'Item photo is mandatory. Please upload a photo before submitting.'),
});

export const reportFoundSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Item name must be at least 3 characters')
    .max(100, 'Item name cannot exceed 100 characters'),
  category: z.enum(categoryValues, {
    errorMap: () => ({ message: 'Please select a valid category' }),
  }),
  location: z.enum(locationValues, {
    errorMap: () => ({ message: 'Please select where you found the item' }),
  }),
  incident_date: z
    .string()
    .min(1, 'Please select the date when the item was found')
    .refine(isNotFutureDate, 'Date cannot be in the future'),
  approximate_time: z.string().optional(),
  description: z
    .string()
    .trim()
    .min(10, 'Item description must be at least 10 characters')
    .max(1000, 'Item description cannot exceed 1000 characters'),
  private_handover_notes: z
    .string()
    .max(500, 'Handover notes cannot exceed 500 characters')
    .optional(),
  image_path: z
    .string()
    .trim()
    .min(1, 'Item photo is mandatory. Please upload a photo before submitting.'),
});

export type ReportLostFormData = z.infer<typeof reportLostSchema>;
export type ReportFoundFormData = z.infer<typeof reportFoundSchema>;
