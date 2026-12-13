import { useState } from 'react'

export default function ItemCard({ item, accessToken, apiUrl, onPriceChanged }) {
  const [price, setPrice] = useState(item.price)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function changePrice(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    try {
      const response = await fetch(`${apiUrl}/items/${item.id}/price/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ price }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.detail || data.price?.[0] || 'Could not change price.')
        return
      }

      const updatedItem = await response.json()
      setPrice(updatedItem.price)
      onPriceChanged(updatedItem)
      setMessage('Price saved.')
    } catch {
      setError('Could not change price.')
    }
  }

  return (
    <article className="card">
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <p>€{item.price}</p>
      <p>
        Added <time dateTime={item.date_added}>{new Date(item.date_added).toLocaleDateString()}</time>
      </p>
      {accessToken && (
        <form onSubmit={changePrice}>
          <label>
            Change price
            <input aria-label={`New price for ${item.title}`} type="number" min="0" step="0.01"
              value={price} onChange={(event) => setPrice(event.target.value)} required />
          </label>
          <button type="submit">Save price</button>
          {message && <p role="status">{message}</p>}
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </article>
  )
}
