export type AiChannel = 'IN_APP' | 'WHATSAPP'
export type AiLanguage = 'en' | 'ar' | 'de'

export type AiOverview = {
  enabled: boolean
  providerConfigured: boolean
  totalConversations: number
  inAppConversations: number
  whatsappConversations: number
  totalMessages: number
  failedRequests: number
  totalTokens: number
  knowledgeDocuments: number
  publishedDocuments: number
  whatsappConfigured: boolean
}

export type AiConfiguration = {
  aiEnabled: boolean
  generationProvider: string | null
  generationModel: string | null
  embeddingProvider: string | null
  embeddingModel: string | null
  defaultLanguage: AiLanguage
  maxOutputTokens: number
  ragTopK: number
  similarityThreshold: number
  maxMessageLength: number
  maxRequestsPerUser: number
  whatsappEnabled: boolean
  academyWhatsappNumber: string | null
  generationCredentialConfigured: boolean
  embeddingCredentialConfigured: boolean
}

export type AiConversation = {
  id: string
  userId: string | null
  channel: AiChannel
  externalIdentifier: string | null
  title: string | null
  language: AiLanguage
  status: 'ACTIVE' | 'ARCHIVED' | 'CLOSED'
  lastMessageAt: string | null
  createdAt: string
  updatedAt: string
}

export type AiMessage = {
  id: string
  senderType: 'USER' | 'ASSISTANT' | 'SYSTEM'
  content: string
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED'
  deliveryStatus: string | null
  metadata: Record<string, unknown> | null
  createdAt: string
}

export type AiConversationDetail = {
  conversation: AiConversation
  messages: AiMessage[]
}

export type AiConversationFilters = {
  channel?: string
  status?: string
  language?: string
  dateFrom?: string
  dateTo?: string
  search?: string
  failedOnly?: boolean
}

export type AiKnowledgeDocument = {
  id: string
  title: string
  description: string | null
  category: string
  language: AiLanguage
  originalFileName: string
  fileType: string
  fileSize: number
  processingStatus:
    | 'DRAFT'
    | 'UPLOADED'
    | 'EXTRACTING'
    | 'EXTRACTED'
    | 'PENDING_EMBEDDING'
    | 'INDEXING'
    | 'INDEXED'
    | 'PENDING_REVIEW'
    | 'PUBLISHED'
    | 'FAILED'
    | 'ARCHIVED'
  uploadedBy: string
  reviewedBy: string | null
  failureCode: string | null
  createdAt: string
  updatedAt: string
}

export type AiKnowledgePreview = AiKnowledgeDocument & {
  extractedText: string | null
  chunks: {
    id: string
    chunkIndex: number
    chunkContent: string
    language: AiLanguage
    metadata: Record<string, unknown> | null
    createdAt: string
  }[]
}

export type AiPromptVersion = {
  id: string
  promptName: string
  content: string
  version: number
  language: AiLanguage
  status: 'DRAFT' | 'PUBLISHED' | 'SUPERSEDED'
  createdBy: string
  publishedBy: string | null
  createdAt: string
  publishedAt: string | null
}

export type AiUsageSummary = {
  requestCount: number
  failedRequests: number
  inputTokens: number
  outputTokens: number
  averageDurationMs: number
  daily: { date: string; requests: string; tokens: string }[]
}

export type AiWhatsappStatus = {
  enabled: boolean
  configured: boolean
  phoneNumberId: string | null
  businessAccountId: string | null
  webhookConfigured: boolean
  lastEvent: {
    id: string
    eventType: string
    status: string
    errorCode: string | null
    receivedAt: string
  } | null
  receivedEvents: number
  processedEvents: number
  failedEvents: number
}

export type AiConfigurationInput = Omit<
  AiConfiguration,
  'generationCredentialConfigured' | 'embeddingCredentialConfigured'
>
