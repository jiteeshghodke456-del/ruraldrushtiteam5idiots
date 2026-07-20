// Curated rural districts across NABARD priority states, for realistic profiles.
export interface Geo { state: string; district: string; }

export const GEOS: Geo[] = [
  { state: 'Maharashtra', district: 'Ahmednagar' },
  { state: 'Maharashtra', district: 'Kolhapur' },
  { state: 'Maharashtra', district: 'Yavatmal' },
  { state: 'Uttar Pradesh', district: 'Barabanki' },
  { state: 'Uttar Pradesh', district: 'Gorakhpur' },
  { state: 'Uttar Pradesh', district: 'Sitapur' },
  { state: 'Bihar', district: 'Muzaffarpur' },
  { state: 'Bihar', district: 'Khagaria' },
  { state: 'Madhya Pradesh', district: 'Chhindwara' },
  { state: 'Madhya Pradesh', district: 'Rewa' },
  { state: 'Rajasthan', district: 'Bhilwara' },
  { state: 'Rajasthan', district: 'Nagaur' },
  { state: 'Karnataka', district: 'Mandya' },
  { state: 'Karnataka', district: 'Kalaburagi' },
  { state: 'Gujarat', district: 'Banaskantha' },
  { state: 'Tamil Nadu', district: 'Erode' },
  { state: 'West Bengal', district: 'Nadia' },
  { state: 'Odisha', district: 'Ganjam' },
];

// Name fragments for generating plausible enterprise/owner names.
export const VILLAGE = ['Rampur', 'Shivpur', 'Gangapur', 'Lakshmipur', 'Chandpur',
  'Govindpur', 'Narayanpur', 'Kishanganj', 'Bhagwanpur', 'Devgaon', 'Sundarpur', 'Maheshwar'];

export const FIRST_F = ['Sunita', 'Lakshmi', 'Meena', 'Radha', 'Kavita', 'Sarita', 'Geeta', 'Anita', 'Pushpa', 'Rekha'];
export const FIRST_M = ['Ramesh', 'Suresh', 'Mahesh', 'Vijay', 'Anil', 'Sanjay', 'Rajesh', 'Prakash', 'Dinesh', 'Ashok'];
export const LAST = ['Devi', 'Kumari', 'Bai', 'Yadav', 'Patil', 'Sharma', 'Verma', 'Gowda', 'Das', 'Singh'];
