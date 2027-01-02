import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  changePassword,
  clearAuthError,
  deactivateAccount,
  deleteAccount,
  forgotPassword,
  hydrateSession,
  loginUser,
  logoutUser,
  registerUser,
  resendVerificationEmail,
  resetPasswordConfirm,
  updateProfile,
  verifyEmail,
} from "../store/authSlice";

export function useAuth() {
  const dispatch = useDispatch();
  const { user, status, isInitialized, error } = useSelector((state) => state.auth);

  return {
    user,
    status,
    isInitialized,
    isAuthenticated: Boolean(user),
    isEmailVerified: Boolean(user?.is_email_verified),
    error,
    clearError: useCallback(() => dispatch(clearAuthError()), [dispatch]),
    hydrate: useCallback(() => dispatch(hydrateSession()), [dispatch]),
    register: useCallback((payload) => dispatch(registerUser(payload)).unwrap(), [dispatch]),
    login: useCallback((payload) => dispatch(loginUser(payload)).unwrap(), [dispatch]),
    logout: useCallback(() => dispatch(logoutUser()).unwrap(), [dispatch]),
    updateProfile: useCallback((payload) => dispatch(updateProfile(payload)).unwrap(), [dispatch]),
    changePassword: useCallback((payload) => dispatch(changePassword(payload)).unwrap(), [dispatch]),
    verifyEmail: useCallback((payload) => dispatch(verifyEmail(payload)).unwrap(), [dispatch]),
    resendVerificationEmail: useCallback(
      () => dispatch(resendVerificationEmail()).unwrap(),
      [dispatch]
    ),
    deactivateAccount: useCallback(
      (payload = {}) => dispatch(deactivateAccount(payload)).unwrap(),
      [dispatch]
    ),
    deleteAccount: useCallback((payload) => dispatch(deleteAccount(payload)).unwrap(), [dispatch]),
    forgotPassword: useCallback((payload) => dispatch(forgotPassword(payload)).unwrap(), [dispatch]),
    resetPasswordConfirm: useCallback(
      (payload) => dispatch(resetPasswordConfirm(payload)).unwrap(),
      [dispatch]
    ),
  };
}