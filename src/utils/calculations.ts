import { Member, MembershipStatus, PlanConfig,PlanType } from "../types/gym";

export const DEFAULT_PLAN_CATALOG:Record <PlanType,PlanConfig>={
     monthly: {
    label: 'MONTHLY',
    durationMonths: 1,
    monthlyRate: 700,
    steamPasses: 2,
    saunaPasses: 0,
  },
  quarterly: {
    label: 'QUARTERLY',
    durationMonths: 3,
    monthlyRate: 650, // 650 x 3 = 1950
    steamPasses: 2,
    saunaPasses: 1,
  },
  yearly: {
    label: 'YEARLY',
    durationMonths: 12,
    monthlyRate: 600, // 600 x 12 = 7200
    steamPasses: 5,
    saunaPasses: 5,
  },
}

export function calculatePlanTotal(config:PlanConfig):number {
    return config.monthlyRate*config.durationMonths;
}

export function calculateExpiryDate(startDateISO:string,monthsToAdd:number):string{
    const date = new Date (startDateISO);
    if (Number.isNaN(date.getTime())){
        const fallback = new Date();
        fallback.setMonth(fallback.getMonth()+monthsToAdd);
        return fallback.toISOString().split('T')[0]??'';
    }
    date.setMonth(date.getMonth()+monthsToAdd);
    return date.toISOString().split('T')[0]??'';
}
export function getMembershipStatus(
    endDateISO: string,
  todayISO: string = new Date().toISOString().split('T')[0] ?? ''
  ): MembershipStatus {
    const end = new Date(endDateISO).getTime();
     const today = new Date(todayISO).getTime();
      const diffDays = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
       if (diffDays < 0) return { state: 'expired', daysOverdue: Math.abs(diffDays) };
       if (diffDays <= 7) return { state: 'expiring_soon', daysLeft: diffDays };
         return { state: 'active', daysLeft: diffDays };
  }
  
export function buildRenewalMessage(member: Member, status: MembershipStatus): string {
  const dueText = member.dueAmount > 0 ? ` Pending balance: ₹${member.dueAmount}.` : '';

  switch (status.state) {
    case 'expired':
      return `Hi ${member.fullName}, your BRAVO-2 GYM membership expired ${status.daysOverdue} day(s) ago on ${member.endDate}.${dueText} Renew today to keep training!`;
    case 'expiring_soon':
      return `Hi ${member.fullName}, reminder from BRAVO-2 GYM: your membership expires in ${status.daysLeft} day(s) on ${member.endDate}.${dueText} Renew early to avoid interruption.`;
    case 'active':
      return `Hi ${member.fullName}, your BRAVO-2 GYM membership is active until ${member.endDate} (${status.daysLeft} days left).${dueText}`;

      default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}
export function numberToRupeeWords(num: number): string {

  if (num === 0) return 'ZERO ONLY';
const ones = [
    '', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN',
    'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN',
  ];
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
  const belowThousand = (n: number): string => {
    if (n === 0) return '';
    if (n < 20) return ones[n] ?? '';
    if (n < 100) return `${tens[Math.floor(n / 10)] ?? ''} ${ones[n % 10] ?? ''}`.trim();
    return `${ones[Math.floor(n / 100)] ?? ''} HUNDRED ${belowThousand(n % 100)}`.trim();
  };
   let words = '';
  const thousands = Math.floor(num / 1000);
  const remainder = num % 1000;
  if (thousands > 0) words += `${belowThousand(thousands)} THOUSAND `;
  if (remainder > 0) words += belowThousand(remainder);
  return `${words.trim()} ONLY`;
}