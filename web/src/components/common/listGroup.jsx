const ListGroup = ({
  items,
  selectedItem,
  onItemSelect,
  textProperty = "name",
  valueProperty = "_id",
}) => {
  return (
    <div className="list-group">
      {items.map((item) => {
        const isActive = item[valueProperty] === selectedItem?.[valueProperty];

        return (
          <button
            type="button"
            onClick={() => onItemSelect(item)}
            key={item[valueProperty]}
            className={`list-group-item list-group-item-action ${isActive ? "active" : ""}`}
            aria-current={isActive}
          >
            {item[textProperty]}
          </button>
        );
      })}
    </div>
  );
};

export default ListGroup;
