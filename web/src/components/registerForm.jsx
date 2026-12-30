import Joi from "joi";
import { Navigate } from "react-router";

import useAuth from "../hooks/useAuth";
import useForm from "../hooks/useForm";
import Form from "./common/form";
import Input from "./common/input";

const schema = Joi.object({
  name: Joi.string().required().min(2).max(50).label("Name"),
  // Joi has no list of top-level domains in the browser; the API checks it.
  username: Joi.string()
    .required()
    .email({ tlds: { allow: false } })
    .label("Username"),
  password: Joi.string().required().min(5).label("Password"),
});

const RegisterForm = () => {
  const { user, register } = useAuth();
  const form = useForm({
    initialData: { name: "", username: "", password: "" },
    schema,
    onSubmit: register,
  });

  if (user) return <Navigate to="/" replace />;

  return (
    <>
      <h1>Register</h1>
      <Form form={form} submitLabel="Register">
        <Input {...form.field("name")} label="Name" autoComplete="name" />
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
          autoComplete="new-password"
        />
      </Form>
    </>
  );
};

export default RegisterForm;
