export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function getWholesaleDiscountRate(pairs: number): number {
  if (pairs >= 150) return 0.36;
  if (pairs >= 50) return 0.28;
  if (pairs >= 12) return 0.18;
  return 0;
}

export function getWholesaleTierLabel(pairs: number): string {
  if (pairs >= 150) return 'Distributor (150+ pairs)';
  if (pairs >= 50) return 'Retailer (50–149 pairs)';
  if (pairs >= 12) return 'Starter Carton (12–49 pairs)';
  return 'Minimum 12 pairs required';
}

export function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Abbottabad',
  'Bahawalpur',
  'Sargodha',
];

export const FREE_SHIPPING_THRESHOLD = 8000;
export const STANDARD_SHIPPING_FEE = 350;
