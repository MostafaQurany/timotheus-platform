import { useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Activity,
  Bot,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  MessageSquareText,
  RefreshCw,
  Send,
  Settings2,
  Smartphone,
  Sparkles,
  Upload,
  WandSparkles,
  X,
} from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import { getApiErrorDetail } from '../../../i18n/api-errors'
import { aiAssistantApi } from '../api/ai-assistant.api'
import { aiAssistantMessages } from '../messages'
import type {
  AiConfiguration,
  AiConfigurationInput,
  AiConversation,
  AiConversationDetail,
  AiKnowledgeDocument,
  AiKnowledgePreview,
  AiPromptVersion,
  AiWhatsappStatus,
} from '../types'
import './ai-assistant.css'

const sectionNames = [
  'overview',
  'configuration',
  'knowledge',
  'prompts',
  'conversations',
  'usage',
  'whatsapp',
] as const
type SectionName = (typeof sectionNames)[number]

function toConfigurationInput(
  config: AiConfiguration,
): AiConfigurationInput {
  return {
    aiEnabled: config.aiEnabled,
    generationProvider: config.generationProvider,
    generationModel: config.generationModel,
    embeddingProvider: config.embeddingProvider,
    embeddingModel: config.embeddingModel,
    defaultLanguage: config.defaultLanguage,
    maxOutputTokens: config.maxOutputTokens,
    ragTopK: config.ragTopK,
    similarityThreshold: config.similarityThreshold,
    maxMessageLength: config.maxMessageLength,
    maxRequestsPerUser: config.maxRequestsPerUser,
    whatsappEnabled: config.whatsappEnabled,
    academyWhatsappNumber: config.academyWhatsappNumber,
  }
}

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Activity
  label: string
  value: string | number
}) {
  return (
    <Card className="ai-metric-card">
      <span className="ai-metric-icon">
        <Icon aria-hidden="true" size={18} />
      </span>
      <span className="ai-metric-label">{label}</span>
      <strong className="ai-metric-value">{value}</strong>
    </Card>
  )
}

function StatusBadge({
  value,
  copy,
}: {
  value: string
  copy: (typeof aiAssistantMessages)['en']
}) {
  const labels: Record<string, string> = {
    ACTIVE: copy.active,
    ARCHIVED: copy.archived,
    CLOSED: copy.closed,
    COMPLETED: copy.completed,
    PROCESSING: copy.processing,
    RECEIVED: copy.received,
    FAILED: copy.failed,
    UPLOADED: copy.uploaded,
    EXTRACTING: copy.extracting,
    EXTRACTED: copy.extracted,
    INDEXING: copy.indexing,
    PENDING_EMBEDDING: copy.pendingEmbedding,
    PENDING_REVIEW: copy.pendingReview,
    INDEXED: copy.indexed,
    PUBLISHED: copy.published,
    DRAFT: copy.draft,
    SUPERSEDED: copy.superseded,
    PROCESSED: copy.completed,
  }
  return (
    <span className={`ai-status-badge ai-status-badge--${value.toLowerCase()}`}>
      {labels[value] ?? value.replaceAll('_', ' ')}
    </span>
  )
}

function SectionLoading({
  loading,
  failed,
  error,
  label,
  retryLabel,
  onRetry,
}: {
  loading: boolean
  failed: boolean
  error?: unknown
  label: string
  retryLabel: string
  onRetry: () => void
}) {
  if (loading) return <p className="ai-inline-state">{label}</p>
  if (!failed) return null
  return (
    <div className="ai-inline-error" role="alert">
      <span>{label} {getApiErrorDetail(error)}</span>
      <Button variant="secondary" type="button" onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  )
}

