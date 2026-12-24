import { describe, expect, it } from 'vitest'

import { describeApiError } from './api-errors'

const failure = (status?: number, data?: unknown) => ({ isAxiosError: true, response: status ? { status, data } : undefined })

describe('describeApiError', () => {
  it('says when the API is stopped, behind the dev proxy or not', () => {
    expect(describeApiError(failure(), 'ar')).toContain('السيرفر مش بيرد')
    expect(describeApiError(failure(500, ''), 'ar')).toContain('السيرفر مش بيرد')
  })

  it('tells an outdated database and an outdated API apart', () => {
    expect(describeApiError(failure(503, { code: 'DATABASE_UPDATE_REQUIRED', message: 'x' }), 'ar')).toContain('npm run migration:run')
    expect(describeApiError(failure(404, { message: 'Cannot GET /api/v1/admin/notifications' }), 'ar')).toContain('مش الـ API بتاع المشروع ده')
    expect(describeApiError(failure(404, { message: 'Event was not found' }), 'ar')).toContain('مش موجود')
  })

  it('names the field and language that were refused', () => {
    expect(describeApiError(failure(400, { message: ['imageUrl must be a URL address', 'title.ar must be shorter than or equal to 200 characters'] }), 'ar'))
      .toBe('رابط الصورة: لازم يكون رابط كامل يبدأ بـ https://\nالعنوان (العربية): لازم يكون 200 حرف بالكتير')
  })

  it('shows a field once and says a missing value is required', () => {
    expect(describeApiError(failure(400, { message: ['timezone must be shorter than or equal to 100 characters', 'timezone must be a string'] }), 'en'))
      .toBe('Time zone: is required')
  })

  it('translates publishing refusals and keeps unknown reasons', () => {
    expect(describeApiError(failure(400, { message: 'Event title must be provided in English, Arabic, and German' }), 'ar')).toContain('باللغات التلاتة')
    expect(describeApiError(failure(400, { message: 'Something new' }), 'ar')).toBe('Something new')
  })
})
