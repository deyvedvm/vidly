import { useState } from "react";

import auth from "../services/authService";
import * as userService from "../services/userService";
import AuthContext from "./authContext";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(auth.getCurrentUser);

  const login = async (email, password) => {
    await auth.login(email, password);
    setUser(auth.getCurrentUser());
  };

  const register = async (data) => {
    auth.loginWithJwt(await userService.register(data));
    setUser(auth.getCurrentUser());
  };

  const logout = () => {
    auth.logout();
    setUser(null);
  };

  return (
    <AuthContext value={{ user, login, register, logout }}>
      {children}
    </AuthContext>
  );
};

export default AuthProvider;
