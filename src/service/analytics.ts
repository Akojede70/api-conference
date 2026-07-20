import axiosInstance from './axios-instance';


const buildQuery = (params: Record<string, string>): string =>
  new URLSearchParams(params).toString();

export const GetPerformancesTrendAnalyticsByStudentId = async (
  studentId: string,
  program: string
) => {
  const { data } = await axiosInstance.get(
    `/student/analytics/performance-trend?${buildQuery({ userId: studentId, program })}`
  );
  return data;
};

export const GetQuizAnalyticsByStudentId = async (
  studentId: string,
  program: string
) => {
  const { data } = await axiosInstance.get(
    `/student/quiz-performance?${buildQuery({  userId: studentId, program })}`
  );
  return data;
};

export const GetStudentStrengthAndWeaknessByStudentId = async (
  studentId: string,
  program: string
) => {
  const { data } = await axiosInstance.get(
    `/student/strengths-weakness?${buildQuery({  userId: studentId, program })}`
  );
  return data;
};

export const GetStudentWeeklyPerformanceByStudentId = async (
  studentId: string,
  program: string
) => {
  const { data } = await axiosInstance.get(
    `/student/weekly-study?${buildQuery({  userId: studentId, program })}`
  );
  return data;
};

export const GetStudentStudyHabitByStudentId = async (
  studentId: string,
  program: string
) => {
  const { data } = await axiosInstance.get(
    `/student/study-habit?${buildQuery({  userId: studentId, program })}`
  );
  return data;
};

export const GetStudentPatternChartByStudentId = async (
  studentId: string,
  program: string
) => {
  const { data } = await axiosInstance.get(
    `/student/study-pattern-chart?${buildQuery({  userId: studentId, program })}`
  );
  return data;
};
export const GetStudentOverviewByStudentId = async (
  studentId: string,
  program: string
) => {
  const { data } = await axiosInstance.get(
    `/student/analytics-stats?${buildQuery({  userId: studentId, program })}`
  );
  return data;
};


export const GetStudentAIInsightByStudentId = async (studentId: string, program: string) => {
  const response = await axiosInstance.get(
    `/student/ai-insights/${studentId}/${program}`
  );

  return response.data;
};