import axiosInstance from "./axios-instance";

export const getReferralDetails = async (
  userId: string | number | null,
  program: string | null | undefined
) => {
  const response = await axiosInstance.get(
    `/student/refPoint/${userId}/${program}`
  );
  return response.data;
};

export const socialMediaPoints = async (
  userId: string | number | null,
  media: string | null | undefined
) => {
  const response = await axiosInstance.get(
    `/student/social-media-point/${userId}/${media}`
  );
  return response.data;
};
