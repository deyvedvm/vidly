const SearchBox = ({ value, onChange }) => {
  return (
    <input
      type="search"
      name="query"
      className="form-control my-3"
      placeholder="Search..."
      aria-label="Search"
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
    />
  );
};

export default SearchBox;
