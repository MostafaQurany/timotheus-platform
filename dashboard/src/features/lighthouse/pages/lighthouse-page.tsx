import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ExternalLink,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import { getApiErrorDetail } from '../../../i18n/api-errors'
import { formatNumber } from '../../users/formatters'
import { lighthouseApi } from '../api/lighthouse.api'
import type {
  LighthouseLanguage,
  LighthouseLink,
  LighthouseLinkInput,
  LighthouseLinkStatus,
  LocalizedContent,
} from '../types'

type LinkForm = {
  title: LocalizedContent
  description: LocalizedContent
  destinationUrl: string
  imageUrl: string
  icon: string
  sortOrder: string
}

const languages: { code: LighthouseLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
  { code: 'de', label: 'Deutsch' },
]

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxImageSize = 5 * 1024 * 1024

function emptyLocalizedContent(): LocalizedContent {
  return { en: '', ar: '', de: '' }
}

function emptyForm(): LinkForm {
  return {
    title: emptyLocalizedContent(),
    description: emptyLocalizedContent(),
    destinationUrl: '',
    imageUrl: '',
    icon: '',
    sortOrder: '0',
  }
}

function toForm(link: LighthouseLink): LinkForm {
  return {
    title: { ...emptyLocalizedContent(), ...link.title },
    description: {
      ...emptyLocalizedContent(),
      ...(link.description ?? {}),
    },
    destinationUrl: link.destinationUrl ?? '',
    imageUrl: link.imageUrl ?? '',
    icon: link.icon ?? '',
    sortOrder: String(link.sortOrder),
  }
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function validateForm(form: LinkForm, publish: boolean, messages: ReturnType<typeof useLocale>['messages']) {
  const sortOrder = Number(form.sortOrder)
  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 2_147_483_647
  ) {
    return messages.lighthouseOrderInvalid
  }

  const destinationUrl = form.destinationUrl.trim()
  if (destinationUrl && !isHttpUrl(destinationUrl)) {
    return messages.lighthouseUrlInvalid
  }
  if (form.imageUrl.trim() && !isHttpUrl(form.imageUrl.trim())) {
    return messages.lighthouseUrlInvalid
  }

  if (publish) {
    if (languages.some(({ code }) => !form.title[code].trim())) {
      return messages.lighthouseTitlesIncomplete
    }
    if (!destinationUrl) {
      return messages.lighthouseDestinationRequired
    }
    const hasDescription = languages.some(({ code }) =>
      form.description[code].trim(),
    )
    if (
      hasDescription &&
      languages.some(({ code }) => !form.description[code].trim())
    ) {
      return messages.lighthouseDescriptionsIncomplete
    }
  }

  return null
}

function toInput(form: LinkForm): LighthouseLinkInput {
  const descriptionHasContent = languages.some(({ code }) =>
    form.description[code].trim(),
  )

  return {
    title: {
      en: form.title.en.trim(),
      ar: form.title.ar.trim(),
      de: form.title.de.trim(),
    },
    description: descriptionHasContent
      ? {
          en: form.description.en.trim(),
          ar: form.description.ar.trim(),
          de: form.description.de.trim(),
        }
      : null,
    destinationUrl: form.destinationUrl.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    icon: form.icon.trim() || null,
    sortOrder: Number(form.sortOrder),
  }
}

function localizedValue(
  content: LocalizedContent,
  locale: LighthouseLanguage | 'en' | 'ar',
) {
  return content[locale]?.trim() || content.en.trim() || '—'
}

