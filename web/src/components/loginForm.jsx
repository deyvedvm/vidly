import Joi from "joi";
import { Navigate, useLocation } from "react-router";

import useAuth from "../hooks/useAuth";
import useForm from "../hooks/useForm";
import Form from "./common/form";
import Input from "./common/input";

const schema = Joi.object({
  username: Joi.string().required().label("Username"),
  password: Joi.string().required().label("Password"),
});

const LoginForm = () => {
  const { user, login } = useAuth();
  const { state } = useLocation();
  const form = useForm({
    initialData: { username: "", password: "" },
    schema,
    onSubmit: ({ username, password }) => login(username, password),
  });

  // Also runs after a successful login: back to the page that required it.
  if (user) return <Navigate to={state?.from ?? "/"} replace />;

  return (
    <>
      <h1>Login</h1>
      <Form form={form} submitLabel="Login">
        <Input
          {...form.field("username")}
          label="Username"
          type="email"
          autoComplete="username"
        />
        <Input
          {...form.field("password")}
          label="Password"
          type="password"
          autoComplete="current-password"
        />
      </Form>
    </>
  );
};

export default LoginForm;
