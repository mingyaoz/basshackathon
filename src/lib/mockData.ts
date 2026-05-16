import { addDays, subDays } from 'date-fns';
import staticCustomers from './customers.json';

export interface Customer {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantType: 'saas' | 'media';
  name: string;
  email: string;
  avatarUrl?: string;
  plan: string;
  monthlyPrice: number;
  lastActiveDate: string; // ISO String
  
  // SaaS Optional
  activeDaysLast30?: number; 
  eventsLast30Days?: number; 
  onboardingPercentage?: number; 
  supportTickets?: number; 
  failedPayments?: number;
  coreFeatureAdoption?: number; 
  npsScore?: number | null; 
  
  // Media Optional
  appOpensPerDay?: number;
  readThroughRate?: number;
  clickThroughRate?: number;
  notificationsOpened?: number;
  paywallHits?: number;
  
  subscriptionAgeDays: number;

  healthScore: number; // 0-100
  churnProbability: number; // 0-100
  riskLevel: 'Low' | 'Medium' | 'High';
  recentBehavior: string;
}

export const generateMockCustomers = (): Customer[] => {
  const customers: Customer[] = [];
  
  // Load 2381 structured customer rows dynamically scoped to clients
  customers.push(...(staticCustomers as Customer[]));

  return customers;
};

// Timeline for individual view (unchanged)
export interface EngagementDataPoint {
  date: string;
  usage: number;
}

export const getEngagementTimeline = (): EngagementDataPoint[] => {
  const data: EngagementDataPoint[] = [];
  const today = new Date();
  
  for (let i = 30; i >= 0; i--) {
    const date = subDays(today, i);
    let usage = 0;
    if (i > 14) {
      usage = Math.floor(Math.random() * 20) + 40; 
    } else if (i > 7) {
      usage = Math.floor(Math.random() * 10) + 10;
    } else {
      usage = Math.floor(Math.random() * 3);
    }
    
    data.push({
      date: date.toISOString().split('T')[0],
      usage: usage
    });
  }
  
  return data;
};