export function LighthousePage() {
  const { locale, messages } = useLocale()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editingLink, setEditingLink] = useState<LighthouseLink | null>(null)
  const [form, setForm] = useState<LinkForm>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<LighthouseLink | null>(
    null,
  )
  const limit = 20

  const linksQuery = useQuery({
    queryKey: ['lighthouse-links', page, limit],
    queryFn: () => lighthouseApi.list(page, limit),
  })

  const invalidateLinks = () =>
    queryClient.invalidateQueries({ queryKey: ['lighthouse-links'] })

  const saveMutation = useMutation({
    mutationFn: async ({
      id,
      input,
      publish,
    }: {
      id?: string
      input: LighthouseLinkInput
      publish: boolean
    }) => {
      const link = id
        ? await lighthouseApi.update(id, input)
        : await lighthouseApi.create(input)
      return publish ? lighthouseApi.publish(link.id) : link
    },
    onSuccess: async (_link, variables) => {
      await invalidateLinks()
      setFormOpen(false)
      setEditingLink(null)
      toast.success(
        variables.publish
          ? messages.lighthousePublishSuccess
          : messages.lighthouseSaveSuccess,
      )
    },
    onError: async (error) => {
      await invalidateLinks()
      toast.error(messages.lighthouseSaveFailed, { description: getApiErrorDetail(error) })
    },
  })

  const imageUploadMutation = useMutation({
    mutationFn: lighthouseApi.uploadImage,
    onSuccess: ({ imageUrl }) => {
      setForm((current) => ({ ...current, imageUrl }))
    },
    onError: (error) => toast.error(messages.lighthouseImageUploadFailed, { description: getApiErrorDetail(error) }),
  })

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      action,
    }: {
      id: string
      action: 'publish' | 'unpublish'
    }) =>
      action === 'publish'
        ? lighthouseApi.publish(id)
        : lighthouseApi.unpublish(id),
    onSuccess: async (_link, variables) => {
      await invalidateLinks()
      toast.success(
        variables.action === 'publish'
          ? messages.lighthousePublishSuccess
          : messages.lighthouseUnpublishSuccess,
      )
    },
    onError: (error) => toast.error(messages.lighthouseActionFailed, { description: getApiErrorDetail(error) }),
  })

  const deleteMutation = useMutation({
    mutationFn: lighthouseApi.remove,
    onSuccess: async () => {
      await invalidateLinks()
      setPendingDelete(null)
      toast.success(messages.lighthouseDeleteSuccess)
    },
    onError: (error) => toast.error(messages.lighthouseActionFailed, { description: getApiErrorDetail(error) }),
  })

  const openCreateForm = () => {
    setEditingLink(null)
    setForm(emptyForm())
    setFormError(null)
    setFormOpen(true)
  }

  const openEditForm = (link: LighthouseLink) => {
    setEditingLink(link)
    setForm(toForm(link))
    setFormError(null)
    setFormOpen(true)
  }

  const save = (publish: boolean) => {
    if (imageUploadMutation.isPending) return

    const validationError = validateForm(form, publish, messages)
    if (validationError) {
      setFormError(validationError)
      return
    }
    setFormError(null)
    saveMutation.mutate({
      id: editingLink?.id,
      input: toInput(form),
      publish,
    })
  }

  const data = linksQuery.data
  const meta = data?.meta

  return (
    <div className="page-stack">
      <div className="page-intro page-intro--row">
        <p>{messages.lighthouseSubtitle}</p>
        <Button type="button" onClick={openCreateForm}>
          <Plus aria-hidden="true" size={17} />
          {messages.lighthouseAddLink}
        </Button>
      </div>

      <Card className="panel lighthouse-panel">
        <div className="panel-heading">
          <div>
            <h2>{messages.lighthouseLinks}</h2>
            <p>{messages.lighthouseManagementHint}</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void linksQuery.refetch()}
            disabled={linksQuery.isFetching}
          >
            <RefreshCw
              aria-hidden="true"
              className={linksQuery.isFetching ? 'is-spinning' : ''}
              size={16}
            />
            {messages.refresh}
          </Button>
        </div>

        {linksQuery.isPending && <LoadingState label={messages.loading} />}
        {linksQuery.isError && (
          <ErrorState
            messages={messages}
            error={linksQuery.error}
            onRetry={() => void linksQuery.refetch()}
          />
        )}
        {data && data.data.length === 0 && (
          <EmptyState
            title={messages.lighthouseNoLinks}
            description={messages.lighthouseNoLinksDescription}
          />
        )}
        {data && data.data.length > 0 && (
          <>
            <div className="table-scroll">
              <table className="data-table lighthouse-table">
                <thead>
                  <tr>
                    <th scope="col">{messages.lighthouseTitle}</th>
                    <th scope="col">{messages.lighthouseDescription}</th>
                    <th scope="col">{messages.lighthouseDestination}</th>
                    <th scope="col">{messages.status}</th>
                    <th scope="col">{messages.lighthouseOrder}</th>
                    <th scope="col">{messages.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((link) => (
                    <tr key={link.id}>
                      <td className="lighthouse-title-cell">
                        {localizedValue(link.title, locale)}
                      </td>
                      <td className="lighthouse-description-cell">
                        {link.description
                          ? localizedValue(link.description, locale)
                          : '—'}
                      </td>
                      <td className="lighthouse-url-cell">
                        {link.destinationUrl ? (
                          <a
                            href={link.destinationUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {link.destinationUrl}
                            <ExternalLink aria-hidden="true" size={13} />
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span
                          className={`status-badge status-badge--${link.status}`}
                        >
                          {statusLabel(link.status, messages)}
                        </span>
                      </td>
                      <td>{formatNumber(link.sortOrder, locale)}</td>
                      <td>
                        <div className="lighthouse-row-actions">
                          <button
                            className="icon-button lighthouse-action"
                            type="button"
                            aria-label={`${messages.lighthouseEdit}: ${localizedValue(link.title, locale)}`}
                            title={messages.lighthouseEdit}
                            onClick={() => openEditForm(link)}
                            disabled={link.status === 'archived'}
                          >
                            <Pencil aria-hidden="true" size={16} />
                          </button>
                          {link.status === 'published' ? (
                            <Button
                              className="lighthouse-status-action"
                              type="button"
                              variant="secondary"
                              disabled={statusMutation.isPending}
                              onClick={() =>
                                statusMutation.mutate({
                                  id: link.id,
                                  action: 'unpublish',
                                })
                              }
                            >
                              {messages.lighthouseUnpublish}
                            </Button>
                          ) : (
                            link.status === 'draft' && (
                              <Button
                                className="lighthouse-status-action"
                                type="button"
                                disabled={statusMutation.isPending}
                                onClick={() =>
                                  statusMutation.mutate({
                                    id: link.id,
                                    action: 'publish',
                                  })
                                }
                              >
                                {messages.lighthousePublish}
                              </Button>
                            )
                          )}
                          <button
                            className="icon-button lighthouse-action lighthouse-action--delete"
                            type="button"
                            aria-label={`${messages.lighthouseDelete}: ${localizedValue(link.title, locale)}`}
                            title={messages.lighthouseDelete}
                            onClick={() => setPendingDelete(link)}
                          >
                            <Trash2 aria-hidden="true" size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-summary lighthouse-table-summary">
              <span>
                {messages.showingResults
                  .replace(
                    '{from}',
                    formatNumber((page - 1) * limit + 1, locale),
                  )
                  .replace(
                    '{to}',
                    formatNumber(
                      Math.min(page * limit, meta?.total ?? 0),
                      locale,
                    ),
                  )
                  .replace('{total}', formatNumber(meta?.total ?? 0, locale))}
              </span>
              <div className="pagination">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!meta || page <= 1 || linksQuery.isFetching}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  {messages.previousPage}
                </Button>
                <span>
                  {meta
                    ? `${formatNumber(meta.page, locale)} / ${formatNumber(Math.max(meta.totalPages, 1), locale)}`
                    : '—'}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={
                    !meta || page >= meta.totalPages || linksQuery.isFetching
                  }
                  onClick={() => setPage((current) => current + 1)}
                >
                  {messages.nextPage}
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {formOpen && (
        <div className="dialog-backdrop">
          <section
            className="confirm-dialog lighthouse-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lighthouse-form-title"
          >
            <h2 id="lighthouse-form-title">
              {editingLink
                ? messages.lighthouseEdit
                : messages.lighthouseAddLink}
            </h2>
            <p>{messages.lighthouseFormHint}</p>

            <div className="lighthouse-form">
              <fieldset className="lighthouse-fieldset">
                <legend>{messages.lighthouseTitle}</legend>
                <div className="lighthouse-translation-grid">
                  {languages.map(({ code, label }) => (
                    <label className="form-field" key={`title-${code}`}>
                      <span>
                        {messages.lighthouseTitle} ({label})
                      </span>
                      <input
                        maxLength={200}
                        dir={code === 'ar' ? 'rtl' : 'ltr'}
                        value={form.title[code]}
                        onChange={(event) => {
                          const value = event.currentTarget.value
                          setForm((current) => ({
                            ...current,
                            title: {
                              ...current.title,
                              [code]: value,
                            },
                          }))
                        }}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="lighthouse-fieldset">
                <legend>{messages.lighthouseDescription}</legend>
                <div className="lighthouse-translation-grid">
                  {languages.map(({ code, label }) => (
                    <label className="form-field" key={`description-${code}`}>
                      <span>
                        {messages.lighthouseDescription} ({label})
                      </span>
                      <textarea
                        maxLength={200}
                        dir={code === 'ar' ? 'rtl' : 'ltr'}
                        rows={3}
                        value={form.description[code]}
                        onChange={(event) => {
                          const value = event.currentTarget.value
                          setForm((current) => ({
                            ...current,
                            description: {
                              ...current.description,
                              [code]: value,
                            },
                          }))
                        }}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="lighthouse-detail-grid">
                <label className="form-field">
                  <span>{messages.lighthouseDestination}</span>
                  <input
                    type="url"
                    maxLength={2048}
                    dir="ltr"
                    placeholder="https://"
                    value={form.destinationUrl}
                    onChange={(event) => {
                      const value = event.currentTarget.value
                      setForm((current) => ({
                        ...current,
                        destinationUrl: value,
                      }))
                    }}
                  />
                </label>
                <label className="form-field">
                  <span>{messages.lighthouseImageUrl}</span>
                  <input
                    type="url"
                    maxLength={2048}
                    dir="ltr"
                    placeholder="https://"
                    value={form.imageUrl}
                    onChange={(event) => {
                      const value = event.currentTarget.value
                      setForm((current) => ({
                        ...current,
                        imageUrl: value,
                      }))
                    }}
                  />
                </label>
                <div className="form-field">
                  <label htmlFor="lighthouse-image-upload">
                    {messages.lighthouseUploadImage}
                  </label>
                  <input
                    id="lighthouse-image-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={imageUploadMutation.isPending}
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0]
                      event.currentTarget.value = ''
                      if (!file) return
                      if (!allowedImageTypes.includes(file.type)) {
                        setFormError(messages.lighthouseImageTypeInvalid)
                        return
                      }
                      if (file.size > maxImageSize) {
                        setFormError(messages.lighthouseImageSizeInvalid)
                        return
                      }

                      setFormError(null)
                      imageUploadMutation.mutate(file)
                    }}
                  />
                  <span className="lighthouse-upload-hint" aria-live="polite">
                    {imageUploadMutation.isPending
                      ? messages.lighthouseImageUploading
                      : messages.lighthouseImageUploadHint}
                  </span>
                </div>
                <label className="form-field">
                  <span>{messages.lighthouseIcon}</span>
                  <input
                    maxLength={100}
                    value={form.icon}
                    onChange={(event) => {
                      const value = event.currentTarget.value
                      setForm((current) => ({
                        ...current,
                        icon: value,
                      }))
                    }}
                  />
                </label>
                <label className="form-field">
                  <span>{messages.lighthouseOrder}</span>
                  <input
                    type="number"
                    min={0}
                    max={2_147_483_647}
                    step={1}
                    value={form.sortOrder}
                    onChange={(event) => {
                      const value = event.currentTarget.value
                      setForm((current) => ({
                        ...current,
                        sortOrder: value,
                      }))
                    }}
                  />
                </label>
              </div>

              {formError && (
                <p className="field-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="dialog-actions lighthouse-form-actions">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={saveMutation.isPending || imageUploadMutation.isPending}
                  onClick={() => setFormOpen(false)}
                >
                  {messages.cancel}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={saveMutation.isPending || imageUploadMutation.isPending}
                  onClick={() => save(false)}
                >
                  {saveMutation.isPending ? messages.loading : messages.lighthouseSaveDraft}
                </Button>
                <Button
                  type="button"
                  disabled={saveMutation.isPending || imageUploadMutation.isPending}
                  onClick={() => save(true)}
                >
                  {saveMutation.isPending
                    ? messages.loading
                    : editingLink
                      ? messages.lighthouseSaveAndPublish
                      : messages.lighthousePublish}
                </Button>
              </div>
            </div>
          </section>
        </div>
      )}

      {pendingDelete && (
        <div className="dialog-backdrop">
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lighthouse-delete-title"
          >
            <h2 id="lighthouse-delete-title">{messages.lighthouseDelete}</h2>
            <p>{messages.lighthouseDeleteConfirm}</p>
            <div className="dialog-actions">
              <Button
                type="button"
                variant="secondary"
                disabled={deleteMutation.isPending}
                onClick={() => setPendingDelete(null)}
              >
                {messages.cancel}
              </Button>
              <Button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(pendingDelete.id)}
              >
                {deleteMutation.isPending
                  ? messages.loading
                  : messages.lighthouseDelete}
              </Button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function statusLabel(status: LighthouseLinkStatus, messages: ReturnType<typeof useLocale>['messages']) {
  if (status === 'published') return messages.lighthousePublished
  if (status === 'archived') return messages.lighthouseArchived
  return messages.lighthouseDraft
}
