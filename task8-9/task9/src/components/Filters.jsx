import { memo } from 'react'

const filterOptions = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Завершённые' },
]

/**
 * @param {{ filter: string, sort: string,
 * onFilterChange: (filter: string) => void,
 * onSortChange: (sort: string) => void }} props
 */
function Filters({ filter, sort, onFilterChange, onSortChange }) {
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

      <label className="sort-control">
        Сортировка
        <select value={sort} onChange={(event) => onSortChange(event.target.value)}>
          <option value="newest">Сначала новые</option>
          <option value="oldest">Сначала старые</option>
          <option value="alphabetical">По алфавиту</option>
        </select>
      </label>
    </div>
  )
}

export default memo(Filters)
