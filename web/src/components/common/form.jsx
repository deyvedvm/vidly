const Form = ({ form, submitLabel, children }) => {
  return (
    <form onSubmit={form.handleSubmit} noValidate>
      {children}

      {form.formError && (
        <div className="alert alert-danger" role="alert">
          {form.formError}
        </div>
      )}

      <button disabled={!form.canSubmit} className="btn btn-primary">
        {submitLabel}
      </button>
    </form>
  );
};

export default Form;
