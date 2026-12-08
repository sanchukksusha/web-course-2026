import TransactionDetails from '@/components/TransactionDetails'

export const metadata = {
  title: 'Операция — Zen Money',
}

export default async function TransactionPage({ params }) {
  const { id } = await params

  return (
    <main className="container details-page">
      <header className="page-header">
        <p className="eyebrow">Подробный просмотр</p>
        <h1>Операция</h1>
      </header>
      <TransactionDetails id={id} />
    </main>
  )
}
