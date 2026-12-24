import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { eventMediaApi } from '../api/events.api'

/** Uploaded event pictures are private until published, so the dashboard loads them with the admin's session. */
export function EventImage({ src, alt = '', className }: { src?: string | null; alt?: string; className?: string }) {
  const filename = src?.match(/\/api\/v1\/events-media\/([\w-]+\.\w+)$/)?.[1]
  const { data: blob } = useQuery({
    queryKey: ['event-media', filename],
    queryFn: () => eventMediaApi.preview(filename!),
    enabled: Boolean(filename),
    staleTime: Infinity,
  })
  const [local, setLocal] = useState<string>()
  useEffect(() => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    setLocal(url)
    return () => URL.revokeObjectURL(url)
  }, [blob])
  return <img alt={alt} className={className} src={(filename ? local : src) || undefined} />
}
