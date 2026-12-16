export type PlanType = 'monthly' | 'quarterly' |  'yearly'
export type TransactionType = 'new' | 'renewal';
export type PaymentMode = 'Cash' | 'Online';


export interface PlanConfig {
    label:string;
    durationMonths:number;
   monthlyRate:number;
   steamPasses:number;
   saunaPasses:number;
}

export type MembershipStatus =
  | { state: 'active'; daysLeft: number }
  | { state: 'expiring_soon'; daysLeft: number } // <= 7 days remaining
  | { state: 'expired'; daysOverdue: number }
//   |{state:'No'; daysOverdue: number}


  export interface ReceiptRecord{
    receiptNo:number;
    type:TransactionType;
    date:string;
    plan:PlanType;
    totalFee:number;
    amountPaid:number;
    dueAmount:number;
    paymentMode:PaymentMode;
    steamPassesIssued:number;
    saunaPassesIssued:number;

      }

  export interface Member {
  id: string;
  fullName: string;
  phone: string;
  plan: PlanType;
  startDate: string;
  endDate: string;
  totalFee: number;
  amountPaid: number;
  dueAmount: number;
  steamPassesLeft: number;
  saunaPassesLeft: number;
  latestReceipt: ReceiptRecord;
}

export type FilterTab = 'all' | 'active' | 'expiring_soon' | 'expired';
