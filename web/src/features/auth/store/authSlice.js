import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { normalizeApiError } from "../../../lib/errorNormalizer";
import {
  changePasswordRequest,
  deactivateAccountRequest,
  deleteAccountRequest,
  fetchMeRequest,
  forgotPasswordRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
  resendVerificationEmailRequest,
  resetPasswordConfirmRequest,
  updateProfileRequest,
  verifyEmailRequest,
} from "../api/authApi";

function rejectWithNormalized(thunkAPI, error) {
  return thunkAPI.rejectWithValue(normalizeApiError(error));
}

export const hydrateSession = createAsyncThunk("auth/hydrateSession", async (_, thunkAPI) => {
  try {
    return await fetchMeRequest();
  } catch (error) {
    return rejectWithNormalized(thunkAPI, error);
  }
});

export const registerUser = createAsyncThunk("auth/register", async (payload, thunkAPI) => {
  try {
    const data = await registerRequest(payload);
    return data.user;
  } catch (error) {
    return rejectWithNormalized(thunkAPI, error);
  }
});

export const loginUser = createAsyncThunk("auth/login", async (payload, thunkAPI) => {
  try {
    const data = await loginRequest(payload);
    return data.user;
  } catch (error) {
    return rejectWithNormalized(thunkAPI, error);
  }
});

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  try {
    await logoutRequest();
  } finally {
    // Always clear client auth state even if the cookie already expired
  }
});

export const updateProfile = createAsyncThunk("auth/updateProfile", async (payload, thunkAPI) => {
  try {
    return await updateProfileRequest(payload);
  } catch (error) {
    return rejectWithNormalized(thunkAPI, error);
  }
});

export const changePassword = createAsyncThunk("auth/changePassword", async (payload, thunkAPI) => {
  try {
    await changePasswordRequest(payload);
    return true;
  } catch (error) {
    return rejectWithNormalized(thunkAPI, error);
  }
});

// Email verification thunks
export const verifyEmail = createAsyncThunk("auth/verifyEmail", async (payload, thunkAPI) => {
  try {
    return await verifyEmailRequest(payload);
  } catch (error) {
    return rejectWithNormalized(thunkAPI, error);
  }
});

export const resendVerificationEmail = createAsyncThunk(
  "auth/resendVerificationEmail",
  async (_, thunkAPI) => {
    try {
      await resendVerificationEmailRequest();
      return true;
    } catch (error) {
      return rejectWithNormalized(thunkAPI, error);
    }
  }
);

export const deactivateAccount = createAsyncThunk(
  "auth/deactivateAccount",
  async (payload = {}, thunkAPI) => {
    try {
      await deactivateAccountRequest(payload);
      return true;
    } catch (error) {
      return rejectWithNormalized(thunkAPI, error);
    }
  }
);

export const deleteAccount = createAsyncThunk("auth/deleteAccount", async (payload, thunkAPI) => {
  try {
    await deleteAccountRequest(payload);
    return true;
  } catch (error) {
    return rejectWithNormalized(thunkAPI, error);
  }
});

export const forgotPassword = createAsyncThunk("auth/forgotPassword", async (payload, thunkAPI) => {
  try {
    await forgotPasswordRequest(payload);
    return true;
  } catch (error) {
    return rejectWithNormalized(thunkAPI, error);
  }
});

export const resetPasswordConfirm = createAsyncThunk(
  "auth/resetPasswordConfirm",
  async (payload, thunkAPI) => {
    try {
      await resetPasswordConfirmRequest(payload);
      return true;
    } catch (error) {
      return rejectWithNormalized(thunkAPI, error);
    }
  }
);

const initialState = {
  user: null,
  status: "idle", // 'idle' | 'loading' | 'authenticated' | 'guest'
  isInitialized: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    forceLogout(state) {
      state.user = null;
      state.status = "guest";
      state.isInitialized = true;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateSession.pending, (state) => {
        state.status = "loading";
      })
      .addCase(hydrateSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(hydrateSession.rejected, (state) => {
        state.user = null;
        state.status = "guest";
        state.isInitialized = true;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        state.error = null;
      })
      .addCase(verifyEmail.pending, (state) => {
        state.error = null;
      })
      .addCase(verifyEmail.fulfilled, (state, action) => {
        if (action.payload && typeof action.payload === "object") {
          state.user = action.payload;
        } else if (state.user) {
          state.user = { ...state.user, is_email_verified: true };
        }
        state.error = null;
      })
      .addCase(verifyEmail.rejected, (state, action) => {
        state.error = action.payload ?? null;
      })
      .addCase(resendVerificationEmail.pending, (state) => {
        state.error = null;
      })
      .addCase(resendVerificationEmail.fulfilled, (state) => {
        state.error = null;
      })
      .addCase(resendVerificationEmail.rejected, (state, action) => {
        state.error = action.payload ?? null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = "guest";
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(deactivateAccount.fulfilled, (state) => {
        state.user = null;
        state.status = "guest";
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(deleteAccount.fulfilled, (state) => {
        state.user = null;
        state.status = "guest";
        state.isInitialized = true;
        state.error = null;
      });
  },
});

export const { clearAuthError, forceLogout } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state) => state.auth?.user ?? null;
export const selectIsAdmin = (state) =>
  Boolean(state.auth?.user?.is_staff || state.auth?.user?.is_superuser);
export const selectIsEmailVerified = (state) => Boolean(state.auth?.user?.is_email_verified);