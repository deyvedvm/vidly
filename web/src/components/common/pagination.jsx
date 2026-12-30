import range from "lodash/range";

const Pagination = ({ pagesCount, currentPage, onPageChange }) => {
  if (pagesCount === 1) return null;

  return (
    <nav aria-label="Pages">
      <ul className="pagination">
        {range(1, pagesCount + 1).map((page) => (
          <li
            key={page}
            className={page === currentPage ? "page-item active" : "page-item"}
          >
            <button
              type="button"
              className="page-link"
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Pagination;
