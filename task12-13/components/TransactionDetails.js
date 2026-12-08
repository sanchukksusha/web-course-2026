'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getTransaction } from '@/lib/api'

export default function TransactionDetails({ id }) {
  const [transaction, setTransaction] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadTransaction() {
      try {
        const loaded = await getTransaction(id)
        if (active) setTransaction(loaded)
      } catch (requestError) {
        if (active) setError(requestError.message)
      }
    }

    loadTransaction()
    return () => { active = false }
  }, [id])

  if (error) {
    return (
      <section className="details-card">
        <p className="message error">{error}</p>
        <Link className="back-link" href="/">Вернуться к операциям</Link>
      </section>
    )
  }

  if (!transaction) {
    return <p className="empty-message">Загрузка…</p>
  }

  return (
    <article className={`details-card ${transaction.type}`}>
      <p className="details-type">
        {transaction.type === 'income' ? 'Доход' : 'Расход'}
      </p>
      <h2>{transaction.category_name}</h2>
      <dl className="details-list">
        <div><dt>Сумма</dt><dd>{transaction.amount.toFixed(2)} руб.</dd></div>
        <div><dt>Дата</dt><dd>{transaction.date}</dd></div>
        <div><dt>Комментарий</dt><dd>{transaction.comment || 'Без комментария'}</dd></div>
        <div><dt>ID операции</dt><dd>{transaction.id}</dd></div>
      </dl>
      <Link className="back-link" href="/">Вернуться к операциям</Link>
    </article>
  )
}
