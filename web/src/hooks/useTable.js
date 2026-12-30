import get from "lodash/get";
import orderBy from "lodash/orderBy";
import { useState } from "react";

import { paginate } from "../utils/paginate";

// Search, sorting and pagination shared by the movies, customers and rentals.
export default function useTable(items, { searchPath, sortColumn, pageSize }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentSort, setCurrentSort] = useState(sortColumn);
  const [selectedPage, setSelectedPage] = useState(1);

  const query = searchQuery.trim().toLowerCase();
  const filtered = items.filter((item) =>
    get(item, searchPath).toLowerCase().includes(query),
  );
  const sorted = orderBy(filtered, [currentSort.path], [currentSort.order]);

  // Deleting the last row of the last page leaves the selected page empty.
  const pagesCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(selectedPage, pagesCount);

  return {
    rows: paginate(sorted, currentPage, pageSize),
    totalCount: filtered.length,
    pagesCount,
    currentPage,
    sortColumn: currentSort,
    searchQuery,
    handlePageChange: setSelectedPage,
    handleSort: setCurrentSort,
    handleSearch: (query) => {
      setSearchQuery(query);
      setSelectedPage(1);
    },
  };
}
