export const money = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(n || 0))

export const dateTime = (s) => (s ? new Date(s).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-')

export const roleLabel = {
  ROLE_ADMIN: 'Platform Admin',
  ROLE_STORE_ADMIN: 'Store Admin',
  ROLE_BRANCH_MANAGER: 'Branch Manager',
  ROLE_CASHIER: 'Cashier',
}

/** Where each role lands after login. */
export const homeFor = (role) =>
  ({
    ROLE_ADMIN: '/admin',
    ROLE_STORE_ADMIN: '/store',
    ROLE_BRANCH_MANAGER: '/branch',
    ROLE_CASHIER: '/cashier',
  })[role] || '/login'
