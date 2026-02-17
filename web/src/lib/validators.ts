
export type FieldError = { field: string; message: string }

export function validateCustomerName(name: string): string | null {
  const trimmed = name.trim()
  if (!trimmed) return 'Name is required'
  if (trimmed.length < 2) return 'Name must be at least 2 characters'
  if (trimmed.length > 100) return 'Name must be less than 100 characters'
  return null
}

export function validatePhone(phone: string): string | null {
  const trimmed = phone.trim()
  if (!trimmed) return 'Phone number is required'
  const digits = trimmed.replace(/[\s\-()]/g, '')
  if (!/^\+?\d{10,15}$/.test(digits)) return 'Enter a valid phone number (10-15 digits)'
  return null
}

export function validateAddress(address: string): string | null {
  const trimmed = address.trim()
  if (!trimmed) return 'Delivery address is required'
  if (trimmed.length < 5) return 'Address must be at least 5 characters'
  if (trimmed.length > 300) return 'Address must be less than 300 characters'
  return null
}

export type CheckoutFormData = {
  customer_name: string
  phone: string
  address: string
}

export type CheckoutValidation = {
  valid: boolean
  errors: Record<string, string>
}

export function validateCheckoutForm(form: CheckoutFormData): CheckoutValidation {
  const errors: Record<string, string> = {}

  const nameErr = validateCustomerName(form.customer_name)
  if (nameErr) errors.customer_name = nameErr

  const phoneErr = validatePhone(form.phone)
  if (phoneErr) errors.phone = phoneErr

  const addressErr = validateAddress(form.address)
  if (addressErr) errors.address = addressErr

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}
