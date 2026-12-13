import { useState } from 'react'

const emptyItem = { title: '', description: '', price: '' }

export default function AddItemForm({ accessToken, apiUrl, onItemAdded }) {
  const [item, setItem] = useState(emptyItem)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function addItem(event) {
    event.preventDefault()
    setErrors({})
    setMessage('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${apiUrl}/items/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(item),
      })

      if (response.status === 401) {
        setErrors({ detail: 'Sign out and log in again to add an item.' })
        return
      }
      if (!response.ok) {
        setErrors(await response.json())
        return
      }

      onItemAdded(await response.json())
      setItem(emptyItem)
      setMessage('Item added.')
    } catch {
      setErrors({ detail: 'Could not add the item. Try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section>
      <h3>Add item</h3>
      <form className="login-form" onSubmit={addItem}>
        <label>
          Title
          <input name="title" value={item.title} maxLength={200}
            onChange={(event) => setItem({ ...item, title: event.target.value })} required />
        </label>
        {errors.title && <p role="alert">{errors.title[0]}</p>}
        <label>
          Description
          <textarea name="description" rows={3} value={item.description}
            onChange={(event) => setItem({ ...item, description: event.target.value })} required />
        </label>
        {errors.description && <p role="alert">{errors.description[0]}</p>}
        <label>
          Price (€)
          <input name="price" type="number" min="0" step="0.01" value={item.price}
            onChange={(event) => setItem({ ...item, price: event.target.value })} required />
        </label>
        {errors.price && <p role="alert">{errors.price[0]}</p>}
        <button type="submit" disabled={isSubmitting}>Add item</button>
        {errors.detail && <p role="alert">{errors.detail}</p>}
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  )
}
