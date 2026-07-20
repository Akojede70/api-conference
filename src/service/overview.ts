import axiosInstance from "./axios-instance";

export const overviewDetails = async (
  userId: number | string,
  program: string,
) => {
  const response = await axiosInstance.get(
    `/student/overview/${userId}/${program}`,
  );
  return response.data;
};

export const percentageProgress = async (
  userId: number | string,
  program: string,
) => {
  const response = await axiosInstance.get(
    `/student/continue-learning/${userId}/${program}`,
  );
  return response.data;
};

export const leaderboard = async (program: string) => {
  const response = await axiosInstance.get(
    `/student/leaderboard?program=${program}&limit=10&offset=0`,
  );
  return response.data;
};

export const referrals = async (userId: number | string, program: string) => {
  const response = await axiosInstance.get(
    `/student/refPoint/${userId}/${program}`,
  );
  return response.data;
};

export const overAllPerformance = async (
  userId: number | string,
  duration: string,
  program: string,
) => {
  const response = await axiosInstance.get(
    `/student/overview-performance/${userId}/${program}/${duration}`,
  );
  return response.data;
};
