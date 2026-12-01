import { memo } from 'react'

/** @param {{ total: number, active: number, completed: number }} props */
function Stats({ total, active, completed }) {
  return (
    <p className="stats" aria-live="polite">
      Всего: {total} · Осталось: {active} · Выполнено: {completed}
    </p>
  )
}

export default memo(Stats)
