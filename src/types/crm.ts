export type Tier = 'Hot' | 'Warm' | 'Cold';

export type OutreachStatus =
  | 'Uncontacted'
  | 'Outreach Sent'
  | 'Meeting Booked'
  | 'Negotiating'
  | 'Closed';

export interface Prospect {
  id: string;
  name: string;          // Company name
  contactName: string;   // Contact person
  contactRole: string;   // Their role
  domain: string;
  email: string;
  linkedin: string;
  tier: Tier;
  status: OutreachStatus;
  savings: number;       // Est. Savings/mo in USD (low end)
  savingsLabel: string;  // Display label e.g. "$8k–25k"
  techStack: string;
  scratchpad: string;
  apiValidationKey: string;
  specialInterests: string;  // Pitch angle
}
