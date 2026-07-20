export interface Discount {
  id: number;
  userId: number;
  program: string;
  code: string;
  period: number;
  valid: boolean;
  wasUsed: boolean;
  startDate: string;
  expireDate: string;
  percentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface verifyDiscountResponse {
  message: string;
  data: {
    code: string;
    id: number;
    percentage: number;
    period: number;
    program: string;
  };
}

export interface DiscountResponse {
  message: string;
  data: Discount[];
}
