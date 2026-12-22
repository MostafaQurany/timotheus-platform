import { apiClient } from '../../../lib/axios'
import type {
  AiConfiguration,
  AiConfigurationInput,
  AiConversation,
  AiConversationDetail,
  AiConversationFilters,
  AiKnowledgeDocument,
  AiKnowledgePreview,
  AiOverview,
  AiPromptVersion,
  AiUsageSummary,
  AiWhatsappStatus,
} from '../types'

type ApiEnvelope<T> = {
  success: boolean
  data: T
}

export const aiAssistantApi = {
  async getOverview() {
    const response = await apiClient.get<ApiEnvelope<AiOverview>>(
      '/admin/ai/overview',
    )
    return response.data.data
  },

  async getConfiguration() {
    const response = await apiClient.get<ApiEnvelope<AiConfiguration>>(
      '/admin/ai/configuration',
    )
    return response.data.data
  },

  async updateConfiguration(input: Partial<AiConfigurationInput>) {
    const response = await apiClient.patch<ApiEnvelope<AiConfiguration>>(
      '/admin/ai/configuration',
      input,
    )
    return response.data.data
  },

  async listConversations(filters: AiConversationFilters = {}) {
    const response = await apiClient.get<ApiEnvelope<AiConversation[]>>(
      '/admin/ai/conversations',
      { params: filters },
    )
    return response.data.data
  },

  async getConversation(id: string) {
    const response = await apiClient.get<ApiEnvelope<AiConversationDetail>>(
      `/admin/ai/conversations/${id}`,
    )
    return response.data.data
  },

  async getUsage() {
    const response = await apiClient.get<ApiEnvelope<AiUsageSummary>>(
      '/admin/ai/usage',
    )
    return response.data.data
  },

  async listKnowledge() {
    const response = await apiClient.get<ApiEnvelope<AiKnowledgeDocument[]>>(
      '/admin/ai/knowledge',
    )
    return response.data.data
  },

  async uploadKnowledge(form: FormData) {
    const response = await apiClient.post<ApiEnvelope<AiKnowledgeDocument>>(
      '/admin/ai/knowledge/upload',
      form,
    )
    return response.data.data
  },

  async getKnowledgePreview(id: string) {
    const response = await apiClient.get<ApiEnvelope<AiKnowledgePreview>>(
      `/admin/ai/knowledge/${id}/preview`,
    )
    return response.data.data
  },

  async updateKnowledge(
    id: string,
    input: { title?: string; description?: string | null; category?: string; language?: string },
  ) {
    const response = await apiClient.patch<ApiEnvelope<AiKnowledgeDocument>>(
      `/admin/ai/knowledge/${id}`,
      input,
    )
    return response.data.data
  },

  async processKnowledge(id: string) {
    const response = await apiClient.post<ApiEnvelope<AiKnowledgeDocument>>(
      `/admin/ai/knowledge/${id}/process`,
    )
    return response.data.data
  },

  async publishKnowledge(id: string) {
    const response = await apiClient.post<ApiEnvelope<AiKnowledgeDocument>>(
      `/admin/ai/knowledge/${id}/publish`,
    )
    return response.data.data
  },

  async archiveKnowledge(id: string) {
    const response = await apiClient.post<ApiEnvelope<AiKnowledgeDocument>>(
      `/admin/ai/knowledge/${id}/archive`,
    )
    return response.data.data
  },

  async listPrompts() {
    const response = await apiClient.get<ApiEnvelope<AiPromptVersion[]>>(
      '/admin/ai/prompts',
    )
    return response.data.data
  },

  async createPrompt(input: {
    promptName: string
    content: string
    language: string
  }) {
    const response = await apiClient.post<ApiEnvelope<AiPromptVersion>>(
      '/admin/ai/prompts',
      input,
    )
    return response.data.data
  },

  async updatePrompt(id: string, content: string) {
    const response = await apiClient.patch<ApiEnvelope<AiPromptVersion>>(
      `/admin/ai/prompts/${id}`,
      { content },
    )
    return response.data.data
  },

  async publishPrompt(id: string) {
    const response = await apiClient.post<ApiEnvelope<AiPromptVersion>>(
      `/admin/ai/prompts/${id}/publish`,
    )
    return response.data.data
  },

  async rollbackPrompt(id: string) {
    const response = await apiClient.post<ApiEnvelope<AiPromptVersion>>(
      `/admin/ai/prompts/${id}/rollback`,
    )
    return response.data.data
  },

  async getWhatsappStatus() {
    const response = await apiClient.get<ApiEnvelope<AiWhatsappStatus>>(
      '/admin/ai/whatsapp/status',
    )
    return response.data.data
  },

  async retryWhatsappEvent(id: string) {
    const response = await apiClient.post(
      `/admin/ai/whatsapp/events/${id}/retry`,
    )
    return response.data
  },
}
