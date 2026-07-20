import type { submitQuizInterface } from "../types/quiz";
import axiosInstance from "./axios-instance";

export const fetchAvailableQuiz = async (
  userId: number | string,
  program: string,
) => {
  const response = await axiosInstance.get(
    `/student/quiz/${userId}/${program}`,
  );
  return response.data;
}; // 1

export const fetchHistory = async (
  userId: number | string,
  program: string,
) => {
  const response = await axiosInstance.get(
    `/student/quiz/history/${userId}/${program}`,
  );
  return response.data;
};

export const leaderboard = async (program: string) => {
  const response = await axiosInstance.get(
    `/student/leaderboard?program=${program}&limit=10&offset=0`,
  );
  return response.data;
};

export const getQuizQuestion = async (userId: number | string) => {
  const response = await axiosInstance.get(`/student/quiz/exam/${userId}`);
  return response.data;
};

export const submitQuizQuestion = async (payload: submitQuizInterface) => {
  const response = await axiosInstance.post("/student/quiz/score", payload);
  return response.data;
};

export const showResult = async (userId: number | string) => {
  const response = await axiosInstance.get(`/student/quiz/result/${userId}`);
  return response.data;
};

export const quizPerformance = async (
  userId: number | string,
  program: string,
) => {
  const response = await axiosInstance.get(
    `/student/quiz/monthly-performance/${userId}/${program}`,
  );
  return response.data;
};
