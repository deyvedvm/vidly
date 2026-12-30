import NotFound from "../notFound";

// What a page shows while its data is not available.
const LoadStatus = ({ error }) => {
  if (!error) return <p>Loading...</p>;

  if (error.response?.status === 404) return <NotFound />;

  return (
    <div className="alert alert-danger" role="alert">
      {error.response?.status < 500
        ? error.response.data
        : "Could not load the data. Is the API running?"}
    </div>
  );
};

export default LoadStatus;
