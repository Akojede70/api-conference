import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface UserProfile {
  program: string;
  level: number;
  subjectsEnrolled: number;
}

interface AvailableProgram {
  id: number;
  name: string;
  initial: string;
}

interface AuthState {
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  accessToken: string | null;
  program?: string | null;
  userId: number | null;
  refPoint: number | null;
  streak: number | null;
  level: number | null;
  refCode: string | null;
  subjectsEnrolled: number | null;
  allProfiles: UserProfile[] | null;
  hasMoreProfile: boolean | null;
  availablePrograms: AvailableProgram[] | null;
}

const initialState: AuthState = {
  email: null,
  firstName: null,
  lastName: null,
  accessToken: null,
  program: null,
  userId: null,
  refPoint: null,
  streak: null,
  level: null,
  refCode: null,
  subjectsEnrolled: null,
  allProfiles: null,
  hasMoreProfile: null,
  availablePrograms: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Can be used after registration or login
    setCredentials: (
      state,
      action: PayloadAction<{
        email: string;
        firstName?: string;
        lastName?: string;
        accessToken?: string;
        program?: string;
        userId?: number;
        refPoint?: number;
        streak?: number;
        level?: number;
        refCode?: string;
        subjectsEnrolled?: number;
        allProfiles?: UserProfile[];
        hasMoreProfile?: boolean;
        availablePrograms?: AvailableProgram[];
      }>,
    ) => {
      state.email = action.payload.email;
      state.firstName = action.payload.firstName || null;
      state.lastName = action.payload.lastName || null;
      state.accessToken = action.payload.accessToken || null;
      state.program = action.payload.program || null;
      state.userId = action.payload.userId || null;
      state.refPoint = action.payload.refPoint ?? null;
      state.streak = action.payload.streak ?? null;
      state.level = action.payload.level ?? null;
      state.refCode = action.payload.refCode || null;
      state.subjectsEnrolled = action.payload.subjectsEnrolled ?? null;
      state.allProfiles = action.payload.allProfiles || null;
      state.hasMoreProfile = action.payload.hasMoreProfile ?? null;
      state.availablePrograms = action.payload.availablePrograms || null;
    },

    setProgram: (state, action: PayloadAction<{ program: string }>) => {
      state.program = action.payload.program;
    },

    addProfile: (
      state,
      action: PayloadAction<{
        program: string;
        level: number;
        subjectsEnrolled: number;
      }>,
    ) => {
      const newProfile = {
        program: action.payload.program,
        level: action.payload.level,
        subjectsEnrolled: action.payload.subjectsEnrolled,
      };
      if (state.allProfiles) {
        state.allProfiles = [...state.allProfiles, newProfile];
      } else {
        state.allProfiles = [newProfile];
      }
    },

    // Clears all credentials (logout)
    clearCredentials: (state) => {
      state.email = null;
      state.firstName = null;
      state.lastName = null;
      state.accessToken = null;
      state.program = null;
      state.userId = null;
      state.refPoint = null;
      state.streak = null;
      state.level = null;
      state.refCode = null;
      state.subjectsEnrolled = null;
      state.allProfiles = null;
      state.hasMoreProfile = null;
      state.availablePrograms = null;
    },
  },
});

export const { setCredentials, clearCredentials, setProgram, addProfile } =
  authSlice.actions;
export default authSlice.reducer;
