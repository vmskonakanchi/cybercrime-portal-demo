export const EVIDENCE_EXTRACT_SCHEMA = {
  type: 'object',
  properties: {
    amount: {
      type: 'number',
      description: 'Transaction amount in Indian rupees shown on the receipt, as a number',
    },
    mode: {
      type: 'string',
      description: 'Payment mode shown on the receipt, such as UPI, bank transfer, wallet, card, or other',
    },
    transactionId: {
      type: 'string',
      description: 'Transaction, reference, or UTR ID shown on the receipt',
    },
    fromAccountLast4: {
      type: 'string',
      description: 'Last 4 digits of the sender account number or UPI handle',
    },
    toAccountOrUpi: {
      type: 'string',
      description: 'Payee UPI ID, bank account number, or merchant name shown on the receipt',
    },
    platformOrApp: {
      type: 'string',
      description: 'App or platform used for the payment, for example WhatsApp, PhonePe, Google Pay, or Paytm',
    },
    dateTime: {
      type: 'string',
      description: 'Transaction date and time shown on the receipt',
    },
  },
};

function clean(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return String(value);
}

export function mapExtractResultToPatch(result: Record<string, unknown> = {}) {
  const amount = result.amount != null ? Number(result.amount) : NaN;
  const transaction: Record<string, unknown> = {};
  if (Number.isFinite(amount) && amount > 0) transaction.amountInr = amount;
  if (clean(result.mode)) transaction.mode = clean(result.mode);
  if (clean(result.transactionId)) transaction.transactionId = clean(result.transactionId);
  if (clean(result.fromAccountLast4)) transaction.fromAccountLast4 = clean(result.fromAccountLast4);
  if (clean(result.toAccountOrUpi)) transaction.toAccountOrUpi = clean(result.toAccountOrUpi);
  if (clean(result.dateTime)) transaction.dateTime = clean(result.dateTime);

  const patch: {
    transactions: Record<string, unknown>[];
    incident?: { platformOrApp: string };
  } = {
    transactions: Object.keys(transaction).length > 0 ? [transaction] : [],
  };

  const platformOrApp = clean(result.platformOrApp);
  if (platformOrApp) {
    patch.incident = { platformOrApp };
  }

  return patch;
}
