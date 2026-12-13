import { NavLink } from 'react-router-dom'

const links = [
  ['/', 'Shop'],
  ['/signup', 'Sign up'],
  ['/login', 'Log in'],
  ['/account', 'Account'],
  ['/myitems', 'My items'],
]

export default function Navigation() {
  return (
    <nav aria-label="Main navigation">
      {links.map(([to, label]) => (
        <NavLink key={to} to={to} end={to === '/'}>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
