const Like = ({ liked = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn-plain"
      aria-label="Like"
      aria-pressed={liked}
    >
      <i className={`${liked ? "fa-solid" : "fa-regular"} fa-heart`} />
    </button>
  );
};

export default Like;
