import { addMonths, isAfter, isBefore, startOfToday } from 'date-fns';

export type MembershipStatus = 'Active' | 'Expired';

export function calculateEndDate(startDate: Date, planMonths: number): Date {
  return addMonths(startDate, planMonths);
}

export function getStatus(endDate: Date): MembershipStatus {
  const today = startOfToday();
  return isAfter(endDate, today) ? 'Active' : 'Expired';
}

export const MEMBERSHIP_PLANS = [
  { label: '1 Month', value: 1 },
  { label: '3 Months', value: 3 },
  { label: '6 Months', value: 6 },
  { label: '12 Months', value: 12 },
];
