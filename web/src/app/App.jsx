import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useDispatch } from "react-redux";
import { registerSessionExpiredHandler } from "../lib/apiClient";
import { forceLogout, hydrateSession } from "../features/auth/store/authSlice";
import { AppRouter } from "./router";

export function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      dispatch(forceLogout());
    });
    dispatch(hydrateSession());
    return () => registerSessionExpiredHandler(null);
  }, [dispatch]);

  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;