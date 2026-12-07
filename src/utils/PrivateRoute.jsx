import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import isLogin from "./isLogin";

export default function PrivateRoute({ children }) {
  const { pathname, search, hash } = useLocation();
  const signedIn = useSelector((state) => state.user.isLoggedIn);
  return signedIn && isLogin() ? children : <Navigate to="/login" replace state={{ returnTo: pathname + search + hash }} />;
}
