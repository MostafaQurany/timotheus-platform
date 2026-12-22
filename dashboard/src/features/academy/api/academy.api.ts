import { apiClient } from '../../../lib/axios'

export type AdmissionRequest = {
  id: string
  userId: string
  status: 'pending' | 'approved' | 'rejected'
  applicantNote?: string | null
  reviewerId?: string | null
  reviewNote?: string | null
  userMessage?: string | null
  reviewedAt?: string | null
  createdAt: string
  applicant?: { id: string; fullName: string; email: string } | null
}

export type AcademyStudent = {
  id: string
  userId: string
  studentNumber: string
  status: 'active' | 'deactivated'
  approvedAt: string
  activeEnrollmentCount?: number
  user?: { id: string; fullName: string; email: string } | null
}

export type AcademyTranslation = { locale: 'en' | 'ar' | 'de'; title: string; shortDescription?: string; description?: string; supportingText?: string }

export type AcademyCourse = {
  id: string
  programId: string
  trackId?: string | null
  slug: string
  instructorName?: string | null
  displayOrder: number
  status: 'draft' | 'published' | 'archived'
  translations: AcademyTranslation[]
}
export type AcademyLesson = { id: string; courseId: string; slug: string; displayOrder: number; status: AcademyCourse['status']; translations: AcademyTranslation[]; videoUrl?: string | null; attachments: string[] }
export type AcademyTrack = {
  id: string
  programId: string
  slug: string
  title: Record<string, string>
}
export type AcademyProgram = {
  id: string
  type: string
  title: Record<string, string>
  visibleOnWebsite: boolean
  visibleOnMobile: boolean
}

export const academyApi = {
  async listRequests(status?: string) {
    const { data } = await apiClient.get<{ success: boolean; data: { items: AdmissionRequest[] } }>(
      '/admin/academy/admission-requests',
      { params: status ? { status } : undefined },
    )
    return data.data
  },
  async approveRequest(id: string, reviewNote?: string) {
    await apiClient.post(`/admin/academy/admission-requests/${id}/approve`, {
      reviewNote,
    })
  },
  async rejectRequest(id: string, reviewNote?: string) {
    await apiClient.post(`/admin/academy/admission-requests/${id}/reject`, {
      reviewNote,
    })
  },
  async reopenRequest(id: string, reviewNote?: string) {
    await apiClient.post(`/admin/academy/admission-requests/${id}/reopen`, { reviewNote })
  },
  async listStudents(search?: string) {
    const { data } = await apiClient.get<{ success: boolean; data: { items: AcademyStudent[] } }>(
      '/admin/academy/students',
      { params: search ? { search } : undefined },
    )
    return data.data.items
  },
  async listCourses() {
    const { data } = await apiClient.get<{ success: boolean; data: AcademyCourse[] }>(
      '/admin/academy/courses',
    )
    return data.data
  },
  async listTracks() {
    const { data } = await apiClient.get<{ success: boolean; data: AcademyTrack[] }>(
      '/admin/academy/courses/tracks',
    )
    return data.data
  },
  async listPrograms() {
    const { data } = await apiClient.get<{ success: boolean; data: AcademyProgram[] }>(
      '/admin/academy/courses/programs',
    )
    return data.data
  },
  async updateProgramVisibility(id:string,input:{visibleOnWebsite:boolean;visibleOnMobile:boolean}) {
    await apiClient.patch(`/admin/academy/courses/programs/${id}/visibility`,input)
  },
  async createCourse(input: {
    programId: string
    trackId?: string
    slug: string
    displayOrder: number
    status: 'draft' | 'published'
    instructorName?: string
    translations: Array<{
      locale: 'en' | 'ar' | 'de'
      title: string
      shortDescription?: string
      description?: string
    }>
  }) {
    const { data } = await apiClient.post<{ success: boolean; data: unknown }>(
      '/admin/academy/courses',
      input,
    )
    return data.data
  },
  async updateCourse(input: AcademyCourse) {
    const { id, ...payload } = input
    await apiClient.patch(`/admin/academy/courses/${id}`, payload)
  },
  async listLessons(courseId: string) {
    const { data } = await apiClient.get<{ success: boolean; data: AcademyLesson[] }>(`/admin/academy/courses/${courseId}/lessons`)
    return data.data
  },
  async saveLesson(courseId: string, input: Omit<AcademyLesson, 'courseId'>) {
    const { id, ...payload } = input
    if (id) await apiClient.patch(`/admin/academy/lessons/${id}`, payload)
    else await apiClient.post(`/admin/academy/courses/${courseId}/lessons`, payload)
  },
  async changeStudentStatus(studentId: string, status: 'active' | 'deactivated') {
    await apiClient.patch(`/admin/academy/students/${studentId}/status`, {
      status,
    })
  },
}
