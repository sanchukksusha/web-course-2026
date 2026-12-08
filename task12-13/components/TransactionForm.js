'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createCategory, createTransaction, getCategories } from '@/lib/api'

function today() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export default function TransactionForm() {
  const router = useRouter()
  const [categories, setCategories] = useState([])
  const [type, setType] = useState('expense')
  const [categoryId, setCategoryId] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadCategories() {
      try {
        const loaded = await getCategories()
        if (!active) return

        setCategories(loaded)
        const firstExpense = loaded.find((category) => category.type === 'expense')
        setCategoryId(firstExpense ? String(firstExpense.id) : '')
      } catch (error) {
        if (active) setMessage(error.message)
      }
    }

    loadCategories()
    return () => { active = false }
  }, [])

  function changeType(newType) {
    setType(newType)
    const firstCategory = categories.find((category) => category.type === newType)
    setCategoryId(firstCategory ? String(firstCategory.id) : '')
  }

  async function handleTransaction(event) {
    event.preventDefault()
    const formData = Object.fromEntries(new FormData(event.currentTarget))

    if (!formData.amount || Number(formData.amount) <= 0) {
      setMessage('Введите сумму больше нуля')
      return
    }
    if (!categoryId) {
      setMessage('Создайте или выберите категорию')
      return
    }

    try {
      await createTransaction({
        amount: formData.amount,
        category_id: categoryId,
        date: formData.date,
        comment: formData.comment,
      })
      router.push('/')
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function handleCategory(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = Object.fromEntries(new FormData(form))

    if (!formData.name.trim()) {
      setMessage('Введите название категории')
      return
    }

    try {
      const created = await createCategory(formData)
      setCategories(await getCategories())
      setType(created.type)
      setCategoryId(String(created.id))
      setMessage('Категория создана')
      form.reset()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const availableCategories = categories.filter((category) => category.type === type)

  return (
    <div className="layout">
      <section className="panel">
        <h2>Новая операция</h2>
        <form onSubmit={handleTransaction}>
          <label>Сумма<input name="amount" type="number" min="0.01" step="0.01" required /></label>
          <label>
            Тип
            <select value={type} onChange={(event) => changeType(event.target.value)}>
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
          </label>
          <label>
            Категория
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required>
              {availableCategories.map((category) => (
                <option value={category.id} key={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label>Дата<input name="date" type="date" defaultValue={today()} required /></label>
          <label>Комментарий<input name="comment" type="text" maxLength="200" /></label>
          <button className="primary-button" type="submit">Добавить операцию</button>
        </form>
      </section>

      <section className="panel">
        <h2>Новая категория</h2>
        <form onSubmit={handleCategory}>
          <label>Название<input name="name" type="text" maxLength="50" required /></label>
          <label>
            Тип
            <select name="type" required>
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
          </label>
          <button className="primary-button" type="submit">Создать категорию</button>
        </form>
        <p className="message" aria-live="polite">{message}</p>
      </section>
    </div>
  )
}
