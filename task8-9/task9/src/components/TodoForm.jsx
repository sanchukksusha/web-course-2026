import { memo, useState } from 'react'

/** @param {{ onAdd: (text: string, completed: boolean) => void }} props */
function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  const [completed, setCompleted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedText = text.trim()
    if (!trimmedText) return

    onAdd(trimmedText, completed)
    setText('')
    setCompleted(false)
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <label htmlFor="task-input">Новая задача</label>
      <div className="add-controls">
        <input
          id="task-input"
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Что нужно сделать?"
          autoComplete="off"
        />
        <select
          value={completed ? 'completed' : 'active'}
          onChange={(event) => setCompleted(event.target.value === 'completed')}
          aria-label="Начальное состояние задачи"
        >
          <option value="active">Невыполненная</option>
          <option value="completed">Выполненная</option>
        </select>
        <button type="submit">Добавить</button>
      </div>
    </form>
  )
}

export default memo(TodoForm)
