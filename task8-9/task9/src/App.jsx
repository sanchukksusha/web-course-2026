import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import TodoForm from './components/TodoForm'
import Filters from './components/Filters'
import Stats from './components/Stats'
import TodoList from './components/TodoList'
import './App.css'

const STORAGE_KEY = 'react-todo-items'

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(savedTasks) ? savedTasks : []
  } catch {
    return []
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const nextId = useRef(Math.max(0, ...tasks.map((task) => task.id)) + 1)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const addTask = useCallback((text, completed) => {
    const newTask = {
      id: nextId.current++,
      text,
      completed,
      createdAt: Date.now(),
    }
    setTasks((currentTasks) => [newTask, ...currentTasks])
  }, [])

  const toggleTask = useCallback((id) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    )
  }, [])

  const deleteTask = useCallback((id) => {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== id),
    )
  }, [])

  const visibleTasks = useMemo(() => {
    const filteredTasks = tasks.filter((task) => {
      if (filter === 'active') return !task.completed
      if (filter === 'completed') return task.completed
      return true
    })

    return [...filteredTasks].sort((firstTask, secondTask) => {
      if (sort === 'alphabetical') {
        return firstTask.text.localeCompare(secondTask.text, 'ru')
      }
      if (sort === 'oldest') return firstTask.createdAt - secondTask.createdAt
      return secondTask.createdAt - firstTask.createdAt
    })
  }, [tasks, filter, sort])

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length
    return { total: tasks.length, completed, active: tasks.length - completed }
  }, [tasks])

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

        <Filters
          filter={filter}
          sort={sort}
          onFilterChange={setFilter}
          onSortChange={setSort}
        />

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
