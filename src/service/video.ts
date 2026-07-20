import axiosInstance from "./axios-instance";

export const GetVideosBystudentId = async (
  studentId: string | number | null,
  program: string | null | undefined,
) => {
  const response = await axiosInstance.get(
    `/student/video/get-student-video/${studentId}/${program}`,
  );

  return response.data;
};

export const GetVideoSection = async (
  studentId: string | number,
  bookId: string,
) => {
  const response = await axiosInstance.get(
    `/student/video/section/${studentId}/${bookId}`,
  );

  return response.data;
};

export const GetSectionAllVideos = async (
  studentId: string | number | null,
  sectionId: string | undefined,
  videoId: string | undefined,
) => {
  const response = await axiosInstance.post(`/student/video/chapter`, {
    userId: studentId,
    sectionId,
    videoId,
  });

  return response.data;
};

export const GetComment = async (chapterId: string | undefined) => {
  const response = await axiosInstance.get(
    `/student/video/get-comments/${chapterId}`,
  );

  return response.data;
};

export const createComment = async (
  studentId: string,
  videoId: string | undefined,
  program: string,
  chapterId: string,
  message: string,
) => {
  const response = await axiosInstance.post(`/student/video/comment`, {
    userId: studentId,
    videoId,
    program,
    chapterId,
    message,
  });
  return response.data;
};

export const createEngagement = async (
  studentId: string,
  videoChapterId: string | undefined,
  action: string,
) => {
  const response = await axiosInstance.put(`/student/video/like-dislike`, {
    userId: studentId,
    videoChapterId,
    action,
  });
  return response.data;
};
