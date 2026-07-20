import axiosInstance from "./axios-instance";
import type {
  pointPaymentInterface,
  initializeMonnifyTransactionInterface,
  monnifyCheckoutResponse,
} from "../types/payment";

export const pointPayment = async (payload: pointPaymentInterface) => {
  const response = await axiosInstance.post(`/student/point-payment`, payload);

  return response.data;
};

export const initializeMonnifyTransaction = async (
  payload: initializeMonnifyTransactionInterface,
): Promise<monnifyCheckoutResponse> => {
  const response = await axiosInstance.post(
    `/student/monnify/initialize-transaction`,
    payload,
  );

  return response.data;
};

export const verifyMonnifyTransaction = async (paymentReference: string) => {
  const response = await axiosInstance.get(
    `/student/monnify/verify-transaction`,
    { params: { paymentReference } },
  );

  return response.data;
};
