import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Navigation from './components/Navigation.jsx'
import Account from './pages/Account.jsx'
import Login from './pages/Login.jsx'
import MyItems from './pages/MyItems.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import Shop from './pages/Shop.jsx'
import Signup from './pages/Signup.jsx'
import './App.css'

export default function App() {
  const [account, setAccount] = useState(null)
  const isSignedIn = Boolean(account?.accessToken)

  return (
    <>
      <header>
        <h1>WebShop</h1>
        <Navigation />
        {isSignedIn && (
          <p>
            <span role="status">Signed in as {account.username}. </span>
            <button type="button" onClick={() => setAccount(null)}>Sign out</button>
          </p>
        )}
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Shop accessToken={account?.accessToken} />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login isSignedIn={isSignedIn} onLogin={setAccount} />} />
          <Route path="/account" element={<Account />} />
          <Route path="/myitems" element={<MyItems />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}
