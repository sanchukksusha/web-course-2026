'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  deleteTransaction,
  getCategories,
  getTransactions,
  updateTransaction,
} from '@/lib/api'

const emptyFilters = { category_id: '', type: '', from: '', to: '' }

function EditForm({ transaction, categories, onSave, onCancel }) {
  async function handleSubmit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    await onSave(transaction.id, data)
  }

  return (
    <form className="edit-form" onSubmit={handleSubmit}>
      <label>
        Сумма
        <input name="amount" type="number" min="0.01" step="0.01" defaultValue={transaction.amount} required />
      </label>
      <label>
        Категория
        <select name="category_id" defaultValue={transaction.category_id} required>
          {categories.map((category) => (
            <option value={category.id} key={category.id}>
              {category.name} ({category.type === 'income' ? 'доход' : 'расход'})
            </option>
          ))}
        </select>
      </label>
      <label>
        Дата
        <input name="date" type="date" defaultValue={transaction.date} required />
      </label>
      <label>
        Комментарий
        <input name="comment" type="text" maxLength="200" defaultValue={transaction.comment || ''} />
      </label>
      <div className="form-actions">
        <button className="primary-button" type="submit">Сохранить</button>
        <button className="text-button" type="button" onClick={onCancel}>Отмена</button>
      </div>
    </form>
  )
}

export default function TransactionsView() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState(emptyFilters)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadInitialData() {
      let savedFilters = emptyFilters

      try {
        const saved = JSON.parse(localStorage.getItem('zen-money-next-filters'))
        if (saved) savedFilters = { ...emptyFilters, ...saved }
      } catch {
        localStorage.removeItem('zen-money-next-filters')
      }

      try {
        const loadedCategories = await getCategories()
        const loadedTransactions = await getTransactions(savedFilters)

        if (active) {
          setCategories(loadedCategories)
          setTransactions(loadedTransactions)
          setFilters(savedFilters)
        }
      } catch (error) {
        if (active) setMessage(error.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadInitialData()
    return () => { active = false }
  }, [])

  async function loadFilteredTransactions(currentFilters) {
    try {
      setLoading(true)
      setTransactions(await getTransactions(currentFilters))
      setMessage('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleFilters(event) {
    event.preventDefault()
    localStorage.setItem('zen-money-next-filters', JSON.stringify(filters))
    await loadFilteredTransactions(filters)
  }

  async function resetFilters() {
    setFilters(emptyFilters)
    localStorage.removeItem('zen-money-next-filters')
    await loadFilteredTransactions(emptyFilters)
  }

  async function handleDelete(id) {
    if (!window.confirm('Удалить эту операцию?')) return

    try {
      await deleteTransaction(id)
      await loadFilteredTransactions(filters)
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function handleUpdate(id, data) {
    try {
      await updateTransaction(id, data)
      setEditingId(null)
      await loadFilteredTransactions(filters)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const totals = transactions.reduce((result, transaction) => {
    result[transaction.type] += transaction.amount
    return result
  }, { income: 0, expense: 0 })

  return (
    <>
      <p className={message ? 'message error' : 'message'} aria-live="polite">{message}</p>

      <section className="summary" aria-label="Финансовая сводка">
        <article><span>Доходы</span><strong className="income-text">{totals.income.toFixed(2)} руб.</strong></article>
        <article><span>Расходы</span><strong className="expense-text">{totals.expense.toFixed(2)} руб.</strong></article>
        <article><span>Баланс</span><strong>{(totals.income - totals.expense).toFixed(2)} руб.</strong></article>
      </section>

      <section className="panel filters-panel">
        <h2>Фильтры</h2>
        <form className="filters" onSubmit={handleFilters}>
          <label>
            Категория
            <select value={filters.category_id} onChange={(event) => setFilters({ ...filters, category_id: event.target.value })}>
              <option value="">Все категории</option>
              {categories.map((category) => (
                <option value={category.id} key={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label>
            Тип
            <select value={filters.type} onChange={(event) => setFilters({ ...filters, type: event.target.value })}>
              <option value="">Все типы</option>
              <option value="income">Доходы</option>
              <option value="expense">Расходы</option>
            </select>
          </label>
          <label>
            С даты
            <input type="date" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} />
          </label>
          <label>
            По дату
            <input type="date" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} />
          </label>
          <button className="primary-button" type="submit">Применить</button>
          <button className="text-button" type="button" onClick={resetFilters}>Сбросить</button>
        </form>
      </section>

      <section className="operations-section">
        <h2>Операции</h2>
        {loading && <p className="empty-message">Загрузка…</p>}
        {!loading && transactions.length === 0 && <p className="empty-message">Операций пока нет.</p>}
        {!loading && transactions.length > 0 && (
          <div className="transactions">
            {transactions.map((transaction) => (
              <article className={`transaction ${transaction.type}`} key={transaction.id}>
                {editingId === transaction.id ? (
                  <EditForm transaction={transaction} categories={categories} onSave={handleUpdate} onCancel={() => setEditingId(null)} />
                ) : (
                  <>
                    <div className="transaction-info">
                      <Link className="details-link" href={`/transaction/${transaction.id}`}>
                        {transaction.category_name}
                      </Link>
                      <p>{transaction.date}{transaction.comment ? ` · ${transaction.comment}` : ''}</p>
                    </div>
                    <strong className="transaction-amount">
                      {transaction.type === 'income' ? '+' : '−'}{transaction.amount.toFixed(2)} руб.
                    </strong>
                    <div className="transaction-actions">
                      <button type="button" onClick={() => setEditingId(transaction.id)}>Изменить</button>
                      <button type="button" onClick={() => handleDelete(transaction.id)}>Удалить</button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
