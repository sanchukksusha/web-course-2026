const filterOptions = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Завершённые' },
]

/** @param {{ filter: string, onFilterChange: (filter: string) => void }} props */
function Filters({ filter, onFilterChange }) {
  return (
    <div className="controls">
      <div className="filters" aria-label="Фильтр задач">
        {filterOptions.map((option) => (
          <button
            className={filter === option.value ? 'filter-button active' : 'filter-button'}
            type="button"
            key={option.value}
            aria-pressed={filter === option.value}
            onClick={() => onFilterChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default Filters
