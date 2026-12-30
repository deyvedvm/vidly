import { useState } from "react";

// Replaces the old Form base class. `schema` is a Joi.object().
export default function useForm({ initialData, schema, onSubmit }) {
  const [data, setData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { error, value } = schema.validate(data, { abortEarly: false });

  const handleChange = ({ currentTarget: input }) => {
    const { name, type, checked } = input;
    const newValue = type === "checkbox" ? checked : input.value;
    const { error } = schema.extract(name).validate(newValue);

    setData({ ...data, [name]: newValue });
    setErrors({ ...errors, [name]: error?.details[0].message, form: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (error || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit(value);
    } catch (ex) {
      if (!ex.isAxiosError) throw ex;
      // httpService already shows a toast for network and server errors.
      if (ex.response?.status < 500) setErrors({ form: ex.response.data });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formError: errors.form,
    canSubmit: !error && !isSubmitting,
    handleSubmit,
    field: (name) => ({
      name,
      value: data[name],
      error: errors[name],
      onChange: handleChange,
    }),
  };
}
