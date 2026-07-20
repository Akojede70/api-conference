import axiosInstance from "./axios-instance";

export const profileDetails = async (
  userId: number | null,
  program: string | null | undefined
) => {
  const response = await axiosInstance.get(
    `/student/profile/${userId}/${program}`
  );
  return response.data;
};

export const updateProfile = async (
  userId: string | number | null,
  formData: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    university?: string | null;
    program: string | null;
  }
) =>
  await axiosInstance.put(`/student/profile/${userId}`, {
    userId: userId,
    firstName: formData.firstName,
    lastName: formData.lastName,
    university: formData.university,
    program: formData.program,
  });
