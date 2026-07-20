import type { joinClass } from "../types/liveClass";
import axiosInstance from "./axios-instance";

export const GetStudentUpcomingClassByStudentId = async (
  studentId: string | number,
  program: string,
) => {
  const response = await axiosInstance.get(
    `/student/live-classes/${studentId}/${program}`,
  );

  return response.data;
};

export const GetStudentPreviousClassByStudentId = async (
  studentId: string,
  program: string,
) => {
  const response = await axiosInstance.get(
    `/student/previous-classes/${studentId}/${program}`,
  );

  return response.data;
};

export const joinLiveClass = async (payload: joinClass) => {
  const response = await axiosInstance.post(
    "/student/attended-classes",
    payload,
  );
  return response.data;
};
