import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import isLogin from "./isLogin";

export default function PrivateRoute({ children }) {
  const { pathname, search, hash } = useLocation();
  return isLogin() ? children : <Navigate to="/login" replace state={{ returnTo: pathname + search + hash }} />;
}
