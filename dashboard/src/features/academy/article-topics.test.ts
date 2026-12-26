import { describe, expect, it } from 'vitest'

import { articlesIn, removeTopic, topicsOf } from './article-topics'
import { getIn } from './website-parts'

const draft = {
  articleTopics: [{ id: 'jesus', title: 'من هو يسوع؟' }, { id: 'spirit', title: 'الروح القدس' }],
  articleContent: {
    ar: { articles: [{ title: 'ألوهية المسيح', topicId: 'jesus' }, { title: 'بدون', topicId: '' }, { title: 'يتيم', topicId: 'gone' }, { title: 'الروح', topicId: 'spirit' }] },
    en: { articles: [{ title: 'Divinity', topicId: 'jesus' }] },
    de: { articles: [] },
  },
}

describe('articles grouped by topic', () => {
  it('lists the articles of one topic with their positions', () =>
    expect(articlesIn(draft, 'ar', 'jesus')).toEqual([{ article: draft.articleContent.ar.articles[0], index: 0 }]))

  it('puts articles without a topic or with a removed topic together', () =>
    expect(articlesIn(draft, 'ar', '').map(item => item.index)).toEqual([1, 2]))

  it('removing a topic keeps its articles in every language', () => {
    const next = removeTopic(draft, 'jesus')
    expect(topicsOf(next).map(topic => topic.id)).toEqual(['spirit'])
    expect(getIn(next, ['articleContent', 'ar', 'articles', 0, 'topicId'])).toBe('')
    expect(getIn(next, ['articleContent', 'en', 'articles', 0, 'topicId'])).toBe('')
    expect(getIn(next, ['articleContent', 'ar', 'articles', 3, 'topicId'])).toBe('spirit')
    expect(draft.articleTopics).toHaveLength(2)
  })
})
