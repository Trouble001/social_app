import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { normalizeApiError } from "../../../lib/errorNormalizer";
import {
  deleteAdminUserRequest,
  fetchAdminAuditLogsRequest,
  fetchAdminOverviewRequest,
  fetchAdminUserDetailRequest,
  fetchAdminUsersRequest,
  updateAdminUserRequest,
} from "../api/adminApi";

function rejectNormalized(thunkAPI, error) {
  return thunkAPI.rejectWithValue(normalizeApiError(error));
}

export const fetchAdminOverview = createAsyncThunk("admin/fetchOverview", async (_, thunkAPI) => {
  try {
    return await fetchAdminOverviewRequest();
  } catch (error) {
    return rejectNormalized(thunkAPI, error);
  }
});

export const fetchAdminUsers = createAsyncThunk("admin/fetchUsers", async (params, thunkAPI) => {
  try {
    return await fetchAdminUsersRequest(params);
  } catch (error) {
    return rejectNormalized(thunkAPI, error);
  }
});

export const fetchAdminUserDetail = createAsyncThunk("admin/fetchUserDetail", async (userId, thunkAPI) => {
  try {
    return await fetchAdminUserDetailRequest(userId);
  } catch (error) {
    return rejectNormalized(thunkAPI, error);
  }
});

export const updateAdminUser = createAsyncThunk(
  "admin/updateUser",
  async ({ userId, payload }, thunkAPI) => {
    try {
      return await updateAdminUserRequest(userId, payload);
    } catch (error) {
      return rejectNormalized(thunkAPI, error);
    }
  }
);

export const deleteAdminUser = createAsyncThunk(
  "admin/deleteUser",
  async ({ userId, reason = "" }, thunkAPI) => {
    try {
      await deleteAdminUserRequest(userId, reason);
      return userId;
    } catch (error) {
      return rejectNormalized(thunkAPI, error);
    }
  }
);

export const fetchAdminAuditLogs = createAsyncThunk(
  "admin/fetchAuditLogs",
  async (params, thunkAPI) => {
    try {
      return await fetchAdminAuditLogsRequest(params);
    } catch (error) {
      return rejectNormalized(thunkAPI, error);
    }
  }
);

const initialState = {
  overview: null,
  users: [],
  pagination: { count: 0, page: 1, totalPages: 1, next: null, previous: null },
  auditLogs: [],
  auditPagination: { count: 0, page: 1, totalPages: 1, next: null, previous: null },
  selectedUser: null,
  loadingOverview: false,
  loadingUsers: false,
  loadingAuditLogs: false,
  mutating: false,
  error: null,
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminError(state) {
      state.error = null;
    },
    clearSelectedUser(state) {
      state.selectedUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminOverview.pending, (state) => {
        state.loadingOverview = true;
        state.error = null;
      })
      .addCase(fetchAdminOverview.fulfilled, (state, action) => {
        state.loadingOverview = false;
        state.overview = action.payload;
      })
      .addCase(fetchAdminOverview.rejected, (state, action) => {
        state.loadingOverview = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminUsers.pending, (state) => {
        state.loadingUsers = true;
        state.error = null;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loadingUsers = false;
        state.users = action.payload.results || [];
        state.pagination = {
          count: action.payload.count ?? 0,
          page: action.payload.page ?? 1,
          totalPages: action.payload.total_pages ?? 1,
          next: action.payload.next ?? null,
          previous: action.payload.previous ?? null,
        };
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.loadingUsers = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminUserDetail.fulfilled, (state, action) => {
        state.selectedUser = action.payload;
      })
      .addCase(updateAdminUser.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(updateAdminUser.fulfilled, (state, action) => {
        state.mutating = false;
        const updated = action.payload;
        state.users = state.users.map((u) => (u.id === updated.id ? updated : u));
        if (state.selectedUser?.id === updated.id) {
          state.selectedUser = updated;
        }
      })
      .addCase(updateAdminUser.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload;
      })
      .addCase(deleteAdminUser.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(deleteAdminUser.fulfilled, (state, action) => {
        state.mutating = false;
        const deletedId = action.payload;
        state.users = state.users.filter((u) => u.id !== deletedId);
        state.pagination.count = Math.max(0, state.pagination.count - 1);
        if (state.selectedUser?.id === deletedId) {
          state.selectedUser = null;
        }
      })
      .addCase(deleteAdminUser.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminAuditLogs.pending, (state) => {
        state.loadingAuditLogs = true;
        state.error = null;
      })
      .addCase(fetchAdminAuditLogs.fulfilled, (state, action) => {
        state.loadingAuditLogs = false;
        state.auditLogs = action.payload.results || [];
        state.auditPagination = {
          count: action.payload.count ?? 0,
          page: action.payload.page ?? 1,
          totalPages: action.payload.total_pages ?? 1,
          next: action.payload.next ?? null,
          previous: action.payload.previous ?? null,
        };
      })
      .addCase(fetchAdminAuditLogs.rejected, (state, action) => {
        state.loadingAuditLogs = false;
        state.error = action.payload;
      });
  },
});

export const { clearAdminError, clearSelectedUser } = adminSlice.actions;
export default adminSlice.reducer;