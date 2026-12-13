import { useEffect, useState } from 'react'
import AddItemForm from '../components/AddItemForm.jsx'
import ItemCard from '../components/ItemCard.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export default function Shop({ accessToken }) {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    async function loadItems() {
      try {
        const response = await fetch(`${API_URL}/items/`)
        if (!response.ok) {
          throw new Error('Could not load items.')
        }

        const data = await response.json()
        setItems(data)
        setStatus('ready')
      } catch {
        setStatus('error')
      }
    }

    loadItems()
  }, [])

  function showNewItem(item) {
    setItems((currentItems) => [item, ...currentItems])
  }

  function showPriceChange(updatedItem) {
    setItems((currentItems) => currentItems.map((item) => (
      item.id === updatedItem.id ? updatedItem : item
    )))
  }

  return (
    <section>
      <h2>Shop</h2>
      {accessToken && status === 'ready' && (
        <AddItemForm accessToken={accessToken} apiUrl={API_URL} onItemAdded={showNewItem} />
      )}
      {status === 'loading' && <p role="status">Loading items…</p>}
      {status === 'error' && <p role="alert">Could not load items.</p>}
      {status === 'ready' && items.length === 0 && <p>No items yet.</p>}
      {items.length > 0 && (
        <div className="card-grid">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              accessToken={accessToken}
              apiUrl={API_URL}
              onPriceChanged={showPriceChange}
            />
          ))}
        </div>
      )}
    </section>
  )
}
