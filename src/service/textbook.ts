import axiosInstance from "./axios-instance";

export const GetTextBookBystudentId = async (studentId: string | number | null, program: string | null | undefined) => {
  const response = await axiosInstance.get(
    `/student/textbooks/${studentId}/book/${program}`
  );

  return response.data;
};
export const GetPastQuestionBystudentId = async (studentId: string | number, program:  string | null | undefined) => {
  const response = await axiosInstance.get(
    `/student/textbooks/${studentId}/pastquestion/${program}`
  );

  return response.data;
};

export const GetTextBookSectionByTextBookId = async (
  studentId: string | number,
  bookId: string
) => {
  const response = await axiosInstance.get(
    `/student/textbook/section/${studentId}/${bookId}`
  );

  return response.data;
};
export const GetTextBookSectionByTextBookSectionId = async (
  studentId: string | number | null,
  bookId: string,
  sectionId: string
) => {
  const response = await axiosInstance.get(
    `/student/book/${bookId}/${sectionId}/${studentId}`
  );

  return response.data;
};
export const GetSingleTextBookSectionByTextBookSectionChapterId = async (
  studentId: string | number | null,
  chapterId: string
) => {
  const response = await axiosInstance.get(
    `/student/book-chapter/${studentId}/${chapterId}`
  );

  return response.data;
};

export const GetAnalyticsBySectionId = async (
  userId: string | number | null,
  bookId: string | undefined,
  program: string | null | undefined
) => {
  const response = await axiosInstance.get(
    `/student/subject-analytics?userId=${userId}&bookId=${bookId}&program=${program}`
  );

  return response.data;
};

export const GetTextBookBlockBystudentId = async (
  studentId: string,
  program: string
) => {
  const response = await axiosInstance.get(
    `/student/textbooks/blocks/${studentId}/book/${program}`
  );
  return response.data;
};

//Get Textbook HArdcopy List
export const GetHardCopyList = async (
  userId: string | number | null,
  category: string | null | undefined,
  type: string | undefined
) => {
  const response = await axiosInstance.get(
    `/student/hard-copy?userId=${userId}&category=${category}&type=${type}`
  );
  return response.data;
};
