import { memo } from 'react'

/** @param {{ task: { id: number, text: string, completed: boolean },
 * onToggle: (id: number) => void, onDelete: (id: number) => void }} props */
function TodoItem({ task, onToggle, onDelete }) {
  return (
    <li className={task.completed ? 'task-item completed' : 'task-item'}>
      <input
        className="task-check"
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        aria-label={`Выполнено: ${task.text}`}
      />
      <span className="task-text">{task.text}</span>
      <button
        className="delete-button"
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Удалить: ${task.text}`}
      >
        Удалить
      </button>
    </li>
  )
}

export default memo(TodoItem)
