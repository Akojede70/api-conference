export type pointPaymentInterface = {
  id: number | null | undefined;
  userId: number | null | undefined;
  program: string | null | undefined;
  email: string | null | undefined;
  userName: string | null | undefined;
  type: string | null | undefined;
  itemId: string | null | undefined;
  method: string | null | undefined;
  period: string | null | undefined;
  subjects: string[] | null | undefined;
  valuePrice: number | null | undefined;
};

export type initializeMonnifyTransactionInterface = {
  amount: number;
  paymentDescription: string;
  redirectUrl?: string;
  metadata?: Record<string, unknown>;
};

export type monnifyCheckoutResponse = {
  message: string;
  checkoutUrl: string;
  paymentReference: string;
  transactionReference: string;
};
