import axiosInstance from "./axios-instance";

export const history = async (userId: number, program: string) => {
  const response = await axiosInstance.get(
    `/student/transaction-history?userId=${userId}&program=${program}`,
  );
  return response.data;
};
