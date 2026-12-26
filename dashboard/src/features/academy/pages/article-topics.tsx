import { ImageOff, Plus, Trash2 } from 'lucide-react'
import { useIsMutating } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../../components/ui/button'
import { useAcademyCopy } from '../academy-copy'
import { articlesIn, removeTopic, topicsOf } from '../article-topics'
import { getIn, type Path } from '../website-parts'
import { ObjectFields, uploadKey, type EditorProps } from './website-fields'

type Item = Record<string, unknown>
type Props = EditorProps & { articleTemplate: Item; topicTemplate: Item }

// The opened topic is kept in the address, so it stays open when the editing language changes.
const param = 'topic'
const withoutTopic = 'none'

const topicTitle = (topic: Item, language: string) => String(getIn(topic, ['translations', language, 'title']) || topic.title || '')
const without = (item: Item, keys: string[]) => Object.fromEntries(Object.entries(item).filter(([key]) => !keys.includes(key)))

/** Articles shown topic first: choose a topic, then add or change only its articles. */
export function ArticlesByTopic({ articleTemplate, topicTemplate, ...editor }: Props) {
  const { t } = useAcademyCopy()
  const { draft, language, set } = editor
  const [search, setSearch] = useSearchParams()
  const [opened, setOpened] = useState(-1)
  const [moved, setMoved] = useState('')
  // A picture that finishes uploading is written to the place it started in; removing items meanwhile would shift that place.
  const uploading = useIsMutating({ mutationKey: uploadKey }) > 0
  const selected = search.get(param)
  const select = (value: string | null) => {
    setOpened(-1)
    setMoved('')
    setSearch(previous => { const next = new URLSearchParams(previous); if (value === null) next.delete(param); else next.set(param, value); return next })
  }
  const topics = topicsOf(draft)
  const articlesPath: Path = ['articleContent', language, 'articles']
  const allArticles = (Array.isArray(getIn(draft, articlesPath)) ? getIn(draft, articlesPath) : []) as Item[]
  const topicIndex = topics.findIndex(topic => topic.id === selected)
  const topic = topicIndex >= 0 ? topics[topicIndex] : null

  if (!topic && selected !== withoutTopic) {
    const orphans = articlesIn(draft, language, '').length
    const addTopic = () => {
      const id = globalThis.crypto.randomUUID()
      set(['articleTopics'], [...topics, { id, ...structuredClone(topicTemplate) }])
      select(id)
    }
    return <section className="site-fields site-articles">
      <p className="site-hint">{t('topicsHelp')}</p>
      <div className="site-parts">
        {topics.map(item => <button type="button" className="site-part site-topic" key={String(item.id)} onClick={() => select(String(item.id))}>
          {typeof item.image === 'string' && item.image ? <img src={item.image} alt="" loading="lazy" /> : <ImageOff aria-hidden="true" size={26} />}
          <strong dir="auto">{topicTitle(item, language) || t('untitled')}</strong>
          <span>{articlesIn(draft, language, String(item.id)).length} {t('articleCount')}</span>
        </button>)}
        {orphans > 0 && <button type="button" className="site-part" onClick={() => select(withoutTopic)}><strong>{t('noTopicArticles')}</strong><span>{orphans} {t('articleCount')}</span></button>}
      </div>
      <div><Button type="button" variant="secondary" onClick={addTopic}><Plus aria-hidden="true" size={16} />{t('newTopic')}</Button></div>
    </section>
  }

  const name = topic ? topicTitle(topic, language) || t('untitled') : t('noTopicArticles')
  const articles = articlesIn(draft, language, topic ? String(topic.id) : '')
  const addArticle = () => {
    set(articlesPath, [...allArticles, { id: globalThis.crypto.randomUUID(), ...structuredClone(articleTemplate), topicId: topic ? String(topic.id) : '' }])
    setOpened(allArticles.length)
  }
  return <section className="site-fields site-articles">
    <div><Button type="button" variant="secondary" onClick={() => select(null)}>{t('allTopics')}</Button></div>
    <h4 className="site-heading" dir="auto">{name}</h4>
    {topic ? <>
      <p className="site-hint">{t('topicDetailsHelp')}</p>
      <ObjectFields {...editor} path={['articleTopics', topicIndex]} value={{ ...topicTemplate, ...topic }} />
      <div><Button type="button" variant="secondary" disabled={uploading} onClick={() => { if (window.confirm(t('removeTopicConfirm'))) { set([], removeTopic(draft, String(topic.id))); select(null) } }}><Trash2 aria-hidden="true" size={15} />{t('removeTopic')}</Button></div>
      <h4 className="site-heading" dir="auto">{t('articlesOfTopic')} {name} <small>({articles.length})</small></h4>
      <p className="site-hint">{t('articlesHelp')}</p>
    </> : <p className="site-hint">{t('noTopicHelp')}</p>}
    {moved && <p className="site-hint" role="status">{moved}</p>}
    <section className="site-list">
      {articles.map(({ article, index }) => {
        const path = [...articlesPath, index]
        const picture = typeof article.image === 'string' ? article.image : ''
        return <details className="site-item" key={String(article.id ?? index)} open={index === opened || undefined}>
          <summary>{picture && <img src={picture} alt="" loading="lazy" />}<span dir="auto">{String(article.title || '') || t('untitled')}</span></summary>
          <div className="site-fields">
            <ObjectFields {...editor} path={path} value={without({ ...articleTemplate, ...article }, topics.some(item => item.id === article.topicId) ? ['category', 'topicId'] : ['topicId'])} />
            <label className="form-field">{t('moveTo')}<select value={topics.some(item => item.id === article.topicId) ? String(article.topicId) : ''} onChange={event => { const target = topics.find(item => item.id === event.target.value); set([...path, 'topicId'], event.target.value); setMoved(`${t('movedTo')} ${target ? topicTitle(target, language) || t('untitled') : t('noTopic')}`) }}>
              <option value="">{t('noTopic')}</option>
              {topics.map(item => <option key={String(item.id)} value={String(item.id)}>{topicTitle(item, language) || t('untitled')}</option>)}
            </select></label>
            <div><Button type="button" variant="secondary" disabled={uploading} onClick={() => { if (window.confirm(t('removeConfirm'))) set(articlesPath, allArticles.filter((_, position) => position !== index)) }}><Trash2 aria-hidden="true" size={15} />{t('remove')}</Button></div>
          </div>
        </details>
      })}
    </section>
    {topic && <div><Button type="button" onClick={addArticle}><Plus aria-hidden="true" size={16} />{t('newArticleIn')} {name}</Button></div>}
  </section>
}
