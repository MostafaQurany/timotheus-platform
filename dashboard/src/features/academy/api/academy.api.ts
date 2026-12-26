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

export type AcademyTranslation = {
  locale: 'en' | 'ar' | 'de'; title: string; shortDescription?: string; description?: string; supportingText?: string
  // Course marketing, shown on the course screen of the app.
  duration?: string; schedule?: string; format?: string; outcomes?: string[]; steps?: string[]
}

export type AcademyCourse = {
  id: string
  programId: string
  trackId?: string | null
  slug: string
  instructorName?: string | null
  displayOrder: number
  status: 'draft' | 'published' | 'archived'
  translations: AcademyTranslation[]
  coverImage?: string | null
  promoVideoUrl?: string | null
  registrationUrl?: string | null
}
export type AcademyCourseRow = AcademyCourse & { lessonCount: number; publishedLessonCount: number; createdAt: string | null; updatedAt: string | null }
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
  description: Record<string, string>
  coverImageUrl?: string | null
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
    const { data } = await apiClient.get<{ success: boolean; data: AcademyCourseRow[] }>(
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
  async updateProgram(id: string, input: Pick<AcademyProgram, 'title' | 'description' | 'coverImageUrl'>) {
    await apiClient.patch(`/admin/academy/courses/programs/${id}`, input)
  },
  async createCourse(input: Omit<AcademyCourse, 'id'>) {
    const { data } = await apiClient.post<{ success: boolean; data: [{ id: string }] }>('/admin/academy/courses', input)
    return data.data[0].id
  },
  async updateCourse(input: AcademyCourse) {
    const { id, ...payload } = input
    await apiClient.patch(`/admin/academy/courses/${id}`, payload)
  },
  async setCourseStatus(id: string, status: AcademyCourse['status']) {
    await apiClient.patch(`/admin/academy/courses/${id}/status`, { status })
  },
  async deleteCourse(id: string) {
    await apiClient.delete(`/admin/academy/courses/${id}`)
  },
  async uploadCover(file: File) {
    const form = new FormData()
    form.set('file', file)
    return (await apiClient.post<{ data: { mediaUrl: string } }>('/admin/academy/website/media', form, { timeout: 600_000 })).data.data.mediaUrl
  },
  async setLessonStatus(id: string, status: AcademyLesson['status']) {
    await apiClient.patch(`/admin/academy/lessons/${id}/status`, { status })
  },
  async deleteLesson(id: string) {
    await apiClient.delete(`/admin/academy/lessons/${id}`)
  },
  async reorderLessons(courseId: string, lessonIds: string[]) {
    await apiClient.patch(`/admin/academy/courses/${courseId}/lessons/reorder`, { lessonIds })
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
