import { describe, it, expect } from 'vitest'
import {
    validateCustomerName,
    validatePhone,
    validateAddress,
    validateCheckoutForm,
} from '../lib/validators'

describe('validateCustomerName', () => {
    it('returns error for empty name', () => {
        expect(validateCustomerName('')).toBe('Name is required')
        expect(validateCustomerName('   ')).toBe('Name is required')
    })

    it('returns error for names shorter than 2 chars', () => {
        expect(validateCustomerName('A')).toBe('Name must be at least 2 characters')
    })

    it('returns null for valid names', () => {
        expect(validateCustomerName('John')).toBeNull()
        expect(validateCustomerName('Jane Doe')).toBeNull()
    })

    it('returns error for names longer than 100 chars', () => {
        expect(validateCustomerName('A'.repeat(101))).toBe('Name must be less than 100 characters')
    })
})

describe('validatePhone', () => {
    it('returns error for empty phone', () => {
        expect(validatePhone('')).toBe('Phone number is required')
        expect(validatePhone('   ')).toBe('Phone number is required')
    })

    it('returns error for invalid phone formats', () => {
        expect(validatePhone('abc')).toBe('Enter a valid phone number (10-15 digits)')
        expect(validatePhone('123')).toBe('Enter a valid phone number (10-15 digits)')
        expect(validatePhone('12345')).toBe('Enter a valid phone number (10-15 digits)')
    })

    it('returns null for valid 10-digit phone', () => {
        expect(validatePhone('9876543210')).toBeNull()
    })

    it('returns null for phone with country code', () => {
        expect(validatePhone('+919876543210')).toBeNull()
    })

    it('returns null for phone with spaces and dashes', () => {
        expect(validatePhone('987-654-3210')).toBeNull()
        expect(validatePhone('987 654 3210')).toBeNull()
    })
})

describe('validateAddress', () => {
    it('returns error for empty address', () => {
        expect(validateAddress('')).toBe('Delivery address is required')
        expect(validateAddress('   ')).toBe('Delivery address is required')
    })

    it('returns error for address shorter than 5 chars', () => {
        expect(validateAddress('123')).toBe('Address must be at least 5 characters')
    })

    it('returns null for valid address', () => {
        expect(validateAddress('123 Main Street, City')).toBeNull()
    })

    it('returns error for address longer than 300 chars', () => {
        expect(validateAddress('A'.repeat(301))).toBe('Address must be less than 300 characters')
    })
})

describe('validateCheckoutForm', () => {
    it('returns valid for a complete form', () => {
        const result = validateCheckoutForm({
            customer_name: 'John Doe',
            phone: '9876543210',
            address: '123 Main Street',
        })
        expect(result.valid).toBe(true)
        expect(Object.keys(result.errors)).toHaveLength(0)
    })

    it('returns all errors for a completely empty form', () => {
        const result = validateCheckoutForm({
            customer_name: '',
            phone: '',
            address: '',
        })
        expect(result.valid).toBe(false)
        expect(result.errors.customer_name).toBeDefined()
        expect(result.errors.phone).toBeDefined()
        expect(result.errors.address).toBeDefined()
    })

    it('returns specific field errors', () => {
        const result = validateCheckoutForm({
            customer_name: 'John',
            phone: 'invalid',
            address: '123 Main St',
        })
        expect(result.valid).toBe(false)
        expect(result.errors.customer_name).toBeUndefined()
        expect(result.errors.phone).toBeDefined()
        expect(result.errors.address).toBeUndefined()
    })
})
