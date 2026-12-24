import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Eye,
  ImagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { getApiErrorDetail } from '../../../i18n/api-errors'
import { eventCoveragesApi, eventMediaApi, eventsApi } from '../api/events.api'
import type {
  Event,
  EventCoverage,
  EventCoverageInput,
  EventInput,
  EventLanguage,
  EventListType,
  EventLocalizedContent,
  EventStatus,
} from '../types'
import { useLocale } from '../../../i18n/use-locale'
import type { Area } from '../../../app/areas'
import { eventMessages } from '../../../i18n/messages'
import { EventImage } from './event-image'

const languageCodes: EventLanguage[] = ['en', 'ar', 'de']
const pageSize = 20
const supportedImageTypes = ['image/jpeg', 'image/png', 'image/webp']
const supportedVideoTypes = ['video/mp4', 'video/quicktime', 'video/webm']
const maxImageSize = 20 * 1024 * 1024
const maxVideoSize = 100 * 1024 * 1024

type EventForm = {
  title: EventLocalizedContent
  shortDescription: EventLocalizedContent
  description: EventLocalizedContent
  coverImage: string
  category: string
  startAt: string
  endAt: string
  location: EventLocalizedContent
  registrationUrl: string
  visibleOnWebsite: boolean
  visibleOnMobile: boolean
  additionalInfo: EventLocalizedContent
}

type CoverageForm = {
  eventId: string
  title: EventLocalizedContent
  description: EventLocalizedContent
}

type EditorState =
  | { kind: 'event'; mode: 'view' | 'edit'; event: Event | null }
  | { kind: 'coverage'; mode: 'view' | 'edit'; coverage: EventCoverage | null }

function emptyLocalized(): EventLocalizedContent {
  return { en: '', ar: '', de: '' }
}

function emptyEventForm(area: Area): EventForm {
  return {
    title: emptyLocalized(),
    shortDescription: emptyLocalized(),
    description: emptyLocalized(),
    coverImage: '',
    category: '',
    startAt: '',
    endAt: '',
    location: emptyLocalized(),
    registrationUrl: '',
    visibleOnWebsite: area === 'website',
    visibleOnMobile: area === 'app',
    additionalInfo: emptyLocalized(),
  }
}

