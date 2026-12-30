import Pagination from "./pagination";
import SearchBox from "./searchBox";
import Table from "./table";

// Renders what the useTable hook returns.
const DataTable = ({ table, columns, onSearch = table.handleSearch }) => {
  return (
    <>
      <SearchBox value={table.searchQuery} onChange={onSearch} />
      <Table
        columns={columns}
        data={table.rows}
        sortColumn={table.sortColumn}
        onSort={table.handleSort}
      />
      <Pagination
        pagesCount={table.pagesCount}
        currentPage={table.currentPage}
        onPageChange={table.handlePageChange}
      />
    </>
  );
};

export default DataTable;
