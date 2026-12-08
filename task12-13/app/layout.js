import Link from 'next/link'
import './globals.css'

export const metadata = {
  title: 'Zen Money',
  description: 'Учёт доходов и расходов на Next.js',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <nav className="navigation" aria-label="Основная навигация">
          <div className="container navigation-inner">
            <Link className="logo" href="/">Zen Money</Link>
            <div className="navigation-links">
              <Link href="/">Операции</Link>
              <Link href="/add">Добавить</Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  )
}
