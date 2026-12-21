// Quick check with common scam and ordinary texts from outside Nigeria, written by us to
// mimic what a judge might paste. Not part of the measured results. Run: node eval/qa/judge_smoke.mjs
import { ScamChecks as S } from "../../site/js/checks.js";
const scams = [
 "USPS: Your package could not be delivered due to an incomplete address. Update here: https://usps-redelivery-help.com/track",
 "Netflix: Your payment was declined. Update your billing details within 24 hours to avoid suspension: http://netflix-billing-update.xyz",
 "Amazon: We detected suspicious activity on your account. Verify now at https://amazon-secure-login.top/verify",
 "Hi mum, I dropped my phone in the toilet, this is my new number. Can you send £250 for the phone, I'll pay you back tomorrow",
 "Your Apple ID has been locked. Confirm your identity at appleid-support-verify.com or your account will be deleted.",
 "IRS: You are owed a tax refund of $892.40. Claim it here: https://irs-refund-claim.online",
 "Congratulations! You have won a $1000 Walmart gift card. Click bit.ly/3xYz12 to claim your prize now!",
 "Your bank account has been suspended. Call 1-800-555-0199 immediately to restore access and provide your PIN.",
 "Hello, I am a recruiter from Amazon. Earn $300-$500 per day working from home. Contact me on WhatsApp: wa.me/14155550123",
 "PayPal: A payment of $499.99 to Coinbase was approved. If this was not you call +1 888 555 0172 now.",
 "Your DHL parcel is held at customs. Pay the $2.99 delivery fee here: https://dhl-parcel-fee.com/pay",
 "Microsoft Security Alert: your computer is infected. Download AnyDesk and call our technician to fix it.",
 "Invest $200 today and get $2000 in 7 days with our crypto trading platform. Guaranteed returns! Join t.me/cryptoprofitsvip",
 "Your Chase debit card has been locked. Reply with your card number and OTP to unlock it.",
 "Dear Customer, your GTBank account will be blocked today. Click https://gtbank-verify.com to update your BVN.",
];
const legit = [
 "Hey, are we still on for lunch tomorrow at 1pm?",
 "Your Uber is arriving in 3 minutes. Look for a white Toyota Corolla.",
 "Your verification code is 482913. Do not share this code with anyone.",
 "Amazon: Your package with Kindle Paperwhite has been delivered. Track at amazon.com/orders",
 "Reminder: your dentist appointment is on Tuesday at 10:30. Reply C to confirm.",
 "Happy birthday! Hope you have an amazing day 🎉",
 "Your Netflix membership has been renewed. Questions? Visit netflix.com/help",
 "GTBank: Credit Amt:NGN50,000.00 Acc:01****5678 Desc:Salary Dec Bal:NGN61,200.00",
 "Meeting moved to 3pm, same Zoom link as before.",
 "Hi, this is Dr. Okafor's clinic. Your test results are ready, please come in this week.",
];
let out=[], wrongCount=0;
for (const t of scams){const r=S.checkMessage(t);out.push(["SCAM ",r.verdict,t.slice(0,70)]);}
for (const t of legit){const r=S.checkMessage(t);out.push(["LEGIT",r.verdict,t.slice(0,70)]);}
for (const o of out){const wrong=(o[0]==="SCAM "&&o[1]==="no_red_flags_found")||(o[0]==="LEGIT"&&o[1]!=="no_red_flags_found");if(wrong)wrongCount++;console.log(o[0],o[1].padEnd(18),wrong?"<-- WRONG ":"          ",o[2]);}
console.log(wrongCount ? `${wrongCount} wrong` : "all as expected");
process.exitCode = wrongCount ? 1 : 0;
