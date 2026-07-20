export interface DataForm {
  message: string | null;
  reason: string | null;
  // email: string | null;
  userId: string | number | null;
  program: string | null | undefined;
}

export interface FormData {
  firstName: string | null;
  lastName: string | null;
  university: string | null;
  program: string | null;
  email: string | null;
  password: string | null;
}
