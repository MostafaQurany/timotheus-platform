import { describe, expect, it } from 'vitest'

import { getApiErrorMessage } from './axios'

describe('getApiErrorMessage', () => {
  it('returns a server-provided error message', () => {
    const error = {
      isAxiosError: true,
      response: { data: { message: 'A cover image is required.' } },
    }

    expect(getApiErrorMessage(error, 'Could not save.')).toBe(
      'A cover image is required.',
    )
  })

  it('joins validation messages and falls back when none are available', () => {
    const validationError = {
      isAxiosError: true,
      response: { data: { message: ['Title is required.', 'Date is invalid.'] } },
    }

    expect(getApiErrorMessage(validationError, 'Could not save.')).toBe(
      'Title is required. Date is invalid.',
    )
    expect(getApiErrorMessage(new Error('offline'), 'Could not save.')).toBe(
      'Could not save.',
    )
  })
})
