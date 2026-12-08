import TransactionForm from '@/components/TransactionForm'

export const metadata = {
  title: 'Новая операция — Zen Money',
}

export default function AddPage() {
  return (
    <main className="container form-page">
      <header className="page-header">
        <p className="eyebrow">Добавление данных</p>
        <h1>Новая операция</h1>
      </header>
      <TransactionForm />
    </main>
  )
}
