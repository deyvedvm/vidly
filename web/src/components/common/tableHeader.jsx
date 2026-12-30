const TableHeader = ({ columns, sortColumn, onSort }) => {
  const raiseSort = (path) => {
    const isSameColumn = sortColumn.path === path;
    const order = isSameColumn && sortColumn.order === "asc" ? "desc" : "asc";

    onSort({ path, order });
  };

  const renderSortIcon = (column) => {
    if (column.path !== sortColumn.path) return null;

    const icon = sortColumn.order === "asc" ? "fa-sort-up" : "fa-sort-down";
    return <i className={`fa-solid ${icon}`} />;
  };

  return (
    <thead>
      <tr>
        {columns.map((column) => (
          <th key={column.path}>
            {/* Columns without a label (like, delete) are not sortable. */}
            {column.label && (
              <button
                type="button"
                className="btn-plain"
                onClick={() => raiseSort(column.path)}
              >
                {column.label} {renderSortIcon(column)}
              </button>
            )}
          </th>
        ))}
      </tr>
    </thead>
  );
};

export default TableHeader;
