import { getIn, setIn } from './website-parts'

export type Draft = Record<string, unknown>
type Item = Record<string, unknown>

const languages = ['ar', 'en', 'de']
const listOf = (value: unknown) => (Array.isArray(value) ? value : []) as Item[]

export const topicsOf = (draft: Draft) => listOf(draft.articleTopics)

/** The articles of one topic in one language, with their place in that language's list. `''` gives the ones without a topic, including those whose topic was removed. */
export function articlesIn(draft: Draft, language: string, topicId: string) {
  const known = new Set(topicsOf(draft).map(topic => topic.id))
  return listOf(getIn(draft, ['articleContent', language, 'articles']))
    .map((article, index) => ({ article, index }))
    .filter(({ article }) => {
      const id = typeof article.topicId === 'string' ? article.topicId : ''
      return topicId ? id === topicId : !id || !known.has(id)
    })
}

/** Removes a topic; its articles in every language stay, without a topic. */
export function removeTopic(draft: Draft, topicId: string): Draft {
  let next = setIn(draft, ['articleTopics'], topicsOf(draft).filter(topic => topic.id !== topicId))
  for (const language of languages) {
    const path = ['articleContent', language, 'articles']
    const articles = listOf(getIn(next, path))
    if (articles.some(article => article.topicId === topicId)) next = setIn(next, path, articles.map(article => article.topicId === topicId ? { ...article, topicId: '' } : article))
  }
  return next
}
