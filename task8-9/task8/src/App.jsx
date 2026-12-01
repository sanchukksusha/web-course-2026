import { useState } from 'react'
import TodoForm from './components/TodoForm'
import Filters from './components/Filters'
import Stats from './components/Stats'
import TodoList from './components/TodoList'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')

  function addTask(text, completed) {
    const newTask = {
      id: crypto.randomUUID(),
      text,
      completed,
    }

    setTasks((currentTasks) => [newTask, ...currentTasks])
  }

  function toggleTask(id) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    )
  }

  function deleteTask(id) {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== id),
    )
  }

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  const completedCount = tasks.filter((task) => task.completed).length
  const stats = {
    total: tasks.length,
    completed: completedCount,
    active: tasks.length - completedCount,
  }

  return (
    <main className="app">
      <header className="app-header">
        <p className="eyebrow">Планы на день</p>
        <h1>Список задач</h1>
        <p>Запишите дела, чтобы освободить голову для важного.</p>
      </header>

      <TodoForm onAdd={addTask} />

      <section className="tasks" aria-labelledby="tasks-title">
        <div className="tasks-header">
          <h2 id="tasks-title">Мои задачи</h2>
          <Stats {...stats} />
        </div>

        <Filters filter={filter} onFilterChange={setFilter} />

        <TodoList
          tasks={visibleTasks}
          hasTasks={tasks.length > 0}
          onToggle={toggleTask}
          onDelete={deleteTask}
        />
      </section>
    </main>
  )
}

export default App
