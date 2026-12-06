import { parsePaymentSms } from './sms-parser';

describe('parsePaymentSms', () => {
  it('reads a bKash "money received" SMS', () => {
    const sms = 'You have received Tk 20.00 from 01712345678. Ref N/A. Fee Tk 0.00. Balance Tk 1,234.56. TrxID BL12ABC3DE at 06/12/2026 10:30';
    expect(parsePaymentSms(sms, 'bKash')).toEqual({ provider: 'BKASH', amount: 20, transactionId: 'BL12ABC3DE', payerNumber: '01712345678' });
  });

  it('reads a multi-line Nagad SMS', () => {
    const sms = 'Money Received.\nAmount: Tk 1,020.50\nSender: 01812345678\nRef: N/A\nTxnID: 74abcd12\nBalance: Tk 2,000.00\n06/12/2026 10:30';
    expect(parsePaymentSms(sms, 'NAGAD')).toEqual({ provider: 'NAGAD', amount: 1020.5, transactionId: '74ABCD12', payerNumber: '01812345678' });
  });

  it('works out the provider from the text when the sender is missing', () => {
    expect(parsePaymentSms('You have received Tk 20.00 from 01712345678. TrxID ABC123XYZ at 06/12/2026')?.provider).toBe('BKASH');
  });

  it('ignores SMS that are not incoming money', () => {
    expect(parsePaymentSms('Cash Out Tk 500.00 to 01712345678 successful. Fee Tk 9.25. TrxID ABC123XYZ', 'bKash')).toBeNull();
    expect(parsePaymentSms('Your bKash verification code is 123456', 'bKash')).toBeNull();
    expect(parsePaymentSms('You have received a gift!', 'bKash')).toBeNull();
  });
});

describe('parsePaymentSms with real bKash/Nagad formats', () => {
  it('reads a real bKash receive SMS', () => {
    const sms = 'You have received Tk 10.00 from 01700000001. Fee Tk 0.00. Balance Tk 10.67. TrxID DL00TEST01 at 06/12/2026 17:35';
    expect(parsePaymentSms(sms, 'bKash')).toEqual({ provider: 'BKASH', amount: 10, transactionId: 'DL00TEST01', payerNumber: '01700000001' });
  });

  it('keeps bKash as the provider when the payer wrote "Ref Nagad"', () => {
    const sms = 'You have received Tk 1,000.00 from 01700000002. Ref Nagad. Fee Tk 0.00. Balance Tk 1,016.67. TrxID DK00TEST02 at 30/11/2026 15:00';
    expect(parsePaymentSms(sms, 'bKash')).toMatchObject({ provider: 'BKASH', amount: 1000, transactionId: 'DK00TEST02' });
  });

  it('reads a real multi-line Nagad receive SMS', () => {
    const sms = 'Money Received.\nAmount: Tk 10.00\nSender: 01700000001\nRef: N/A\nTxnID: 76TEST01\nBalance: Tk 16.87\n06/12/2026 17:36';
    expect(parsePaymentSms(sms, 'NAGAD')).toEqual({ provider: 'NAGAD', amount: 10, transactionId: '76TEST01', payerNumber: '01700000001' });
  });

  it('ignores Nagad "Add Money" from a card', () => {
    const sms = 'Add Money Successful.\nFrom: VISA-SOUTHEAST BANK LIMITED/VISA\nAmount: Tk 1000\nSender: 01700000003\nTxnID: 76TEST02\nBalance: Tk 1006.87\n30/11/2026 15:50';
    expect(parsePaymentSms(sms, 'NAGAD')).toBeNull();
  });

  it('is not fooled by a fake TrxID or amount typed into the reference', () => {
    const bkash = 'You have received Tk 1.00 from 01700000001. Ref TrxID FAKE1234 Tk 500. Fee Tk 0.00. Balance Tk 5.00. TrxID DL00REAL01 at 06/12/2026 17:40';
    expect(parsePaymentSms(bkash, 'bKash')).toMatchObject({ amount: 1, transactionId: 'DL00REAL01' });
    const nagad = 'Money Received.\nAmount: Tk 1.00\nSender: 01700000001\nRef: TxnID FAKE5678\nTxnID: 76REAL01\nBalance: Tk 5.00\n06/12/2026 17:40';
    expect(parsePaymentSms(nagad, 'NAGAD')).toMatchObject({ amount: 1, transactionId: '76REAL01' });
  });
});
