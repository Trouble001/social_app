import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearAdminError,
  clearSelectedUser,
  deleteAdminUser,
  fetchAdminOverview,
  fetchAdminUserDetail,
  fetchAdminUsers,
  updateAdminUser,
} from "../store/adminSlice";

export function useAdmin() {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.admin);

  return {
    ...state,
    clearError: useCallback(() => dispatch(clearAdminError()), [dispatch]),
    clearSelectedUser: useCallback(() => dispatch(clearSelectedUser()), [dispatch]),
    loadOverview: useCallback(() => dispatch(fetchAdminOverview()).unwrap(), [dispatch]),
    loadUsers: useCallback((params) => dispatch(fetchAdminUsers(params)).unwrap(), [dispatch]),
    loadUserDetail: useCallback((userId) => dispatch(fetchAdminUserDetail(userId)).unwrap(), [dispatch]),
    editUser: useCallback(
      (userId, payload) => dispatch(updateAdminUser({ userId, payload })).unwrap(),
      [dispatch]
    ),
    removeUser: useCallback((userId) => dispatch(deleteAdminUser(userId)).unwrap(), [dispatch]),
  };
}