export function AiAssistantPage() {
  const { locale, direction } = useLocale()
  const copy = aiAssistantMessages[locale]
  const queryClient = useQueryClient()
  const [section, setSection] = useState<SectionName>('overview')
  const [configurationOverride, setConfigurationOverride] =
    useState<AiConfigurationInput | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadCategory, setUploadCategory] = useState('general')
  const [uploadLanguage, setUploadLanguage] = useState<'en' | 'ar' | 'de'>(
    locale,
  )
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null,
  )
  const [metadataOverride, setMetadataOverride] = useState<{
    documentId: string
    value: {
      title: string
      description: string
      category: string
      language: 'en' | 'ar' | 'de'
    }
  } | null>(null)
  const [promptName, setPromptName] = useState('system')
  const [promptLanguage, setPromptLanguage] = useState<'en' | 'ar' | 'de'>(
    locale,
  )
  const [promptContent, setPromptContent] = useState('')
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null)
  const [conversationFilters, setConversationFilters] = useState({
    channel: '',
    status: '',
    language: '',
    dateFrom: '',
    dateTo: '',
    search: '',
    failedOnly: false,
  })
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null)

  const overviewQuery = useQuery({
    queryKey: ['ai-assistant', 'overview'],
    queryFn: aiAssistantApi.getOverview,
    enabled: section === 'overview',
  })
  const configurationQuery = useQuery({
    queryKey: ['ai-assistant', 'configuration'],
    queryFn: aiAssistantApi.getConfiguration,
    enabled: section === 'configuration',
  })
  const knowledgeQuery = useQuery({
    queryKey: ['ai-assistant', 'knowledge'],
    queryFn: aiAssistantApi.listKnowledge,
    enabled: section === 'knowledge',
  })
  const previewQuery = useQuery({
    queryKey: ['ai-assistant', 'knowledge-preview', selectedDocumentId],
    queryFn: () => aiAssistantApi.getKnowledgePreview(selectedDocumentId!),
    enabled: section === 'knowledge' && Boolean(selectedDocumentId),
  })
  const promptsQuery = useQuery({
    queryKey: ['ai-assistant', 'prompts'],
    queryFn: aiAssistantApi.listPrompts,
    enabled: section === 'prompts',
  })
  const conversationsQuery = useQuery({
    queryKey: ['ai-assistant', 'conversations', conversationFilters],
    queryFn: () =>
      aiAssistantApi.listConversations({
        ...conversationFilters,
        dateFrom: conversationFilters.dateFrom
          ? `${conversationFilters.dateFrom}T00:00:00.000Z`
          : undefined,
        dateTo: conversationFilters.dateTo
          ? `${conversationFilters.dateTo}T23:59:59.999Z`
          : undefined,
        channel: conversationFilters.channel || undefined,
        status: conversationFilters.status || undefined,
        language: conversationFilters.language || undefined,
        search: conversationFilters.search || undefined,
        failedOnly: conversationFilters.failedOnly || undefined,
      }),
    enabled: section === 'conversations',
  })
  const usageQuery = useQuery({
    queryKey: ['ai-assistant', 'usage'],
    queryFn: aiAssistantApi.getUsage,
    enabled: section === 'usage',
  })
  const whatsappQuery = useQuery({
    queryKey: ['ai-assistant', 'whatsapp'],
    queryFn: aiAssistantApi.getWhatsappStatus,
    enabled: section === 'whatsapp',
  })
  const conversationDetailQuery = useQuery({
    queryKey: ['ai-assistant', 'conversation', selectedConversationId],
    queryFn: () => aiAssistantApi.getConversation(selectedConversationId!),
    enabled: Boolean(selectedConversationId),
  })

  const configurationForm = configurationQuery.data
    ? configurationOverride ?? toConfigurationInput(configurationQuery.data)
    : null
  const metadataForm =
    metadataOverride?.documentId === selectedDocumentId
      ? metadataOverride.value
      : {
          title: previewQuery.data?.title ?? '',
          description: previewQuery.data?.description ?? '',
          category: previewQuery.data?.category ?? '',
          language: previewQuery.data?.language ?? 'en',
        }

  const invalidateAi = async () =>
    queryClient.invalidateQueries({ queryKey: ['ai-assistant'] })

  const configurationMutation = useMutation({
    mutationFn: (input: Partial<AiConfigurationInput>) =>
      aiAssistantApi.updateConfiguration(input),
    onSuccess: async (configuration) => {
      setConfigurationOverride(toConfigurationInput(configuration))
      toast.success(copy.saveSuccess)
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.saveFailed, { description: getApiErrorDetail(error) }),
  })
  const uploadMutation = useMutation({
    mutationFn: (form: FormData) => aiAssistantApi.uploadKnowledge(form),
    onSuccess: async () => {
      toast.success(copy.uploadSuccess)
      setFile(null)
      setUploadTitle('')
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.uploadFailed, { description: getApiErrorDetail(error) }),
  })
  const processMutation = useMutation({
    mutationFn: (id: string) => aiAssistantApi.processKnowledge(id),
    onSuccess: async () => {
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.loadFailed, { description: getApiErrorDetail(error) }),
  })
  const publishMutation = useMutation({
    mutationFn: (id: string) => aiAssistantApi.publishKnowledge(id),
    onSuccess: async () => {
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.loadFailed, { description: getApiErrorDetail(error) }),
  })
  const archiveMutation = useMutation({
    mutationFn: (id: string) => aiAssistantApi.archiveKnowledge(id),
    onSuccess: async () => {
      setSelectedDocumentId(null)
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.loadFailed, { description: getApiErrorDetail(error) }),
  })
  const metadataMutation = useMutation({
    mutationFn: ({
      id,
      ...input
    }: {
      id: string
      title: string
      description: string
      category: string
      language: string
    }) => aiAssistantApi.updateKnowledge(id, input),
    onSuccess: async () => {
      toast.success(copy.metadataSaved)
      await invalidateAi()
      if (selectedDocumentId) {
        await queryClient.invalidateQueries({
          queryKey: ['ai-assistant', 'knowledge-preview', selectedDocumentId],
        })
      }
    },
    onError: (error) => toast.error(copy.loadFailed, { description: getApiErrorDetail(error) }),
  })
  const promptMutation = useMutation({
    mutationFn: async () => {
      if (selectedPromptId) {
        return aiAssistantApi.updatePrompt(selectedPromptId, promptContent)
      }
      return aiAssistantApi.createPrompt({
        promptName,
        content: promptContent,
        language: promptLanguage,
      })
    },
    onSuccess: async (prompt) => {
      setSelectedPromptId(prompt.id)
      toast.success(copy.promptSuccess)
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.promptFailed, { description: getApiErrorDetail(error) }),
  })
  const publishPromptMutation = useMutation({
    mutationFn: (id: string) => aiAssistantApi.publishPrompt(id),
    onSuccess: async () => {
      toast.success(copy.promptSuccess)
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.promptFailed, { description: getApiErrorDetail(error) }),
  })
  const rollbackPromptMutation = useMutation({
    mutationFn: (id: string) => aiAssistantApi.rollbackPrompt(id),
    onSuccess: async (prompt) => {
      setSelectedPromptId(prompt.id)
      setPromptName(prompt.promptName)
      setPromptLanguage(prompt.language)
      setPromptContent(prompt.content)
      toast.success(copy.promptSuccess)
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.promptFailed, { description: getApiErrorDetail(error) }),
  })
  const whatsappRetryMutation = useMutation({
    mutationFn: (id: string) => aiAssistantApi.retryWhatsappEvent(id),
    onSuccess: async () => {
      toast.success(copy.retrySuccess)
      await invalidateAi()
    },
    onError: (error) => toast.error(copy.retryFailed, { description: getApiErrorDetail(error) }),
  })

  const currentSectionQuery = useMemo(() => {
    switch (section) {
      case 'overview':
        return overviewQuery
      case 'configuration':
        return configurationQuery
      case 'knowledge':
        return knowledgeQuery
      case 'prompts':
        return promptsQuery
      case 'conversations':
        return conversationsQuery
      case 'usage':
        return usageQuery
      case 'whatsapp':
        return whatsappQuery
    }
  }, [
    section,
    overviewQuery,
    configurationQuery,
    knowledgeQuery,
    promptsQuery,
    conversationsQuery,
    usageQuery,
    whatsappQuery,
  ])

  const retryCurrentSection = () => {
    void currentSectionQuery.refetch()
  }

  const submitUpload = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!file) {
      toast.error(copy.fileRequired)
      return
    }
    const form = new FormData()
    form.append('file', file)
    if (uploadTitle.trim()) form.append('title', uploadTitle.trim())
    form.append('category', uploadCategory.trim() || 'general')
    form.append('language', uploadLanguage)
    uploadMutation.mutate(form)
  }

  const submitPrompt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    promptMutation.mutate()
  }

  return (
    <div className="page-stack ai-assistant-page" dir={direction}>
      <div className="page-intro ai-page-intro">
        <div>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={retryCurrentSection}
          disabled={currentSectionQuery.isFetching}
        >
          <RefreshCw
            aria-hidden="true"
            className={currentSectionQuery.isFetching ? 'is-spinning' : ''}
            size={16}
          />
          {copy.retry}
        </Button>
      </div>

      <nav className="ai-tabs" aria-label={copy.title}>
        {sectionNames.map((name) => (
          <button
            aria-current={section === name ? 'page' : undefined}
            className={section === name ? 'is-selected' : ''}
            key={name}
            onClick={() => setSection(name)}
            type="button"
          >
            {copy[name]}
          </button>
        ))}
      </nav>

      <SectionLoading
        loading={currentSectionQuery.isPending}
        failed={currentSectionQuery.isError}
        error={currentSectionQuery.error}
        label={
          currentSectionQuery.isPending ? copy.loading : copy.loadFailed
        }
        retryLabel={copy.retry}
        onRetry={retryCurrentSection}
      />

      {section === 'overview' && overviewQuery.data && (
        <section className="ai-section-stack">
          <div className="ai-status-panel">
            <div className="ai-status-heading">
              <span className="ai-status-logo">
                <Bot aria-hidden="true" size={22} />
              </span>
              <div>
                <h2>{copy.title}</h2>
                <p>{copy.subtitle}</p>
              </div>
            </div>
            <div className="ai-status-facts">
              <span className={overviewQuery.data.enabled ? 'is-on' : 'is-off'}>
                {overviewQuery.data.enabled ? copy.enabled : copy.disabled}
              </span>
              <span
                className={
                  overviewQuery.data.providerConfigured ? 'is-on' : 'is-off'
                }
              >
                {overviewQuery.data.providerConfigured
                  ? copy.credentialConfigured
                  : copy.providerNotConnected}
              </span>
            </div>
          </div>
          <div className="ai-metric-grid">
            <MetricCard
              icon={MessageSquareText}
              label={copy.totalConversations}
              value={overviewQuery.data.totalConversations}
            />
            <MetricCard
              icon={Smartphone}
              label={copy.inAppConversations}
              value={overviewQuery.data.inAppConversations}
            />
            <MetricCard
              icon={Send}
              label={copy.whatsappConversations}
              value={overviewQuery.data.whatsappConversations}
            />
            <MetricCard
              icon={Activity}
              label={copy.totalMessages}
              value={overviewQuery.data.totalMessages}
            />
            <MetricCard
              icon={X}
              label={copy.failedRequests}
              value={overviewQuery.data.failedRequests}
            />
            <MetricCard
              icon={Sparkles}
              label={copy.tokenUsage}
              value={overviewQuery.data.totalTokens.toLocaleString(locale)}
            />
            <MetricCard
              icon={BookOpen}
              label={copy.knowledgeDocuments}
              value={overviewQuery.data.knowledgeDocuments}
            />
            <MetricCard
              icon={CheckCircle2}
              label={copy.publishedDocuments}
              value={overviewQuery.data.publishedDocuments}
            />
          </div>
        </section>
      )}

      {section === 'configuration' && (
        <ConfigurationSection
          config={configurationQuery.data}
          form={configurationForm}
          copy={copy}
          isSaving={configurationMutation.isPending}
          onChange={setConfigurationOverride}
          onSave={() => {
            if (configurationForm) {
              configurationMutation.mutate(configurationForm)
            }
          }}
        />
      )}

      {section === 'knowledge' && (
        <KnowledgeSection
          copy={copy}
          documents={knowledgeQuery.data ?? []}
          selectedDocumentId={selectedDocumentId}
          preview={previewQuery.data}
          previewLoading={previewQuery.isPending}
          file={file}
          uploadTitle={uploadTitle}
          uploadCategory={uploadCategory}
          uploadLanguage={uploadLanguage}
          metadata={metadataForm}
          isUploading={uploadMutation.isPending}
          isProcessing={processMutation.isPending}
          isPublishing={publishMutation.isPending}
          isArchiving={archiveMutation.isPending}
          onFileChange={setFile}
          onTitleChange={setUploadTitle}
          onCategoryChange={setUploadCategory}
          onLanguageChange={setUploadLanguage}
          onMetadataChange={(value) => {
            if (selectedDocumentId) {
              setMetadataOverride({ documentId: selectedDocumentId, value })
            }
          }}
          onUpload={submitUpload}
          onPreview={(id) => {
            setMetadataOverride(null)
            setSelectedDocumentId(id)
          }}
          onProcess={(id) => processMutation.mutate(id)}
          onPublish={(id) => publishMutation.mutate(id)}
          onArchive={(id) => archiveMutation.mutate(id)}
          onSaveMetadata={() => {
            if (selectedDocumentId) {
              metadataMutation.mutate({
                id: selectedDocumentId,
                ...metadataForm,
              })
            }
          }}
        />
      )}

      {section === 'prompts' && (
        <PromptsSection
          copy={copy}
          prompts={promptsQuery.data ?? []}
          promptName={promptName}
          language={promptLanguage}
          content={promptContent}
          selectedPromptId={selectedPromptId}
          saving={promptMutation.isPending}
          onNameChange={setPromptName}
          onLanguageChange={setPromptLanguage}
          onContentChange={setPromptContent}
          onSubmit={submitPrompt}
          onNew={() => {
            setSelectedPromptId(null)
            setPromptName('system')
            setPromptContent('')
          }}
          onEdit={(prompt) => {
            setSelectedPromptId(prompt.id)
            setPromptName(prompt.promptName)
            setPromptLanguage(prompt.language)
            setPromptContent(prompt.content)
          }}
          onPublish={(id) => publishPromptMutation.mutate(id)}
          onRollback={(id) => rollbackPromptMutation.mutate(id)}
        />
      )}

      {section === 'conversations' && (
        <ConversationsSection
          copy={copy}
          conversations={conversationsQuery.data ?? []}
          filters={conversationFilters}
          detail={
            conversationDetailQuery.data ??
            null
          }
          onFiltersChange={setConversationFilters}
          onView={setSelectedConversationId}
          onCloseDetail={() => setSelectedConversationId(null)}
        />
      )}

      {section === 'usage' && usageQuery.data && (
        <UsageSection copy={copy} usage={usageQuery.data} locale={locale} />
      )}

      {section === 'whatsapp' && whatsappQuery.data && (
        <WhatsappSection
          copy={copy}
          status={whatsappQuery.data}
          retrying={whatsappRetryMutation.isPending}
          onRetry={(id) => whatsappRetryMutation.mutate(id)}
        />
      )}
    </div>
  )
}

