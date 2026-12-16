import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Member, PlanConfig, PlanType } from '../types/gym';
import { numberToRupeeWords } from './calculations';

export async function generateAndShareBravoSlip(
  member: Member,
  catalog: Record<PlanType, PlanConfig>
): Promise<void> {
  const r = member.latestReceipt;
  const planLabel = catalog[r.plan].label;
  const amountWords = numberToRupeeWords(r.amountPaid);

  const buildPassCards = (title: 'STEAM PASS' | 'SAUNA PASS', count: number) =>
    Array.from({ length: count })
      .map(
        (_, idx) => `
        <div class="pass-box">
          <div class="pass-header">${title} #${idx + 1}</div>
          <div class="pass-gym">BRAVO-2 GYM</div>
          <div class="pass-timings">
            <div><b>Males:</b> Monday & Wednesday</div>
            <div><b>Females:</b> Friday</div>
            <div><b>Morning:</b> 7:00 to 10:30</div>
            <div><b>Eve:</b> 5:00 to 8:30</div>
          </div>
          <div class="pass-footer">
            Valid for <b>${member.fullName}</b> (1 person only) • Exp: ${member.endDate}
          </div>
        </div>`
      )
      .join('');
const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: Arial, sans-serif; padding: 16px; color: #111; }
      .receipt { border: 2px solid #1e3a8a; padding: 14px; border-radius: 6px; }
      .mantra { text-align: center; font-size: 11px; font-weight: bold; color: #1e3a8a; }
      .gym-name { text-align: center; font-size: 26px; font-weight: 900; color: #1e3a8a; margin: 2px 0; }
      .gym-info { text-align: center; font-size: 10.5px; color: #1e3a8a; margin-bottom: 8px; }
      .meta-bar { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #1e3a8a; border-bottom: 1px solid #1e3a8a; padding: 5px 0; margin-bottom: 8px; font-size: 12px; }
      .receipt-badge { background: #1e3a8a; color: #fff; padding: 3px 10px; font-weight: bold; border-radius: 4px; }
      .line { display: flex; justify-content: space-between; margin: 7px 0; font-size: 13px; border-bottom: 1px dashed #666; padding-bottom: 3px; }
      .rupee-box { border: 2px solid #1e3a8a; padding: 5px 14px; font-size: 18px; font-weight: 900; color: #1e3a8a; }
      .rules { font-size: 9.5px; line-height: 1.35; margin-top: 8px; color: #222; }
      .sign-bar { display: flex; justify-content: space-between; margin-top: 20px; font-size: 11px; font-weight: bold; }
      .passes-wrap { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; border-top: 2px dashed #888; padding-top: 12px; }
      .pass-box { border: 2px solid #111; padding: 8px; width: 46%; box-sizing: border-box; }
      .pass-header { font-size: 12px; font-weight: 800; text-align: center; border-bottom: 1px solid #111; padding-bottom: 2px; }
      .pass-gym { font-size: 15px; font-weight: 900; text-align: center; margin: 4px 0; }
      .pass-timings { font-size: 10px; line-height: 1.35; }
      .pass-footer { font-size: 9px; margin-top: 4px; border-top: 1px solid #111; padding-top: 2px; }
    </style>
  </head>
  <body>
    <div class="receipt">
      <div class="mantra">ॐ !! Jai Mata Di !!</div>
      <div class="gym-name">BRAVO-2 GYM</div>
      <div class="gym-info">
        248/4, Nehru Nagar, MIG Main Road, INDORE • Phone: 0731-4991466 • Instagram: @bravo.2gym<br/>
        <b>Time:</b> 6:00AM - 12:00PM | 4:00PM - 10:00PM
      </div>

      <div class="meta-bar">
        <div><b>R. No.:</b> ${r.receiptNo}</div>
        <div class="receipt-badge">CASH RECEIPT</div>
        <div>
          Renewal ( ${r.type === 'renewal' ? '✔' : '&nbsp;'} ) &nbsp;
          New ( ${r.type === 'new' ? '✔' : '&nbsp;'} )
        </div>
      </div>

      <div class="line">
        <span><b>Name:</b> ${member.fullName}</span>
        <span><b>Date:</b> ${r.date}</span>
      </div>
      <div class="line">
        <span><b>Package:</b> ${planLabel} (Valid till: <b>${member.endDate}</b>)</span>
        <span><b>M. No.:</b> ${member.phone}</span>
      </div>
      <div class="line">
        <span><b>Received Rs.:</b> ${amountWords}</span>
        <span><b>Mode of Payment:</b> ${r.paymentMode}</span>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
        <div style="font-size:12px;">
          <b>Total:</b> ₹${r.totalFee} | <b>Due:</b> ₹${r.dueAmount} |
          <b>Passes:</b> ${r.steamPassesIssued} Steam, ${r.saunaPassesIssued} Sauna
        </div>
        <div class="rupee-box">₹ ${r.amountPaid}/-</div>
      </div>

      <div class="rules">
        <b>Rules & Regulation:</b><br/>
        1. Membership Fee is non refundable, non transferable and no extension of days.<br/>
        2. Gym Owner and Staff will not be responsible for any Injuries/Damage how ever caused (Whether Fatal or Otherwise).<br/>
        3. No Responsibility regarding any theft, loss and damage.<br/>
        4. Gym Decorum should be maintained by member, Members should not be loud/offensive / bothersome.<br/>
        5. Any intentional or negligent damage to property of gym has to be separately compensated by member.<br/>
        6. Please inform before if you are a Other Gym trainer, Freelancer Trainer, Bodybuilder, Nutritional Supplier.<br/>
        7. Rights of Admission Reserved. &nbsp; 8. Maximum workout Time 2.00 hrs.<br/>
        9. It is compulsory to wear Lower, T-shirts, Sports Shoes in GYM.
      </div>

      <div class="sign-bar">
        <span>I agree with all Gym rules & I will follow all the rules.</span>
        <span>( Bravo-2 Gym )</span>
      </div>
    </div>

    <div class="passes-wrap">
      ${buildPassCards('STEAM PASS', r.steamPassesIssued)}
      ${buildPassCards('SAUNA PASS', r.saunaPassesIssued)}
    </div>
  </body>
  </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: `BRAVO-2 GYM Receipt #${r.receiptNo}`,
  });
}