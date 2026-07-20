import axiosInstance from "./axios-instance";
import type {
  DiscountResponse,
  verifyDiscountResponse,
} from "../types/discount";

export const getMyDiscounts = async (payload: {
  userId: number | null;
  program: string;
}): Promise<DiscountResponse> => {
  const response = await axiosInstance.post<DiscountResponse>(
    "/student/discount/my-discounts",
    payload,
  );
  return response.data;
};

export const verifyMyDiscount = async (payload: {
  userId: number | null;
  program: string | null | undefined;
  code: string;
  accountProgram: string | null | undefined;
  type: string | null | undefined;
}): Promise<verifyDiscountResponse> => {
  const response = await axiosInstance.post<verifyDiscountResponse>(
    "/student/discount/verify",
    payload,
  );
  return response.data;
};