function ConfigurationSection({
  config,
  form,
  copy,
  isSaving,
  onChange,
  onSave,
}: {
  config: AiConfiguration | undefined
  form: AiConfigurationInput | null
  copy: (typeof aiAssistantMessages)['en']
  isSaving: boolean
  onChange: (value: AiConfigurationInput | null) => void
  onSave: () => void
}) {
  if (!config || !form) return null
  const set = <Key extends keyof AiConfigurationInput>(
    key: Key,
    value: AiConfigurationInput[Key],
  ) => onChange({ ...form, [key]: value })

  return (
    <Card className="panel ai-panel">
      <div className="ai-panel-heading">
        <div>
          <h2><Settings2 aria-hidden="true" size={19} />{copy.configuration}</h2>
          <p>{copy.configurationWarning}</p>
        </div>
      </div>
      <div className="ai-credential-row">
        <span>
          {copy.provider}: {config.generationCredentialConfigured
            ? copy.credentialConfigured
            : copy.credentialMissing}
        </span>
        <span>
          {copy.embeddingProvider}: {config.embeddingCredentialConfigured
            ? copy.credentialConfigured
            : copy.credentialMissing}
        </span>
      </div>
      <form
        className="ai-form-grid"
        onSubmit={(event) => {
          event.preventDefault()
          onSave()
        }}
      >
        <label className="ai-field ai-field--check">
          <input
            checked={form.aiEnabled}
            onChange={(event) => set('aiEnabled', event.currentTarget.checked)}
            type="checkbox"
          />
          <span>{copy.enabled}</span>
        </label>
        <label className="ai-field ai-field--check">
          <input
            checked={form.whatsappEnabled}
            onChange={(event) =>
              set('whatsappEnabled', event.currentTarget.checked)
            }
            type="checkbox"
          />
          <span>{copy.whatsappEnabled}</span>
        </label>
        <label className="ai-field">
          <span>{copy.provider}</span>
          <input
            maxLength={80}
            value={form.generationProvider ?? ''}
            onChange={(event) =>
              set('generationProvider', event.currentTarget.value || null)
            }
          />
        </label>
        <label className="ai-field">
          <span>{copy.generationModel}</span>
          <input
            maxLength={120}
            value={form.generationModel ?? ''}
            onChange={(event) =>
              set('generationModel', event.currentTarget.value || null)
            }
          />
        </label>
        <label className="ai-field">
          <span>{copy.embeddingProvider}</span>
          <input
            maxLength={80}
            value={form.embeddingProvider ?? ''}
            onChange={(event) =>
              set('embeddingProvider', event.currentTarget.value || null)
            }
          />
        </label>
        <label className="ai-field">
          <span>{copy.embeddingModel}</span>
          <input
            maxLength={120}
            value={form.embeddingModel ?? ''}
            onChange={(event) =>
              set('embeddingModel', event.currentTarget.value || null)
            }
          />
        </label>
        <label className="ai-field">
          <span>{copy.defaultLanguage}</span>
          <select
            value={form.defaultLanguage}
            onChange={(event) =>
              set('defaultLanguage', event.currentTarget.value as 'en' | 'ar' | 'de')
            }
          >
            <option value="en">{copy.en}</option>
            <option value="ar">{copy.ar}</option>
            <option value="de">{copy.de}</option>
          </select>
        </label>
        <NumberField
          label={copy.maxTokens}
          min={1}
          max={8192}
          value={form.maxOutputTokens}
          onChange={(value) => set('maxOutputTokens', value)}
        />
        <NumberField
          label={copy.topK}
          min={1}
          max={20}
          value={form.ragTopK}
          onChange={(value) => set('ragTopK', value)}
        />
        <NumberField
          label={copy.threshold}
          min={0}
          max={1}
          step={0.05}
          value={form.similarityThreshold}
          onChange={(value) => set('similarityThreshold', value)}
        />
        <NumberField
          label={copy.maxMessageLength}
          min={1}
          max={4000}
          value={form.maxMessageLength}
          onChange={(value) => set('maxMessageLength', value)}
        />
        <NumberField
          label={copy.requestLimit}
          min={1}
          max={1000}
          value={form.maxRequestsPerUser}
          onChange={(value) => set('maxRequestsPerUser', value)}
        />
        <label className="ai-field">
          <span>{copy.academyNumber}</span>
          <input
            maxLength={32}
            value={form.academyWhatsappNumber ?? ''}
            onChange={(event) =>
              set('academyWhatsappNumber', event.currentTarget.value || null)
            }
          />
        </label>
        <div className="ai-form-actions">
          <Button type="submit" disabled={isSaving}>
            <CheckCircle2 aria-hidden="true" size={16} />
            {copy.save}
          </Button>
        </div>
      </form>
    </Card>
  )
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}) {
  return (
    <label className="ai-field">
      <span>{label}</span>
      <input
        max={max}
        min={min}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        step={step ?? 1}
        type="number"
        value={value}
      />
    </label>
  )
}

