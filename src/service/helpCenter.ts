import type { FormData } from "../types/others";
import axiosInstance from "./axios-instance";

export const createSupport = async (formdata: FormData) => {
  const response = await axiosInstance.post(`/student/support`, formdata);

  return response.data;
};
