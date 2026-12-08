import TransactionsView from '@/components/TransactionsView'

export default function HomePage() {
  return (
    <main className="container">
      <header className="page-header">
        <p className="eyebrow">Личные финансы</p>
        <h1>Zen Money</h1>
        <p>Доходы и расходы в одном спокойном месте.</p>
      </header>
      <TransactionsView />
    </main>
  )
}