function KnowledgeSection({
  copy,
  documents,
  selectedDocumentId,
  preview,
  previewLoading,
  file,
  uploadTitle,
  uploadCategory,
  uploadLanguage,
  metadata,
  isUploading,
  isProcessing,
  isPublishing,
  isArchiving,
  onFileChange,
  onTitleChange,
  onCategoryChange,
  onLanguageChange,
  onMetadataChange,
  onUpload,
  onPreview,
  onProcess,
  onPublish,
  onArchive,
  onSaveMetadata,
}: {
  copy: (typeof aiAssistantMessages)['en']
  documents: AiKnowledgeDocument[]
  selectedDocumentId: string | null
  preview: AiKnowledgePreview | undefined
  previewLoading: boolean
  file: File | null
  uploadTitle: string
  uploadCategory: string
  uploadLanguage: 'en' | 'ar' | 'de'
  metadata: { title: string; description: string; category: string; language: 'en' | 'ar' | 'de' }
  isUploading: boolean
  isProcessing: boolean
  isPublishing: boolean
  isArchiving: boolean
  onFileChange: (file: File | null) => void
  onTitleChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onLanguageChange: (value: 'en' | 'ar' | 'de') => void
  onMetadataChange: (value: typeof metadata) => void
  onUpload: (event: FormEvent<HTMLFormElement>) => void
  onPreview: (id: string | null) => void
  onProcess: (id: string) => void
  onPublish: (id: string) => void
  onArchive: (id: string) => void
  onSaveMetadata: () => void
}) {
  return (
    <div className="ai-section-stack">
      <Card className="panel ai-panel">
        <div className="ai-panel-heading">
          <div>
            <h2><Upload aria-hidden="true" size={19} />{copy.uploadDocument}</h2>
            <p>{copy.notIndexed}</p>
          </div>
        </div>
        <form className="ai-form-grid" onSubmit={onUpload}>
          <label className="ai-field">
            <span>{copy.titleLabel}</span>
            <input
              maxLength={200}
              onChange={(event) => onTitleChange(event.currentTarget.value)}
              value={uploadTitle}
            />
          </label>
          <label className="ai-field">
            <span>{copy.category}</span>
            <input
              maxLength={100}
              onChange={(event) => onCategoryChange(event.currentTarget.value)}
              value={uploadCategory}
            />
          </label>
          <label className="ai-field">
            <span>{copy.language}</span>
            <select
              onChange={(event) =>
                onLanguageChange(event.currentTarget.value as 'en' | 'ar' | 'de')
              }
              value={uploadLanguage}
            >
              <option value="en">{copy.en}</option>
              <option value="ar">{copy.ar}</option>
              <option value="de">{copy.de}</option>
            </select>
          </label>
          <label className="ai-field ai-field--file">
            <span>{copy.chooseFile}</span>
            <input
              accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
              onChange={(event) =>
                onFileChange(event.currentTarget.files?.[0] ?? null)
              }
              key={file ? `${file.name}-${file.size}` : 'empty'}
              type="file"
            />
            {file && <small>{file.name}</small>}
          </label>
          <div className="ai-form-actions">
            <Button type="submit" disabled={isUploading}>
              <Upload aria-hidden="true" size={16} />
              {copy.upload}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="panel ai-panel">
        <div className="ai-panel-heading">
          <div>
            <h2><BookOpen aria-hidden="true" size={19} />{copy.knowledge}</h2>
          </div>
        </div>
        {documents.length === 0 ? (
          <p className="ai-empty-state">{copy.noDocuments}</p>
        ) : (
          <div className="ai-table-wrap">
            <table className="ai-table">
              <thead>
                <tr>
                  <th>{copy.titleLabel}</th>
                  <th>{copy.category}</th>
                  <th>{copy.language}</th>
                  <th>{copy.processingStatus}</th>
                  <th>{copy.actions}</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((document) => (
                  <tr key={document.id}>
                    <td>
                      <strong>{document.title}</strong>
                      <small>{document.originalFileName}</small>
                    </td>
                    <td>{document.category}</td>
                    <td>{document.language.toUpperCase()}</td>
                    <td><StatusBadge copy={copy} value={document.processingStatus} /></td>
                    <td>
                      <div className="ai-row-actions">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => onPreview(document.id)}
                        >
                          {copy.preview}
                        </Button>
                        {document.processingStatus !== 'ARCHIVED' &&
                          document.processingStatus !== 'PUBLISHED' && (
                            <Button
                              type="button"
                              variant="secondary"
                              disabled={isProcessing}
                              onClick={() => onProcess(document.id)}
                            >
                              {copy.process}
                            </Button>
                          )}
                        {document.processingStatus === 'INDEXED' && (
                          <Button
                            type="button"
                            disabled={isPublishing}
                            onClick={() => onPublish(document.id)}
                          >
                            {copy.publish}
                          </Button>
                        )}
                        {document.processingStatus !== 'ARCHIVED' && (
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={isArchiving}
                            onClick={() => onArchive(document.id)}
                          >
                            {copy.archive}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selectedDocumentId && (
        <Card className="panel ai-panel ai-preview-panel">
          <div className="ai-panel-heading">
            <div>
              <h2><FileText aria-hidden="true" size={19} />{copy.preview}</h2>
            </div>
            <button
              aria-label={copy.close}
              className="icon-button"
              onClick={() => onPreview(null)}
              type="button"
            >
              <X size={17} />
            </button>
          </div>
          {previewLoading && <p className="ai-inline-state">{copy.loading}</p>}
          {preview && (
            <>
              <div className="ai-form-grid">
                <label className="ai-field">
                  <span>{copy.titleLabel}</span>
                  <input
                    value={metadata.title}
                    onChange={(event) =>
                      onMetadataChange({ ...metadata, title: event.currentTarget.value })
                    }
                  />
                </label>
                <label className="ai-field">
                  <span>{copy.category}</span>
                  <input
                    value={metadata.category}
                    onChange={(event) =>
                      onMetadataChange({ ...metadata, category: event.currentTarget.value })
                    }
                  />
                </label>
                <label className="ai-field">
                  <span>{copy.language}</span>
                  <select
                    value={metadata.language}
                    onChange={(event) =>
                      onMetadataChange({
                        ...metadata,
                        language: event.currentTarget.value as 'en' | 'ar' | 'de',
                      })
                    }
                  >
                    <option value="en">{copy.en}</option>
                    <option value="ar">{copy.ar}</option>
                    <option value="de">{copy.de}</option>
                  </select>
                </label>
                <label className="ai-field ai-field--wide">
                  <span>{copy.descriptionLabel}</span>
                  <textarea
                    rows={2}
                    value={metadata.description}
                    onChange={(event) =>
                      onMetadataChange({
                        ...metadata,
                        description: event.currentTarget.value,
                      })
                    }
                  />
                </label>
                <div className="ai-form-actions">
                  <Button type="button" onClick={onSaveMetadata}>
                    {copy.saveMetadata}
                  </Button>
                </div>
              </div>
              <div className="ai-preview-content">
                <div>
                  <h3>{copy.extractedText}</h3>
                  <pre>{preview.extractedText || '—'}</pre>
                </div>
                <div>
                  <h3>{copy.chunks} ({preview.chunks.length})</h3>
                  {preview.chunks.map((chunk) => (
                    <pre key={chunk.id}>{chunk.chunkContent}</pre>
                  ))}
                </div>
              </div>
            </>
          )}
        </Card>
      )}
    </div>
  )
}

function PromptsSection({
  copy,
  prompts,
  promptName,
  language,
  content,
  selectedPromptId,
  saving,
  onNameChange,
  onLanguageChange,
  onContentChange,
  onSubmit,
  onNew,
  onEdit,
  onPublish,
  onRollback,
}: {
  copy: (typeof aiAssistantMessages)['en']
  prompts: AiPromptVersion[]
  promptName: string
  language: 'en' | 'ar' | 'de'
  content: string
  selectedPromptId: string | null
  saving: boolean
  onNameChange: (value: string) => void
  onLanguageChange: (value: 'en' | 'ar' | 'de') => void
  onContentChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onNew: () => void
  onEdit: (prompt: AiPromptVersion) => void
  onPublish: (id: string) => void
  onRollback: (id: string) => void
}) {
  return (
    <div className="ai-section-stack">
      <Card className="panel ai-panel">
        <div className="ai-panel-heading">
          <div>
            <h2><WandSparkles aria-hidden="true" size={19} />{copy.newPrompt}</h2>
          </div>
          {selectedPromptId && (
            <Button type="button" variant="secondary" onClick={onNew}>
              {copy.newPrompt}
            </Button>
          )}
        </div>
        <form className="ai-form-grid" onSubmit={onSubmit}>
          <label className="ai-field">
            <span>{copy.promptName}</span>
            <input
              maxLength={100}
              onChange={(event) => onNameChange(event.currentTarget.value)}
              readOnly={Boolean(selectedPromptId)}
              required
              value={promptName}
            />
          </label>
          <label className="ai-field">
            <span>{copy.language}</span>
            <select
              disabled={Boolean(selectedPromptId)}
              onChange={(event) =>
                onLanguageChange(event.currentTarget.value as 'en' | 'ar' | 'de')
              }
              value={language}
            >
              <option value="en">{copy.en}</option>
              <option value="ar">{copy.ar}</option>
              <option value="de">{copy.de}</option>
            </select>
          </label>
          <label className="ai-field ai-field--wide">
            <span>{copy.promptContent}</span>
            <textarea
              maxLength={20000}
              onChange={(event) => onContentChange(event.currentTarget.value)}
              required
              rows={8}
              value={content}
            />
          </label>
          <div className="ai-form-actions">
            <Button type="submit" disabled={saving}>
              {selectedPromptId ? copy.saveDraft : copy.createDraft}
            </Button>
          </div>
        </form>
      </Card>
      <Card className="panel ai-panel">
        <div className="ai-panel-heading">
          <div><h2>{copy.prompts}</h2></div>
        </div>
        {prompts.length === 0 ? (
          <p className="ai-empty-state">{copy.noPrompts}</p>
        ) : (
          <div className="ai-prompt-list">
            {prompts.map((prompt) => (
              <article className="ai-prompt-card" key={prompt.id}>
                <div className="ai-prompt-copy">
                  <strong>{prompt.promptName}</strong>
                  <span>
                    {copy.version} {prompt.version} · {prompt.language.toUpperCase()}
                  </span>
                  <StatusBadge copy={copy} value={prompt.status} />
                </div>
                <p>{prompt.content}</p>
                <div className="ai-row-actions">
                  {prompt.status === 'DRAFT' ? (
                    <>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => onEdit(prompt)}
                      >
                        {copy.saveDraft}
                      </Button>
                      <Button type="button" onClick={() => onPublish(prompt.id)}>
                        {copy.publishPrompt}
                      </Button>
                    </>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => onRollback(prompt.id)}
                    >
                      {copy.rollback}
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function ConversationsSection({
  copy,
  conversations,
  filters,
  detail,
  onFiltersChange,
  onView,
  onCloseDetail,
}: {
  copy: (typeof aiAssistantMessages)['en']
  conversations: AiConversation[]
  filters: {
    channel: string
    status: string
    language: string
    dateFrom: string
    dateTo: string
    search: string
    failedOnly: boolean
  }
  detail: AiConversationDetail | null
  onFiltersChange: (value: typeof filters) => void
  onView: (id: string) => void
  onCloseDetail: () => void
}) {
  return (
    <Card className="panel ai-panel">
      <div className="ai-panel-heading">
        <div>
          <h2><MessageSquareText aria-hidden="true" size={19} />{copy.conversations}</h2>
          <p>{copy.conversationMonitoringNote}</p>
        </div>
      </div>
      <div className="ai-filter-grid">
        <label className="ai-field">
          <span>{copy.channel}</span>
          <select
            value={filters.channel}
            onChange={(event) =>
              onFiltersChange({ ...filters, channel: event.currentTarget.value })
            }
          >
            <option value="">{copy.allChannels}</option>
            <option value="IN_APP">{copy.inApp}</option>
            <option value="WHATSAPP">{copy.whatsapp}</option>
          </select>
        </label>
        <label className="ai-field">
          <span>{copy.status}</span>
          <select
            value={filters.status}
            onChange={(event) =>
              onFiltersChange({ ...filters, status: event.currentTarget.value })
            }
          >
            <option value="">{copy.language}</option>
            <option value="ACTIVE">{copy.active}</option>
            <option value="ARCHIVED">{copy.archived}</option>
            <option value="CLOSED">{copy.closed}</option>
          </select>
        </label>
        <label className="ai-field">
          <span>{copy.language}</span>
          <select
            value={filters.language}
            onChange={(event) =>
              onFiltersChange({ ...filters, language: event.currentTarget.value })
            }
          >
            <option value="">{copy.allStatuses}</option>
            <option value="en">{copy.en}</option>
            <option value="ar">{copy.ar}</option>
            <option value="de">{copy.de}</option>
          </select>
        </label>
        <label className="ai-field">
          <span>{copy.dateFrom}</span>
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(event) =>
              onFiltersChange({ ...filters, dateFrom: event.currentTarget.value })
            }
          />
        </label>
        <label className="ai-field">
          <span>{copy.dateTo}</span>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(event) =>
              onFiltersChange({ ...filters, dateTo: event.currentTarget.value })
            }
          />
        </label>
        <label className="ai-field ai-field--wide">
          <span>{copy.searchIdentity}</span>
          <input
            value={filters.search}
            onChange={(event) =>
              onFiltersChange({ ...filters, search: event.currentTarget.value })
            }
          />
        </label>
        <label className="ai-field ai-field--check">
          <input
            checked={filters.failedOnly}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                failedOnly: event.currentTarget.checked,
              })
            }
            type="checkbox"
          />
          <span>{copy.failedOnly}</span>
        </label>
      </div>
      {conversations.length === 0 ? (
        <p className="ai-empty-state">{copy.noConversations}</p>
      ) : (
        <div className="ai-table-wrap">
          <table className="ai-table">
            <thead>
              <tr>
                <th>{copy.conversationTitle}</th>
                <th>{copy.channel}</th>
                <th>{copy.language}</th>
                <th>{copy.userReference}</th>
                <th>{copy.status}</th>
                <th>{copy.actions}</th>
              </tr>
            </thead>
            <tbody>
              {conversations.map((conversation) => (
                <tr key={conversation.id}>
                  <td>{conversation.title ?? copy.conversationTitle}</td>
                  <td>
                    {conversation.channel === 'IN_APP'
                      ? copy.inApp
                      : copy.whatsapp}
                  </td>
                  <td>{conversation.language.toUpperCase()}</td>
                  <td>
                    {conversation.channel === 'WHATSAPP'
                      ? conversation.externalIdentifier ?? '—'
                      : conversation.userId ??
                      conversation.externalIdentifier ??
                      '—'}
                  </td>
                  <td><StatusBadge copy={copy} value={conversation.status} /></td>
                  <td>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => onView(conversation.id)}
                    >
                      {copy.viewMessages}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {detail && (
        <div className="ai-dialog-backdrop" role="presentation">
          <section
            aria-labelledby="ai-conversation-dialog-title"
            aria-modal="true"
            className="ai-dialog"
            role="dialog"
          >
            <header>
              <div>
                <p>{detail.conversation.channel}</p>
                <h2 id="ai-conversation-dialog-title">
                  {detail.conversation.title ?? copy.conversationTitle}
                </h2>
              </div>
              <button
                aria-label={copy.close}
                className="icon-button"
                onClick={onCloseDetail}
                type="button"
              >
                <X size={18} />
              </button>
            </header>
            <div className="ai-dialog-messages">
              {detail.messages.map((message) => (
                <article className="ai-message-record" key={message.id}>
                  <div>
                    <strong>
                      {message.senderType === 'USER' ? copy.user : copy.assistant}
                    </strong>
                    <StatusBadge copy={copy} value={message.status} />
                    <time>{new Date(message.createdAt).toLocaleString()}</time>
                  </div>
                  <p>
                    {message.content ||
                      (typeof message.metadata?.errorCode === 'string'
                        ? message.metadata.errorCode
                        : '—')}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </Card>
  )
}

function UsageSection({
  copy,
  usage,
  locale,
}: {
  copy: (typeof aiAssistantMessages)['en']
  usage: {
    requestCount: number
    failedRequests: number
    inputTokens: number
    outputTokens: number
    averageDurationMs: number
    daily: { date: string; requests: string; tokens: string }[]
  }
  locale: string
}) {
  return (
    <div className="ai-section-stack">
      <div className="ai-metric-grid">
        <MetricCard icon={Activity} label={copy.requestCount} value={usage.requestCount} />
        <MetricCard icon={X} label={copy.failedRequests} value={usage.failedRequests} />
        <MetricCard icon={Sparkles} label={copy.inputTokens} value={usage.inputTokens.toLocaleString(locale)} />
        <MetricCard icon={Sparkles} label={copy.outputTokens} value={usage.outputTokens.toLocaleString(locale)} />
        <MetricCard icon={Clock3} label={copy.averageDuration} value={Math.round(usage.averageDurationMs)} />
      </div>
      <Card className="panel ai-panel">
        <div className="ai-panel-heading"><h2>{copy.dailyUsage}</h2></div>
        {usage.daily.length === 0 ? (
          <p className="ai-empty-state">{copy.noUsage}</p>
        ) : (
          <div className="ai-table-wrap">
            <table className="ai-table">
              <thead>
                <tr><th>{copy.date}</th><th>{copy.requestCount}</th><th>{copy.tokenUsage}</th></tr>
              </thead>
              <tbody>
                {usage.daily.map((day) => (
                  <tr key={day.date}>
                    <td>{new Date(day.date).toLocaleDateString(locale)}</td>
                    <td>{Number(day.requests).toLocaleString(locale)}</td>
                    <td>{Number(day.tokens).toLocaleString(locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

function WhatsappSection({
  copy,
  status,
  retrying,
  onRetry,
}: {
  copy: (typeof aiAssistantMessages)['en']
  status: AiWhatsappStatus
  retrying: boolean
  onRetry: (id: string) => void
}) {
  const facts = [
    [copy.enabled, status.enabled ? copy.enabled : copy.disabled],
    [copy.whatsappConnection, status.configured ? copy.credentialConfigured : copy.credentialMissing],
    [copy.phoneNumberId, status.phoneNumberId ?? '—'],
    [copy.businessAccountId, status.businessAccountId ?? '—'],
    [copy.webhook, status.webhookConfigured ? copy.credentialConfigured : copy.credentialMissing],
    [copy.receivedEvents, status.receivedEvents.toLocaleString()],
    [copy.processedEvents, status.processedEvents.toLocaleString()],
    [copy.failedEvents, status.failedEvents.toLocaleString()],
  ]
  return (
    <div className="ai-section-stack">
      <Card className="panel ai-panel">
        <div className="ai-panel-heading">
          <div>
            <h2><Send aria-hidden="true" size={19} />{copy.whatsapp}</h2>
            <p>{copy.configurationWarning}</p>
          </div>
        </div>
        <dl className="ai-facts-grid">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {status.lastEvent && (
          <div className="ai-last-event">
            <div>
              <span>{copy.lastEvent}</span>
              <strong>{status.lastEvent.eventType}</strong>
              <time>{new Date(status.lastEvent.receivedAt).toLocaleString()}</time>
              <StatusBadge copy={copy} value={status.lastEvent.status} />
              {status.lastEvent.errorCode && (
                <code>{status.lastEvent.errorCode}</code>
              )}
            </div>
            {status.lastEvent.status === 'FAILED' && (
              <Button
                type="button"
                disabled={retrying}
                onClick={() => onRetry(status.lastEvent!.id)}
              >
                {copy.retryEvent}
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
