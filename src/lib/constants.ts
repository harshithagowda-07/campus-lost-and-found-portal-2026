export const CAMPUS_LOCATIONS = [
  'Central Library',
  'Computer Laboratory',
  'Cafeteria',
  'Auditorium',
  'Classroom Block A',
  'Classroom Block B',
  'Main Entrance',
  'Playground',
  'Parking Area',
  'Student Activity Center',
  'Science Complex',
  'Engineering Building',
  'Administration Hall',
] as const;

export const ITEM_CATEGORIES = [
  'Identity Cards',
  'Books & Notebooks',
  'Mobile Phones',
  'Laptops & Tablets',
  'Wallets & Purses',
  'Keys & Keychains',
  'Water Bottles',
  'Bags & Backpacks',
  'Chargers & Accessories',
  'USB Drives',
  'Clothing & Jackets',
  'Sports Equipment',
  'Jewelry & Watches',
  'Other',
] as const;

export const ITEM_STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending', color: 'text-amber-700 border-amber-200', bg: 'bg-amber-50' },
  verified: { label: 'Verified', color: 'text-blue-700 border-blue-200', bg: 'bg-blue-50' },
  matched: { label: 'Matched', color: 'text-indigo-700 border-indigo-200', bg: 'bg-indigo-50' },
  returned: { label: 'Returned', color: 'text-emerald-700 border-emerald-200', bg: 'bg-emerald-50' },
};

export const CLAIM_STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending Review', color: 'text-amber-700 border-amber-200', bg: 'bg-amber-50' },
  under_review: { label: 'Under Review', color: 'text-indigo-700 border-indigo-200', bg: 'bg-indigo-50' },
  approved: { label: 'Approved (Pending Handover)', color: 'text-emerald-700 border-emerald-200', bg: 'bg-emerald-50' },
  rejected: { label: 'Rejected', color: 'text-rose-700 border-rose-200', bg: 'bg-rose-50' },
  cancelled: { label: 'Cancelled by User', color: 'text-slate-600 border-slate-200', bg: 'bg-slate-100' },
};
