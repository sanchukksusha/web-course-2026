import { memo } from 'react'
import TodoItem from './TodoItem'

/** @param {{ tasks: Array<{ id: number, text: string, completed: boolean }>,
 * hasTasks: boolean, onToggle: (id: number) => void,
 * onDelete: (id: number) => void }} props */
function TodoList({ tasks, hasTasks, onToggle, onDelete }) {
  if (tasks.length === 0) {
    return (
      <p className="empty-message">
        {hasTasks ? 'По этому фильтру задач нет.' : 'Пока нет задач. Добавьте первую!'}
      </p>
    )
  }

  return (
    <ul className="task-list" aria-label="Список задач">
      {tasks.map((task) => (
        <TodoItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default memo(TodoList)