function toLocalDateTime(value: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function toEventForm(event: Event): EventForm {
  return {
    ...emptyEventForm('website'),
    title: { ...emptyLocalized(), ...event.title },
    shortDescription: { ...emptyLocalized(), ...event.shortDescription },
    description: { ...emptyLocalized(), ...event.description },
    coverImage: event.coverImage ?? '',
    category: event.category ?? '',
    startAt: toLocalDateTime(event.startAt),
    endAt: toLocalDateTime(event.endAt),
    location: { ...emptyLocalized(), ...(event.location ?? {}) },
    registrationUrl: event.registrationUrl ?? '',
    visibleOnWebsite:event.visibleOnWebsite??true,visibleOnMobile:event.visibleOnMobile??true,
    additionalInfo: { ...emptyLocalized(), ...(event.additionalInfo ?? {}) },
  }
}

function toCoverageForm(coverage: EventCoverage): CoverageForm {
  return {
    eventId: coverage.eventId ?? '',
    title: { ...emptyLocalized(), ...coverage.title },
    description: { ...emptyLocalized(), ...coverage.description },
  }
}

function localizedValue(content: EventLocalizedContent | null, locale: EventLanguage) {
  return content?.[locale]?.trim() || content?.en?.trim() || '—'
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function isLocalizedComplete(content: EventLocalizedContent) {
  return languageCodes.every((language) => Boolean(content[language].trim()))
}

function statusMessage(
  status: EventStatus,
  labels: { draft: string; published: string; archived: string },
) {
  return labels[status]
}

function FormModal({
  title,
  onClose,
  closeDisabled = false,
  children,
}: {
  title: string
  onClose: () => void
  closeDisabled?: boolean
  children: ReactNode
}) {
  const { locale } = useLocale()
  const labels = eventMessages[locale]
  return (
    <div className="events-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (!closeDisabled && event.target === event.currentTarget) onClose()
    }}>
      <section
        aria-labelledby="events-editor-title"
        aria-modal="true"
        className="events-editor"
        role="dialog"
      >
        <header className="events-editor-header">
          <h2 id="events-editor-title">{title}</h2>
          <button
            aria-label={labels.close}
            className="icon-button"
            disabled={closeDisabled}
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}

function LocalizedFields({
  label,
  value,
  onChange,
  readOnly = false,
  required = false,
  multiline = false,
}: {
  label: string
  value: EventLocalizedContent
  onChange: (language: EventLanguage, text: string) => void
  readOnly?: boolean
  required?: boolean
  multiline?: boolean
}) {
  const { locale } = useLocale()
  const labels = eventMessages[locale]
  const languageLabel = (language: EventLanguage) =>
    labels[
      language === 'en'
        ? 'languageEn'
        : language === 'ar'
          ? 'languageAr'
          : 'languageDe'
    ]

  return (
    <fieldset className="events-localized-fields">
      <legend>{label}</legend>
      {languageCodes.map((language) => (
        <label className="events-field" key={language}>
          <span>{languageLabel(language)}</span>
          {multiline ? (
            <textarea
              dir={language === 'ar' ? 'rtl' : 'ltr'}
              readOnly={readOnly}
              required={required}
              rows={3}
              value={value[language]}
              onChange={(event) => onChange(language, event.currentTarget.value)}
            />
          ) : (
            <input
              dir={language === 'ar' ? 'rtl' : 'ltr'}
              readOnly={readOnly}
              required={required}
              value={value[language]}
              onChange={(event) => onChange(language, event.currentTarget.value)}
            />
          )}
        </label>
      ))}
    </fieldset>
  )
}

export function EventsPage({ area }: { area: Area }) {
  const channel = area === 'app' ? 'mobile' : 'website'
  const { locale, messages } = useLocale()
  const labels = eventMessages[locale]
  const queryClient = useQueryClient()
  const [section, setSection] = useState<'events' | 'coverage'>('events')
  const [eventType, setEventType] = useState<EventListType>('all')
  const [eventStatus, setEventStatus] = useState<EventStatus | ''>('')
  const [coverageStatus, setCoverageStatus] = useState<EventStatus | ''>('')
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [coverageDetailsLoadingId, setCoverageDetailsLoadingId] = useState<string | null>(null)
  const [eventForm, setEventForm] = useState<EventForm>(() => emptyEventForm(area))
  const [coverageForm, setCoverageForm] = useState<CoverageForm>({
    eventId: '',
    title: emptyLocalized(),
    description: emptyLocalized(),
  })

  const eventsQuery = useQuery({
    queryKey: ['events', channel, page, pageSize, eventType, eventStatus, locale],
    queryFn: () =>
      eventsApi.list({
        page,
        limit: pageSize,
        type: eventType,
        status: eventStatus || undefined,
        lang: locale,
        channel,
      }),
    placeholderData: (previous) => previous,
  })
  const coveragesQuery = useQuery({
    queryKey: ['event-coverages', page, pageSize, coverageStatus],
    queryFn: () =>
      eventCoveragesApi.list({
        page,
        limit: pageSize,
        status: coverageStatus || undefined,
      }),
    enabled: section === 'coverage',
    placeholderData: (previous) => previous,
  })
  const eventOptionsQuery = useQuery({
    queryKey: ['events', 'options'],
    queryFn: () =>
      eventsApi.list({ page: 1, limit: 100, type: 'all', lang: locale }),
  })

  const eventMetricQueries = useQueries({
    queries: [
      { queryKey: ['events', channel, 'metric', 'all', locale], queryFn: () => eventsApi.list({ page: 1, limit: 1, lang: locale, channel }) },
      { queryKey: ['events', channel, 'metric', 'published', locale], queryFn: () => eventsApi.list({ page: 1, limit: 1, status: 'published', lang: locale, channel }) },
      { queryKey: ['events', channel, 'metric', 'upcoming', locale], queryFn: () => eventsApi.list({ page: 1, limit: 1, type: 'upcoming', lang: locale, channel }) },
      { queryKey: ['events', channel, 'metric', 'past', locale], queryFn: () => eventsApi.list({ page: 1, limit: 1, type: 'past', lang: locale, channel }) },
      { queryKey: ['events', channel, 'metric', 'draft', locale], queryFn: () => eventsApi.list({ page: 1, limit: 1, status: 'draft', lang: locale, channel }) },
    ],
  })
  const coverageMetricQueries = useQueries({
    queries: [
      { queryKey: ['event-coverages', 'metric', 'all'], queryFn: () => eventCoveragesApi.list({ page: 1, limit: 1 }) },
      { queryKey: ['event-coverages', 'metric', 'published'], queryFn: () => eventCoveragesApi.list({ page: 1, limit: 1, status: 'published' }) },
      { queryKey: ['event-coverages', 'metric', 'draft'], queryFn: () => eventCoveragesApi.list({ page: 1, limit: 1, status: 'draft' }) },
    ],
  })
  const eventOptions = eventOptionsQuery.data?.data ?? []
  const eventData = eventsQuery.data?.data ?? []
  const coverageData = coveragesQuery.data?.data ?? []
  const eventPagination = eventsQuery.data?.meta
  const coveragePagination = coveragesQuery.data?.meta

  // The same event can be in the app and on the website: a delete or unpublish then changes both.
  const isShared = (event: Event) => event.visibleOnWebsite !== false && event.visibleOnMobile !== false
  const other = area === 'app'
    ? { ar: 'الموقع', en: 'the website', de: 'auf der Website' }[locale]
    : { ar: 'التطبيق', en: 'the app', de: 'in der App' }[locale]
  const sharedNote = { ar: `ظاهر كمان في ${other}`, en: `Also shown on ${other}`, de: `Auch ${other} sichtbar` }[locale]
  const sharedWarning = { ar: `الحدث ده ظاهر كمان في ${other}، وهيختفي من الاتنين. لو عايز تشيله من هنا بس، افتح التعديل وشيل علامة الصح.`, en: `This event is also shown on ${other} and will disappear from both. To remove it only here, edit it and clear its checkbox.`, de: `Diese Veranstaltung ist auch ${other} sichtbar und verschwindet an beiden Stellen. Um sie nur hier zu entfernen, bearbeiten Sie sie und entfernen Sie das Häkchen.` }[locale]

  const invalidateModule = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['events'] }),
      queryClient.invalidateQueries({ queryKey: ['event-coverages'] }),
    ])
  }

  const coverUploadMutation = useMutation({
    mutationFn: eventMediaApi.upload,
    onSuccess: ({ mediaUrl }) => {
      setEventForm((current) => ({ ...current, coverImage: mediaUrl }))
    },
    onError: (error) => toast.error(labels.uploadFailed, { description: getApiErrorDetail(error) }),
  })

  const showError = (error: unknown) =>
    toast.error(labels.actionFailed, { description: getApiErrorDetail(error) })

  const saveEventMutation = useMutation({
    mutationFn: async ({ input, publish }: { input: EventInput; publish: boolean }) => {
      const current = editor?.kind === 'event' ? editor.event : null
      const saved = current
        ? await eventsApi.update(current.id, input)
        : await eventsApi.create(input)
      return publish ? eventsApi.publish(saved.id) : saved
    },
    onSuccess: async (_event, variables) => {
      await invalidateModule()
      closeEditor()
      toast.success(variables.publish ? labels.publishedSuccess : labels.eventSaved)
    },
    onError: (error) => toast.error(labels.saveFailed, { description: getApiErrorDetail(error) }),
  })
  const saveCoverageMutation = useMutation({
    mutationFn: async ({ input, publish }: { input: EventCoverageInput; publish: boolean }) => {
      const current = editor?.kind === 'coverage' ? editor.coverage : null
      const saved = current
        ? await eventCoveragesApi.update(current.id, input)
        : await eventCoveragesApi.create(input)
      return publish ? eventCoveragesApi.publish(saved.id) : saved
    },
    onSuccess: async (_coverage, variables) => {
      await invalidateModule()
      closeEditor()
      toast.success(variables.publish ? labels.publishedSuccess : labels.coverageSaved)
    },
    onError: (error) => toast.error(labels.saveFailed, { description: getApiErrorDetail(error) }),
  })
  const statusMutation = useMutation({
    mutationFn: async ({ kind, id, action }: { kind: 'event' | 'coverage'; id: string; action: 'publish' | 'unpublish' }) => {
      if (kind === 'event') {
        await eventsApi[action](id)
      } else {
        await eventCoveragesApi[action](id)
      }
    },
    onSuccess: async (_result, { action }) => {
      await invalidateModule()
      toast.success(action === 'publish' ? labels.publishedSuccess : labels.unpublishedSuccess)
    },
    onError: showError,
  })
  const deleteMutation = useMutation({
    mutationFn: ({ kind, id }: { kind: 'event' | 'coverage'; id: string }) =>
      kind === 'event' ? eventsApi.remove(id) : eventCoveragesApi.remove(id),
    onSuccess: async () => {
      await invalidateModule()
      toast.success(labels.deletedSuccess)
    },
    onError: showError,
  })
  const mediaUploadMutation = useMutation({
    mutationFn: async ({ coverageId, file }: { coverageId: string; file: File }) => {
      const uploaded = await eventMediaApi.upload(file)
      const mediaType = file.type.startsWith('video/') ? 'video' : 'image'
      const coverage = editor?.kind === 'coverage' ? editor.coverage : null
      return eventCoveragesApi.addMedia(coverageId, {
        mediaType,
        mediaUrl: uploaded.mediaUrl,
        thumbnailUrl: uploaded.thumbnailUrl,
        sortOrder: coverage?.media?.length ?? 0,
      })
    },
    onSuccess: async () => {
      await invalidateModule()
      if (editor?.kind === 'coverage' && editor.coverage) {
        const updated = await eventCoveragesApi.getById(editor.coverage.id)
        setEditor({ ...editor, coverage: updated })
      }
    },
    onError: (error) => toast.error(labels.uploadFailed, { description: getApiErrorDetail(error) }),
  })
  const closeEditor = () => {
    if (coverUploadMutation.isPending || mediaUploadMutation.isPending) return
    setCoverageDetailsLoadingId(null)
    setEditor(null)
  }
  const mediaActionMutation = useMutation({
    mutationFn: async ({ coverage, action, mediaId, sortOrder }: {
      coverage: EventCoverage
      action: 'remove' | 'move'
      mediaId: string
      sortOrder?: number
    }) => {
      if (action === 'remove') {
        await eventCoveragesApi.removeMedia(coverage.id, mediaId)
      } else {
        if (sortOrder === undefined) return
        await eventCoveragesApi.updateMedia(coverage.id, mediaId, { sortOrder })
      }
    },
    onSuccess: async () => {
      await invalidateModule()
      if (editor?.kind === 'coverage' && editor.coverage) {
        const updated = await eventCoveragesApi.getById(editor.coverage.id)
        setEditor({ ...editor, coverage: updated })
      }
    },
    onError: (error) => toast.error(labels.mediaFailed, { description: getApiErrorDetail(error) }),
  })

  const metricValues = eventMetricQueries.map((query) => query.data?.meta.total ?? 0)
  const coverageMetricValues = coverageMetricQueries.map((query) => query.data?.meta.total ?? 0)
  const currentTitle = (event: Event) => localizedValue(event.title, locale)
  const currentCoverageTitle = (coverage: EventCoverage) =>
    localizedValue(coverage.title, locale)

  const openNewEvent = () => {
    setEventForm(emptyEventForm(area))
    setEditor({ kind: 'event', mode: 'edit', event: null })
  }
  const openEvent = (event: Event, mode: 'view' | 'edit') => {
    setEventForm(toEventForm(event))
    setEditor({ kind: 'event', mode, event })
  }
  const openNewCoverage = () => {
    setCoverageForm({ eventId: '', title: emptyLocalized(), description: emptyLocalized() })
    setEditor({ kind: 'coverage', mode: 'edit', coverage: null })
  }
  const openCoverage = (coverage: EventCoverage, mode: 'view' | 'edit') => {
    setCoverageForm(toCoverageForm(coverage))
    setEditor({ kind: 'coverage', mode, coverage })
    setCoverageDetailsLoadingId(coverage.id)
    void eventCoveragesApi.getById(coverage.id).then((details) => {
      setEditor((current) =>
        current?.kind === 'coverage' && current.coverage?.id === coverage.id
          ? { ...current, coverage: details }
          : current,
      )
    }).catch((error: unknown) => {
      toast.error(labels.actionFailed, { description: getApiErrorDetail(error) })
    }).finally(() => {
      setCoverageDetailsLoadingId((current) =>
        current === coverage.id ? null : current,
      )
    })
  }

  const updateEventLocalized = (
    key: 'title' | 'shortDescription' | 'description' | 'location' | 'additionalInfo',
    language: EventLanguage,
    text: string,
  ) => {
    setEventForm((current) => ({
      ...current,
      [key]: { ...current[key], [language]: text },
    }))
  }
  const updateCoverageLocalized = (
    key: 'title' | 'description',
    language: EventLanguage,
    text: string,
  ) => {
    setCoverageForm((current) => ({
      ...current,
      [key]: { ...current[key], [language]: text },
    }))
  }

  const prepareEventInput = (): EventInput => ({
    title: eventForm.title,
    shortDescription: eventForm.shortDescription,
    description: eventForm.description,
    coverImage: eventForm.coverImage.trim() || null,
    category: eventForm.category.trim() || null,
    startAt: eventForm.startAt ? new Date(eventForm.startAt).toISOString() : null,
    endAt: eventForm.endAt ? new Date(eventForm.endAt).toISOString() : null,
    location: languageCodes.some((language) => eventForm.location[language].trim())
      ? eventForm.location
      : null,
    registrationUrl: eventForm.registrationUrl.trim() || null,
    visibleOnWebsite:eventForm.visibleOnWebsite,visibleOnMobile:eventForm.visibleOnMobile,
    additionalInfo: languageCodes.some((language) => eventForm.additionalInfo[language].trim())
      ? eventForm.additionalInfo
      : null,
  })
  const validateEvent = (publish: boolean) => {
    const input = prepareEventInput()
    if (input.startAt && input.endAt && new Date(input.endAt) < new Date(input.startAt)) {
      return labels.invalidDates
    }
    if (input.registrationUrl && !isHttpUrl(input.registrationUrl)) {
      return labels.invalidUrl
    }
    if (input.coverImage && !isHttpUrl(input.coverImage)) {
      return labels.invalidUrl
    }
    if (publish) {
      if (
        !isLocalizedComplete(input.title) ||
        !isLocalizedComplete(input.shortDescription) ||
        !isLocalizedComplete(input.description) ||
        !input.startAt ||
        !input.endAt
      ) {
        return labels.requiredLanguages
      }
      if (!input.coverImage) return labels.coverRequired
    }
    return null
  }
  const submitEvent = (publish: boolean) => {
    const error = validateEvent(publish)
    if (error) {
      toast.error(error)
      return
    }
    saveEventMutation.mutate({ input: prepareEventInput(), publish })
  }
  const submitCoverage = (publish: boolean) => {
    const coverage = editor?.kind === 'coverage' ? editor.coverage : null
    if (publish && !isLocalizedComplete(coverageForm.title)) {
      toast.error(labels.requiredLanguages)
      return
    }
    if (publish && (coverage?.mediaCount ?? coverage?.media?.length ?? 0) < 1) {
      toast.error(labels.mediaRequired)
      return
    }
    saveCoverageMutation.mutate({
      input: {
        eventId: coverageForm.eventId || null,
        title: coverageForm.title,
        description: coverageForm.description,
      },
      publish,
    })
  }

  const onUploadFile = (file: File, kind: 'cover' | 'media') => {
    const isImage = supportedImageTypes.includes(file.type)
    const isVideo = supportedVideoTypes.includes(file.type)
    if (kind === 'cover') {
      if (!isImage || file.size > maxImageSize) {
        toast.error(labels.invalidFile)
        return
      }
      coverUploadMutation.mutate(file)
      return
    }
    if ((!isImage && !isVideo) || file.size > (isVideo ? maxVideoSize : maxImageSize)) {
      toast.error(labels.invalidFile)
      return
    }
    if (editor?.kind !== 'coverage' || !editor.coverage) {
      toast.error(labels.saveDraft)
      return
    }
    mediaUploadMutation.mutate({ coverageId: editor.coverage.id, file })
  }

  const changePage = (nextPage: number) => setPage(Math.max(1, nextPage))
  const pageCount = section === 'events'
    ? eventPagination?.totalPages ?? 1
    : coveragePagination?.totalPages ?? 1
  const mediaItems = useMemo(
    () => editor?.kind === 'coverage' && editor.coverage
      ? [...(editor.coverage.media ?? [])].sort((a, b) => a.sortOrder - b.sortOrder)
      : [],
    [editor],
  )

  return (
    <div className="page-stack events-page">
      <div className="page-intro page-intro--row">
        <div>
          <p>{section === 'events' ? labels.eventsSubtitle : labels.coverageSubtitle}</p>
        </div>
        <Button
          className="refresh-button"
          disabled={eventsQuery.isFetching || coveragesQuery.isFetching}
          onClick={() => void invalidateModule()}
          type="button"
          variant="secondary"
        >
          <RefreshCw aria-hidden="true" size={16} />
          {messages.refresh}
        </Button>
      </div>

      {area === 'app' && <div aria-label={labels.events} className="events-tabs" role="tablist">
        <button
          aria-selected={section === 'events'}
          className={section === 'events' ? 'is-selected' : ''}
          onClick={() => { setSection('events'); setPage(1) }}
          role="tab"
          type="button"
        >
          <CalendarDays aria-hidden="true" size={17} /> {labels.eventsTab}
        </button>
        <button
          aria-selected={section === 'coverage'}
          className={section === 'coverage' ? 'is-selected' : ''}
          onClick={() => { setSection('coverage'); setPage(1) }}
          role="tab"
          type="button"
        >
          <ImagePlus aria-hidden="true" size={17} /> {labels.coverageTab}
        </button>
      </div>}

      {section === 'events' ? (
        <>
          <div className="events-metrics">
            {[labels.totalEvents, labels.publishedEvents, labels.upcomingEvents, labels.pastEvents, labels.draftEvents].map((label, index) => (
              <Card className="events-metric" key={label}>
                <span>{label}</span>
                <strong>{metricValues[index].toLocaleString(locale)}</strong>
              </Card>
            ))}
          </div>
          <Card className="panel events-panel">
            <div className="events-toolbar">
              <div>
                <h2>{labels.events}</h2>
                <p>{labels.eventsSubtitle}</p>
              </div>
              <Button onClick={openNewEvent} type="button">
                <Plus aria-hidden="true" size={17} /> {labels.addEvent}
              </Button>
            </div>
            <div className="events-filters">
              <label className="filter-field">
                <span>{labels.allEvents}</span>
                <select value={eventType} onChange={(event) => {
                  setEventType(event.currentTarget.value as EventListType)
                  setPage(1)
                }}>
                  <option value="all">{labels.allEvents}</option>
                  <option value="upcoming">{labels.upcoming}</option>
                  <option value="past">{labels.past}</option>
                </select>
              </label>
              <label className="filter-field">
                <span>{labels.status}</span>
                <select value={eventStatus} onChange={(event) => {
                  setEventStatus(event.currentTarget.value as EventStatus | '')
                  setPage(1)
                }}>
                  <option value="">{labels.allStatuses}</option>
                  {(['draft', 'published', 'archived'] as const).map((status) => (
                    <option key={status} value={status}>{statusMessage(status, labels)}</option>
                  ))}
                </select>
              </label>
            </div>
            {eventsQuery.isPending && <LoadingState label={messages.loading} />}
            {eventsQuery.isError && <ErrorState messages={messages} error={eventsQuery.error} onRetry={() => void eventsQuery.refetch()} />}
            {!eventsQuery.isPending && !eventsQuery.isError && eventData.length === 0 && (
              <EmptyState title={labels.noEvents} description={labels.noEventsDescription} />
            )}
            {eventData.length > 0 && (
              <div className="events-table-scroll">
                <table className="events-table">
                  <thead><tr>
                    <th>{labels.cover}</th><th>{labels.title}</th><th>{labels.category}</th>
                    <th>{labels.startAt}</th><th>{labels.endAt}</th><th>{labels.status}</th><th>{labels.actions}</th>
                  </tr></thead>
                  <tbody>{eventData.map((event) => (
                    <tr key={event.id}>
                      <td><EventImage className="event-cover-thumb" src={event.coverImage} /></td>
                      <td className="events-title-cell">{currentTitle(event)}{isShared(event) && <small className="events-shared">{sharedNote}</small>}</td>
                      <td>{event.category || '—'}</td>
                      <td>{event.startAt ? new Date(event.startAt).toLocaleString(locale) : '—'}</td>
                      <td>{event.endAt ? new Date(event.endAt).toLocaleString(locale) : '—'}</td>
                      <td><span className={`event-status event-status--${event.status}`}>{statusMessage(event.status, labels)}</span></td>
                      <td><div className="events-row-actions">
                        <button aria-label={`${labels.view}: ${currentTitle(event)}`} className="icon-button" onClick={() => openEvent(event, 'view')} title={labels.view} type="button"><Eye size={16} /></button>
                        <button aria-label={`${labels.edit}: ${currentTitle(event)}`} className="icon-button" onClick={() => openEvent(event, 'edit')} title={labels.edit} type="button"><Pencil size={16} /></button>
                        {event.status === 'published' ? (
                          <button aria-label={labels.unpublish} className="icon-button" onClick={() => { if (!isShared(event) || window.confirm(sharedWarning)) statusMutation.mutate({ kind: 'event', id: event.id, action: 'unpublish' }) }} title={labels.unpublish} type="button"><X size={16} /></button>
                        ) : event.status === 'draft' ? (
                          <button aria-label={labels.publish} className="icon-button" onClick={() => statusMutation.mutate({ kind: 'event', id: event.id, action: 'publish' })} title={labels.publish} type="button"><Upload size={16} /></button>
                        ) : null}
                        <button aria-label={`${labels.delete}: ${currentTitle(event)}`} className="icon-button events-delete-button" onClick={() => {
                          if (window.confirm(isShared(event) ? `${sharedWarning}\n\n${labels.deleteConfirm}` : labels.deleteConfirm)) deleteMutation.mutate({ kind: 'event', id: event.id })
                        }} title={labels.delete} type="button"><Trash2 size={16} /></button>
                      </div></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            <Pagination page={page} pages={pageCount} onChange={changePage} />
          </Card>
        </>
      ) : (
        <>
          <div className="events-metrics events-metrics--three">
            {[labels.totalCoverages, labels.publishedCoverages, labels.draftCoverages].map((label, index) => (
              <Card className="events-metric" key={label}>
                <span>{label}</span>
                <strong>{coverageMetricValues[index].toLocaleString(locale)}</strong>
              </Card>
            ))}
          </div>
          <Card className="panel events-panel">
            <div className="events-toolbar">
              <div><h2>{labels.coverage}</h2><p>{labels.coverageSubtitle}</p></div>
              <Button onClick={openNewCoverage} type="button"><Plus aria-hidden="true" size={17} /> {labels.addCoverage}</Button>
            </div>
            <div className="events-filters">
              <label className="filter-field"><span>{labels.status}</span>
                <select value={coverageStatus} onChange={(event) => {
                  setCoverageStatus(event.currentTarget.value as EventStatus | '')
                  setPage(1)
                }}>
                  <option value="">{labels.allStatuses}</option>
                  {(['draft', 'published', 'archived'] as const).map((status) => (
                    <option key={status} value={status}>{statusMessage(status, labels)}</option>
                  ))}
                </select>
              </label>
            </div>
            {coveragesQuery.isPending && <LoadingState label={messages.loading} />}
            {coveragesQuery.isError && <ErrorState messages={messages} error={coveragesQuery.error} onRetry={() => void coveragesQuery.refetch()} />}
            {!coveragesQuery.isPending && !coveragesQuery.isError && coverageData.length === 0 && (
              <EmptyState title={labels.noCoverages} description={labels.noCoveragesDescription} />
            )}
            {coverageData.length > 0 && (
              <div className="events-table-scroll">
                <table className="events-table">
                  <thead><tr><th>{labels.title}</th><th>{labels.relatedEvent}</th><th>{labels.mediaCount}</th><th>{labels.status}</th><th>{labels.createdAt}</th><th>{labels.actions}</th></tr></thead>
                  <tbody>{coverageData.map((coverage) => (
                    <tr key={coverage.id}>
                      <td className="events-title-cell">{currentCoverageTitle(coverage)}</td>
                      <td>{coverage.event ? localizedValue(coverage.event.title, locale) : labels.noRelatedEvent}</td>
                      <td>{coverage.mediaCount ?? coverage.media?.length ?? 0}</td>
                      <td><span className={`event-status event-status--${coverage.status}`}>{statusMessage(coverage.status, labels)}</span></td>
                      <td>{new Date(coverage.createdAt).toLocaleDateString(locale)}</td>
                      <td><div className="events-row-actions">
                        <button aria-label={`${labels.view}: ${currentCoverageTitle(coverage)}`} className="icon-button" onClick={() => openCoverage(coverage, 'view')} title={labels.view} type="button"><Eye size={16} /></button>
                        <button aria-label={`${labels.edit}: ${currentCoverageTitle(coverage)}`} className="icon-button" onClick={() => openCoverage(coverage, 'edit')} title={labels.edit} type="button"><Pencil size={16} /></button>
                        {coverage.status === 'published' ? (
                          <button aria-label={labels.unpublish} className="icon-button" onClick={() => statusMutation.mutate({ kind: 'coverage', id: coverage.id, action: 'unpublish' })} title={labels.unpublish} type="button"><X size={16} /></button>
                        ) : coverage.status === 'draft' ? (
                          <button aria-label={labels.publish} className="icon-button" onClick={() => {
                            if (!(coverage.mediaCount ?? coverage.media?.length ?? 0)) { toast.error(labels.mediaRequired); return }
                            statusMutation.mutate({ kind: 'coverage', id: coverage.id, action: 'publish' })
                          }} title={labels.publish} type="button"><Upload size={16} /></button>
                        ) : null}
                        <button aria-label={`${labels.delete}: ${currentCoverageTitle(coverage)}`} className="icon-button events-delete-button" onClick={() => {
                          if (window.confirm(labels.deleteConfirm)) deleteMutation.mutate({ kind: 'coverage', id: coverage.id })
                        }} title={labels.delete} type="button"><Trash2 size={16} /></button>
                      </div></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            <Pagination page={page} pages={pageCount} onChange={changePage} />
          </Card>
        </>
      )}

      {editor?.kind === 'event' && (
        <FormModal
          onClose={closeEditor}
          closeDisabled={coverUploadMutation.isPending || mediaUploadMutation.isPending}
          title={editor.mode === 'view' ? labels.eventDetails : editor.event ? labels.edit : labels.addEvent}
        >
          <form className="events-form" onSubmit={(event) => { event.preventDefault(); submitEvent(false) }}>
            <LocalizedFields label={labels.titleLabel} value={eventForm.title} required={editor.mode === 'edit'} readOnly={editor.mode === 'view'} onChange={(language, text) => updateEventLocalized('title', language, text)} />
            <LocalizedFields label={labels.shortDescription} value={eventForm.shortDescription} required={editor.mode === 'edit'} multiline readOnly={editor.mode === 'view'} onChange={(language, text) => updateEventLocalized('shortDescription', language, text)} />
            <LocalizedFields label={labels.fullDescription} value={eventForm.description} required={editor.mode === 'edit'} multiline readOnly={editor.mode === 'view'} onChange={(language, text) => updateEventLocalized('description', language, text)} />
            <div className="events-field-grid">
              <label className="events-field"><span>{labels.category}</span><input readOnly={editor.mode === 'view'} value={eventForm.category} onChange={(event) => {
                const category = event.currentTarget.value
                setEventForm((current) => ({ ...current, category }))
              }} /></label>
              <div className="filter-bar"><label className="academy-checkbox"><input type="checkbox" checked={eventForm.visibleOnWebsite} disabled={editor.mode==='view'} onChange={event=>setEventForm(current=>({...current,visibleOnWebsite:event.target.checked}))}/>{locale==='ar'?'الموقع':locale==='de'?'Website':'Website'}</label><label className="academy-checkbox"><input type="checkbox" checked={eventForm.visibleOnMobile} disabled={editor.mode==='view'} onChange={event=>setEventForm(current=>({...current,visibleOnMobile:event.target.checked}))}/>{locale==='ar'?'التطبيق':locale==='de'?'App':'Mobile app'}</label></div>
              <label className="events-field"><span>{labels.registrationUrl}</span><input dir="ltr" readOnly={editor.mode === 'view'} type="url" value={eventForm.registrationUrl} onChange={(event) => {
                const registrationUrl = event.currentTarget.value
                setEventForm((current) => ({ ...current, registrationUrl }))
              }} /></label>
              <label className="events-field"><span>{labels.startAt}</span><input readOnly={editor.mode === 'view'} required={editor.mode === 'edit'} type="datetime-local" value={eventForm.startAt} onChange={(event) => {
                const startAt = event.currentTarget.value
                setEventForm((current) => ({ ...current, startAt }))
              }} /></label>
              <label className="events-field"><span>{labels.endAt}</span><input readOnly={editor.mode === 'view'} required={editor.mode === 'edit'} type="datetime-local" value={eventForm.endAt} onChange={(event) => {
                const endAt = event.currentTarget.value
                setEventForm((current) => ({ ...current, endAt }))
              }} /></label>
            </div>
            <LocalizedFields label={labels.location} value={eventForm.location} readOnly={editor.mode === 'view'} onChange={(language, text) => updateEventLocalized('location', language, text)} />
            <LocalizedFields label={labels.additionalInfo} value={eventForm.additionalInfo} multiline readOnly={editor.mode === 'view'} onChange={(language, text) => updateEventLocalized('additionalInfo', language, text)} />
            <div className="events-field">
              <span>{labels.coverImage}</span>
              {eventForm.coverImage && <EventImage alt={labels.coverImage} className="events-cover-preview" src={eventForm.coverImage} />}
              {editor.mode === 'edit' && (
                <>
                  <label className="events-file-picker"><ImagePlus aria-hidden="true" size={17} /> {labels.chooseCover}
                    <input accept="image/jpeg,image/png,image/webp" disabled={coverUploadMutation.isPending} onChange={(event) => {
                      const file = event.currentTarget.files?.[0]
                      if (file) onUploadFile(file, 'cover')
                      event.currentTarget.value = ''
                    }} type="file" />
                  </label>
                  <input aria-label={labels.coverImage} dir="ltr" placeholder="https://…" required value={eventForm.coverImage} onChange={(event) => {
                    const coverImage = event.currentTarget.value
                    setEventForm((current) => ({ ...current, coverImage }))
                  }} />
                  {coverUploadMutation.isPending && <LoadingState label={labels.uploading} />}
                  <small>{labels.coverUploadHint}</small>
                </>
              )}
            </div>
            {editor.mode === 'edit' && (
              <div className="events-form-actions">
                <Button disabled={saveEventMutation.isPending || coverUploadMutation.isPending} type="button" variant="secondary" onClick={() => submitEvent(false)}>{labels.saveDraft}</Button>
                <Button disabled={saveEventMutation.isPending || coverUploadMutation.isPending} type="button" onClick={() => submitEvent(true)}>{labels.saveAndPublish}</Button>
              </div>
            )}
          </form>
        </FormModal>
      )}

      {editor?.kind === 'coverage' && (
        <FormModal
          onClose={closeEditor}
          closeDisabled={coverUploadMutation.isPending || mediaUploadMutation.isPending}
          title={editor.mode === 'view' ? labels.coverageDetails : editor.coverage ? labels.edit : labels.addCoverage}
        >
          <form className="events-form" onSubmit={(event) => { event.preventDefault(); submitCoverage(false) }}>
            <LocalizedFields label={labels.titleLabel} value={coverageForm.title} required={editor.mode === 'edit'} readOnly={editor.mode === 'view'} onChange={(language, text) => updateCoverageLocalized('title', language, text)} />
            <LocalizedFields label={labels.fullDescription} value={coverageForm.description} multiline readOnly={editor.mode === 'view'} onChange={(language, text) => updateCoverageLocalized('description', language, text)} />
            <label className="events-field"><span>{labels.relatedEvent}</span>
              <select disabled={editor.mode === 'view'} value={coverageForm.eventId} onChange={(event) => {
                const eventId = event.currentTarget.value
                setCoverageForm((current) => ({ ...current, eventId }))
              }}>
                <option value="">{labels.noRelatedEvent}</option>
                {editor.coverage?.event && !eventOptions.some((event) => event.id === editor.coverage?.event?.id) && (
                  <option value={editor.coverage?.event?.id ?? ''}>{localizedValue(editor.coverage?.event?.title ?? null, locale)}</option>
                )}
                {eventOptions.map((event) => <option key={event.id} value={event.id}>{localizedValue(event.title, locale)}</option>)}
              </select>
            </label>
            {editor.coverage && (
              <div className="events-media-manager">
                <div className="events-media-heading"><h3>{labels.media}</h3>
                  {editor.mode === 'edit' &&                   <label className="events-file-picker"><Upload aria-hidden="true" size={16} /> {labels.chooseMedia}
                    <input accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" disabled={mediaUploadMutation.isPending} onChange={(event) => {
                      const file = event.currentTarget.files?.[0]
                      if (file) onUploadFile(file, 'media')
                      event.currentTarget.value = ''
                    }} type="file" />
                  </label>}
                </div>
                <p className="events-upload-hint">{labels.uploadHint}</p>
                {mediaUploadMutation.isPending && <LoadingState label={labels.uploading} />}
                {coverageDetailsLoadingId === editor.coverage.id && <LoadingState label={messages.loading} />}
                {coverageDetailsLoadingId !== editor.coverage.id && mediaItems.length === 0 && <p className="events-no-media">{labels.noMedia}</p>}
                <ol className="events-media-list">
                  {mediaItems.map((media, index) => (
                    <li key={media.id}>
                      <div className="events-media-preview">
                        {media.mediaType === 'image' ? <EventImage src={media.thumbnailUrl || media.mediaUrl} /> : <Video aria-hidden="true" size={24} />}
                        <a href={media.mediaUrl} rel="noreferrer" target="_blank">{labels[media.mediaType]}</a>
                      </div>
                      {editor.mode === 'edit' && <div className="events-row-actions">
                        <button aria-label={labels.moveUp} className="icon-button" disabled={index === 0 || mediaActionMutation.isPending} onClick={() => {
                          const previous = mediaItems[index - 1]
                          if (previous) {
                            void mediaActionMutation.mutateAsync({ coverage: editor.coverage!, action: 'move', mediaId: media.id, sortOrder: previous.sortOrder }).then(() => mediaActionMutation.mutateAsync({ coverage: editor.coverage!, action: 'move', mediaId: previous.id, sortOrder: media.sortOrder }))
                          }
                        }} type="button"><ArrowUp size={15} /></button>
                        <button aria-label={labels.moveDown} className="icon-button" disabled={index === mediaItems.length - 1 || mediaActionMutation.isPending} onClick={() => {
                          const next = mediaItems[index + 1]
                          if (next) {
                            void mediaActionMutation.mutateAsync({ coverage: editor.coverage!, action: 'move', mediaId: media.id, sortOrder: next.sortOrder }).then(() => mediaActionMutation.mutateAsync({ coverage: editor.coverage!, action: 'move', mediaId: next.id, sortOrder: media.sortOrder }))
                          }
                        }} type="button"><ArrowDown size={15} /></button>
                        <button aria-label={labels.removeMedia} className="icon-button events-delete-button" disabled={mediaActionMutation.isPending} onClick={() => mediaActionMutation.mutate({ coverage: editor.coverage!, action: 'remove', mediaId: media.id })} type="button"><Trash2 size={15} /></button>
                      </div>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {editor.mode === 'edit' && (
              <div className="events-form-actions">
                <Button disabled={saveCoverageMutation.isPending || mediaUploadMutation.isPending} type="button" variant="secondary" onClick={() => submitCoverage(false)}>{labels.saveDraft}</Button>
                <Button disabled={saveCoverageMutation.isPending || mediaUploadMutation.isPending || !(editor.coverage?.mediaCount ?? editor.coverage?.media?.length)} type="button" onClick={() => submitCoverage(true)}>{labels.saveAndPublish}</Button>
              </div>
            )}
          </form>
        </FormModal>
      )}
    </div>
  )
}

function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number
  pages: number
  onChange: (page: number) => void
}) {
  const { locale } = useLocale()
  const labels = eventMessages[locale]
  const { messages } = useLocale()
  return (
    <nav aria-label={messages.mainNavigation} className="events-pagination">
      <span>{labels.pageOf.replace('{page}', String(page)).replace('{total}', String(pages))}</span>
      <div>
        <Button disabled={page <= 1} onClick={() => onChange(page - 1)} type="button" variant="secondary">{messages.previousPage}</Button>
        <Button disabled={page >= pages} onClick={() => onChange(page + 1)} type="button" variant="secondary">{messages.nextPage}</Button>
      </div>
    </nav>
  )
}
