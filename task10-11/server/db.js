const path = require('path')
const Database = require('better-sqlite3')

const databasePath = path.join(__dirname, 'database.sqlite')
const db = new Database(databasePath)

db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`)

const categoryCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count

if (categoryCount === 0) {
  const insertCategory = db.prepare(
    'INSERT INTO categories (name, type) VALUES (?, ?)',
  )
  const addStartCategories = db.transaction(() => {
    insertCategory.run('Еда', 'expense')
    insertCategory.run('Транспорт', 'expense')
    insertCategory.run('Зарплата', 'income')
  })

  addStartCategories()
}

function getCategories() {
  return db.prepare('SELECT * FROM categories ORDER BY type, name').all()
}

function createCategory(name, type) {
  const result = db
    .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
    .run(name, type)

  return db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid)
}

function categoryExists(id) {
  return Boolean(db.prepare('SELECT id FROM categories WHERE id = ?').get(id))
}

function getTransactionById(id) {
  return db.prepare(`
    SELECT t.id, t.amount, t.category_id, t.date, t.comment,
           c.name AS category_name, c.type
    FROM transactions t
    JOIN categories c ON c.id = t.category_id
    WHERE t.id = ?
  `).get(id)
}

function getTransactions(filters) {
  const conditions = []
  const parameters = {}

  if (filters.categoryId) {
    conditions.push('t.category_id = @categoryId')
    parameters.categoryId = filters.categoryId
  }
  if (filters.type) {
    conditions.push('c.type = @type')
    parameters.type = filters.type
  }
  if (filters.from) {
    conditions.push('t.date >= @from')
    parameters.from = filters.from
  }
  if (filters.to) {
    conditions.push('t.date <= @to')
    parameters.to = filters.to
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  return db.prepare(`
    SELECT t.id, t.amount, t.category_id, t.date, t.comment,
           c.name AS category_name, c.type
    FROM transactions t
    JOIN categories c ON c.id = t.category_id
    ${where}
    ORDER BY t.date DESC, t.id DESC
  `).all(parameters)
}

function createTransaction(transaction) {
  const result = db.prepare(`
    INSERT INTO transactions (amount, category_id, date, comment)
    VALUES (@amount, @categoryId, @date, @comment)
  `).run(transaction)

  return getTransactionById(result.lastInsertRowid)
}

function updateTransaction(id, transaction) {
  const result = db.prepare(`
    UPDATE transactions
    SET amount = @amount, category_id = @categoryId,
        date = @date, comment = @comment
    WHERE id = @id
  `).run({ id, ...transaction })

  return result.changes ? getTransactionById(id) : null
}

function deleteTransaction(id) {
  return db.prepare('DELETE FROM transactions WHERE id = ?').run(id).changes
}

module.exports = {
  getCategories,
  createCategory,
  categoryExists,
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
}
