import Joi from "joi";
import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";

import useFetch from "../hooks/useFetch";
import useForm from "../hooks/useForm";
import { getCustomer, saveCustomer } from "../services/customerService";
import Checkbox from "./common/checkbox";
import Form from "./common/form";
import Input from "./common/input";
import LoadStatus from "./common/loadStatus";

const schema = Joi.object({
  _id: Joi.string(),
  name: Joi.string().required().min(5).max(50).label("Name"),
  phone: Joi.string().required().min(5).max(50).label("Phone"),
  isGold: Joi.boolean().label("Gold"),
});

const newCustomer = { name: "", phone: "", isGold: false };

const mapToViewModel = ({ _id, name, phone, isGold }) => ({
  _id,
  name,
  phone,
  isGold,
});

const CustomerFields = ({ customer }) => {
  const navigate = useNavigate();
  const form = useForm({
    initialData: customer,
    schema,
    onSubmit: async (data) => {
      await saveCustomer(data);
      navigate("/customers");
    },
  });

  return (
    <Form form={form} submitLabel="Save">
      <Input {...form.field("name")} label="Name" />
      <Input {...form.field("phone")} label="Phone" type="tel" />
      <Checkbox {...form.field("isGold")} label="Gold" />
    </Form>
  );
};

const CustomerForm = () => {
  const { id } = useParams();

  const loadCustomer = useCallback(
    async () =>
      id === "new" ? newCustomer : mapToViewModel(await getCustomer(id)),
    [id],
  );

  const { data: customer, error } = useFetch(loadCustomer);

  if (!customer) return <LoadStatus error={error} />;

  return (
    <>
      <h1>Customer Form</h1>
      <CustomerFields customer={customer} />
    </>
  );
};

export default CustomerForm;
