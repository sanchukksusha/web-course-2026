const express = require('express')
const cors = require('cors')
const database = require('./db')
const {
  validateCategory,
  validateTransaction,
  validateFilters,
} = require('./validation')

const app = express()
const port = 3001

app.use(cors())
app.use(express.json())

app.get('/categories', (request, response) => {
  try {
    response.json(database.getCategories())
  } catch (error) {
    response.status(500).json({ error: 'Не удалось получить категории' })
  }
})

app.post('/categories', (request, response) => {
  try {
    const validation = validateCategory(request.body)
    if (validation.error) return response.status(400).json({ error: validation.error })

    const category = database.createCategory(validation.value.name, validation.value.type)
    return response.status(201).json(category)
  } catch (error) {
    return response.status(500).json({ error: 'Не удалось создать категорию' })
  }
})

app.get('/transactions', (request, response) => {
  try {
    const validation = validateFilters(request.query)
    if (validation.error) return response.status(400).json({ error: validation.error })

    return response.json(database.getTransactions(validation.value))
  } catch (error) {
    return response.status(500).json({ error: 'Не удалось получить операции' })
  }
})

app.post('/transactions', (request, response) => {
  try {
    const validation = validateTransaction(request.body)
    if (validation.error) return response.status(400).json({ error: validation.error })
    if (!database.categoryExists(validation.value.categoryId)) {
      return response.status(400).json({ error: 'Категория не существует' })
    }

    return response.status(201).json(database.createTransaction(validation.value))
  } catch (error) {
    return response.status(500).json({ error: 'Не удалось создать операцию' })
  }
})

app.put('/transactions/:id', (request, response) => {
  try {
    const id = Number(request.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return response.status(400).json({ error: 'Некорректный идентификатор' })
    }

    const validation = validateTransaction(request.body)
    if (validation.error) return response.status(400).json({ error: validation.error })
    if (!database.categoryExists(validation.value.categoryId)) {
      return response.status(400).json({ error: 'Категория не существует' })
    }

    const transaction = database.updateTransaction(id, validation.value)
    if (!transaction) return response.status(404).json({ error: 'Операция не найдена' })

    return response.json(transaction)
  } catch (error) {
    return response.status(500).json({ error: 'Не удалось обновить операцию' })
  }
})

app.delete('/transactions/:id', (request, response) => {
  try {
    const id = Number(request.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return response.status(400).json({ error: 'Некорректный идентификатор' })
    }

    const deleted = database.deleteTransaction(id)
    if (!deleted) return response.status(404).json({ error: 'Операция не найдена' })

    return response.json({ message: 'Операция удалена' })
  } catch (error) {
    return response.status(500).json({ error: 'Не удалось удалить операцию' })
  }
})

app.listen(port, () => {
  console.log(`Сервер запущен: http://localhost:${port}`)
})
