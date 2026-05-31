import { useEffect, useState } from 'react'
import './App.css'

type Item = {
  id: number
  name: string
}

function App() {
  const [items, setItems] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('http://localhost:8080/api/items')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }

        return response.json() as Promise<Item[]>
      })
      .then((data) => {
        setItems(data)
        setError(null)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load items')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [])

  return (
    <main className="app-shell">
      <section className="items-panel">
        <header className="items-header">
          <div>
            <p className="eyebrow">Full-stack slice</p>
            <h1>Items</h1>
          </div>
          <span className="status">API: localhost:8080</span>
        </header>

        {isLoading && <p className="message">Loading items...</p>}

        {error && <p className="message error">{error}</p>}

        {!isLoading && !error && (
          <ul className="item-list">
            {items.map((item) => (
              <li key={item.id} className="item-row">
                <span className="item-id">#{item.id}</span>
                <span className="item-name">{item.name}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
