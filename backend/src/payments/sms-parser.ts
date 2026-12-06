/**
 * Parses the "money received" SMS that bKash and Nagad send to a personal
 * account, so payments can be verified automatically.
 *
 * Real formats (December 2026; matching is lenient in case wording shifts):
 *   bKash: "You have received Tk 10.00 from 01XXXXXXXXX. Fee Tk 0.00.
 *           Balance Tk 10.67. TrxID DL62GVCIZO at 06/12/2026 17:35"
 *          (an optional "Ref <text>." written by the payer follows the number)
 *   Nagad: "Money Received.\nAmount: Tk 10.00\nSender: 01XXXXXXXXX\nRef: N/A\n
 *           TxnID: 76FUMXRL\nBalance: Tk 16.87\n06/12/2026 17:36"
 *
 * The payer controls the Ref text, so the amount is taken from before it and
 * the transaction ID from after it (the last one in the message).
 */
export type ParsedPaymentSms = {
  provider: 'BKASH' | 'NAGAD';
  amount: number;
  transactionId: string;
  payerNumber: string | null;
};

const TRX = /\b(?:TrxID|Trx\s*ID|TxnID|Txn\s*ID|Transaction\s*ID)\s*[:.#-]?\s*([A-Z0-9]{6,30})\b/gi;
const AMOUNT = /(?:Tk\.?|BDT|৳)\s*([\d,]+(?:\.\d{1,2})?)/i;
const PAYER = /(?:from|sender\s*:?)\s*(?:\+?88)?(01[3-9]\d{8})\b/i;

export function detectProvider(sender: string | undefined, text: string): 'BKASH' | 'NAGAD' | null {
  // The SMS sender ID decides; the body can mention the other wallet (e.g. "Ref Nagad").
  const from = (sender || '').toLowerCase();
  if (from.includes('bkash')) return 'BKASH';
  if (from.includes('nagad')) return 'NAGAD';
  if (/\btrx\s*id\b/i.test(text)) return 'BKASH';
  if (/\btxn\s*id\b/i.test(text)) return 'NAGAD';
  return null;
}

export function parsePaymentSms(text: string, sender?: string): ParsedPaymentSms | null {
  const body = text.replace(/\s+/g, ' ').trim();
  // Only incoming money: ignore cash-out, payments, OTPs and promotions.
  if (!/\breceived\b/i.test(body)) return null;
  const provider = detectProvider(sender, body);
  const trx = [...body.matchAll(TRX)].pop();
  const amount = body.match(AMOUNT);
  if (!provider || !trx || !amount) return null;
  const value = Number(amount[1].replace(/,/g, ''));
  if (!Number.isFinite(value) || value <= 0) return null;
  return {
    provider,
    amount: value,
    transactionId: trx[1].toUpperCase(),
    payerNumber: body.match(PAYER)?.[1] ?? null,
  };
}
