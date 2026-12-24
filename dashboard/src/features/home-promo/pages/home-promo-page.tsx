import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { RefreshCw, Upload, Video } from 'lucide-react'
import { toast } from 'sonner'

import {
  ErrorState,
  LoadingState,
} from '../../../components/feedback/query-states'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import { getApiErrorDetail } from '../../../lib/axios'
import {
  homePromoApi,
  type HomePromoConfiguration,
} from '../api/home-promo.api'

type PromoDraft = Omit<HomePromoConfiguration, 'id' | 'updatedAt'>

const emptyDraft: PromoDraft = {
  title: { en: '', ar: '', de: '' },
  subtitle: { en: '', ar: '', de: '' },
  sourceText: { en: '', ar: '', de: '' },
  videoUrl: null,
  thumbnailUrl: null,
  academyLinkUrl: null,
  isEnabled: true,
}

export function HomePromoPage() {
  const { messages } = useLocale()
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState<PromoDraft>(emptyDraft)
  const promo = useQuery({
    queryKey: ['home', 'featured-video'],
    queryFn: homePromoApi.get,
  })

  useEffect(() => {
    if (!promo.data) return
    setDraft({
      title: promo.data.title,
      subtitle: promo.data.subtitle,
      sourceText: promo.data.sourceText,
      videoUrl: promo.data.videoUrl,
      thumbnailUrl: promo.data.thumbnailUrl,
      academyLinkUrl: promo.data.academyLinkUrl,
      isEnabled: promo.data.isEnabled,
    })
  }, [promo.data])

  const save = useMutation({
    mutationFn: () => homePromoApi.save(draft),
    onSuccess: (configuration) => {
      toast.success(messages.homePromoSaveSuccess)
      queryClient.setQueryData(['home', 'featured-video'], configuration)
    },
    onError: (error) => toast.error(messages.homePromoSaveFailed, { description: getApiErrorDetail(error) }),
  })

  const uploadVideo = useMutation({
    mutationFn: homePromoApi.uploadVideo,
    onSuccess: (videoUrl) => {
      setDraft((current) => ({ ...current, videoUrl }))
      toast.success(messages.homePromoVideoUploaded)
    },
    onError: (error) => toast.error(messages.homePromoUploadFailed, { description: getApiErrorDetail(error) }),
  })

  const uploadThumbnail = useMutation({
    mutationFn: homePromoApi.uploadThumbnail,
    onSuccess: (thumbnailUrl) => {
      setDraft((current) => ({ ...current, thumbnailUrl }))
      toast.success(messages.homePromoThumbnailUploaded)
    },
    onError: (error) => toast.error(messages.homePromoUploadFailed, { description: getApiErrorDetail(error) }),
  })

  const selectUpload = (
    file: File | undefined,
    kind: 'video' | 'thumbnail',
  ) => {
    if (!file) return
    const isVideo = kind === 'video'
    const validType = isVideo
      ? file.type === 'video/mp4'
      : ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    const maxSize = isVideo ? 30 * 1024 * 1024 : 5 * 1024 * 1024
    if (!validType || file.size > maxSize) {
      toast.error(
        isVideo ? messages.homePromoVideoInvalid : messages.homePromoThumbnailInvalid,
      )
      return
    }
    if (isVideo) uploadVideo.mutate(file)
    else uploadThumbnail.mutate(file)
  }

  const saveDisabled =
    save.isPending ||
    uploadVideo.isPending ||
    uploadThumbnail.isPending ||
    (draft.isEnabled && !draft.videoUrl)

  if (promo.isLoading) return <LoadingState label={messages.loading} />
  if (promo.isError || !promo.data) {
    return (
      <ErrorState
        messages={messages}
        onRetry={() => void promo.refetch()}
      />
    )
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <p className="page-heading-eyebrow">{messages.academyManagement}</p>
          <h2>{messages.homePromoTitle}</h2>
          <p>{messages.homePromoDescription}</p>
        </div>
        <Button
          variant="secondary"
          type="button"
          onClick={() => void promo.refetch()}
        >
          <RefreshCw aria-hidden="true" size={16} />
          {messages.refresh}
        </Button>
      </div>

      <Card>
        <form
          className="events-form home-promo-form"
          onSubmit={(event) => {
            event.preventDefault()
            save.mutate()
          }}
        >
          <label className="home-promo-enabled">
            <input
              checked={draft.isEnabled}
              onChange={(event) => {
                const isEnabled = event.currentTarget.checked
                setDraft((current) => ({ ...current, isEnabled }))
              }}
              type="checkbox"
            />
            <span>{messages.homePromoEnabled}</span>
          </label>

          <label className="events-field" htmlFor="home-promo-academy-link">
            <span>{messages.homePromoAcademyLinkLabel}</span>
            <input
              aria-label={messages.homePromoAcademyLinkLabel}
              dir="ltr"
              id="home-promo-academy-link"
              maxLength={2048}
              placeholder="https://www.facebook.com/..."
              type="url"
              value={draft.academyLinkUrl ?? ''}
              onChange={(event) => {
                const academyLinkUrl = event.currentTarget.value
                setDraft((current) => ({
                  ...current,
                  academyLinkUrl: academyLinkUrl.trim()
                    ? academyLinkUrl
                    : null,
                }))
              }}
            />
            <small>{messages.homePromoAcademyLinkHint}</small>
          </label>

          <div className="home-promo-media-grid">
            <div className="events-field">
              <span>{messages.homePromoVideo}</span>
              {draft.videoUrl && (
                draft.videoUrl !== promo.data.videoUrl ? (
                  <small>{messages.homePromoSaveAfterUpload}</small>
                ) : (
                  <video
                    className="home-promo-video-preview"
                    controls
                    muted
                    preload="none"
                    src={draft.videoUrl}
                  />
                )
              )}
              <label className="events-file-picker">
                <Video aria-hidden="true" size={17} />
                {uploadVideo.isPending
                  ? messages.homePromoUploading
                  : messages.homePromoUploadVideo}
                <input
                  accept="video/mp4"
                  disabled={uploadVideo.isPending}
                  onChange={(event) => {
                    selectUpload(event.currentTarget.files?.[0], 'video')
                    event.currentTarget.value = ''
                  }}
                  type="file"
                />
              </label>
              <small>{messages.homePromoVideoHint}</small>
            </div>

            <div className="events-field">
              <span>{messages.homePromoThumbnail}</span>
              {draft.thumbnailUrl && (
                draft.thumbnailUrl !== promo.data.thumbnailUrl ? (
                  <small>{messages.homePromoSaveAfterUpload}</small>
                ) : (
                  <img
                    alt={messages.homePromoThumbnail}
                    className="home-promo-thumbnail-preview"
                    src={draft.thumbnailUrl}
                  />
                )
              )}
              <label className="events-file-picker">
                <Upload aria-hidden="true" size={17} />
                {uploadThumbnail.isPending
                  ? messages.homePromoUploading
                  : messages.homePromoUploadThumbnail}
                <input
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadThumbnail.isPending}
                  onChange={(event) => {
                    selectUpload(event.currentTarget.files?.[0], 'thumbnail')
                    event.currentTarget.value = ''
                  }}
                  type="file"
                />
              </label>
              <small>{messages.homePromoThumbnailHint}</small>
            </div>
          </div>

          <div className="events-form-actions">
            <Button disabled={saveDisabled} type="submit">
              {save.isPending ? messages.homePromoSaving : messages.homePromoSave}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
