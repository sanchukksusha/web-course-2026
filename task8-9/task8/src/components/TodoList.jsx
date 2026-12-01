import TodoItem from './TodoItem'

/** @param {{ tasks: Array<{ id: string, text: string, completed: boolean }>,
 * hasTasks: boolean, onToggle: (id: string) => void,
 * onDelete: (id: string) => void }} props */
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

export default TodoList
