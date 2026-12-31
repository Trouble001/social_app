import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "../../features/auth/store/authSlice";
import adminReducer from "../../features/admin/store/adminSlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  admin: adminReducer,
});