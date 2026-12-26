import assert from 'node:assert/strict'
import test from 'node:test'
import {
  BLOG_PATH,
  COUPLE_POST_PATH,
  EXPERIENCE_PATH,
  HOME_PATH,
  MISC_PATH,
  POST_PATH,
  SKYFALL_ALIAS_PATH,
  SKYFALL_POST_PATH,
  canonicalPath,
  canonicalUrl,
  isAppPath,
  legacyHashTarget,
  metaForPath,
  normalizePath,
  pageFromPath,
} from '../src/routes.js'

test('maps every former hash route onto a real path', () => {
  assert.equal(pageFromPath('/'), 'home')
  assert.equal(pageFromPath('/experience'), 'experience')
  assert.equal(pageFromPath('/experience/'), 'experience')
  assert.equal(pageFromPath('/misc'), 'misc')
  assert.equal(pageFromPath('/blog'), 'blog')
  assert.equal(pageFromPath(POST_PATH), 'post')
  assert.equal(pageFromPath(COUPLE_POST_PATH), 'couple-post')
  assert.equal(pageFromPath(SKYFALL_POST_PATH), 'skyfall-post')
  assert.equal(pageFromPath(SKYFALL_ALIAS_PATH), 'skyfall-post')
  assert.equal(canonicalPath(SKYFALL_ALIAS_PATH), SKYFALL_POST_PATH)
})

test('keeps old hash URLs pointing at the matching path', () => {
  assert.equal(legacyHashTarget('#/blog'), BLOG_PATH)
  assert.equal(legacyHashTarget('#/blog/bilingual-skyfall-stt-and-lora'), SKYFALL_POST_PATH)
  assert.equal(legacyHashTarget('#/blog/bilingual-lora'), SKYFALL_POST_PATH)
  assert.equal(legacyHashTarget('#/blog/couple-implementation-notes'), COUPLE_POST_PATH)
  assert.equal(legacyHashTarget('#/blog/automation-moves-at-the-speed-of-verification'), POST_PATH)
  assert.equal(legacyHashTarget('#/experience'), EXPERIENCE_PATH)
  assert.equal(legacyHashTarget('#experience'), EXPERIENCE_PATH)
  assert.equal(legacyHashTarget('#education'), `${EXPERIENCE_PATH}#education`)
  assert.equal(legacyHashTarget('#/misc'), MISC_PATH)
  assert.equal(legacyHashTarget('#registration'), null)
  assert.equal(legacyHashTarget(''), null)
})

test('gives each public page its own title, description, and canonical URL', () => {
  const pages = [
    [HOME_PATH, 'Yonghao Zhao'],
    [EXPERIENCE_PATH, 'Experience | Yonghao Zhao'],
    [MISC_PATH, 'Misc | Yonghao Zhao'],
    [BLOG_PATH, 'Blog | Yonghao Zhao'],
    [SKYFALL_POST_PATH, 'Fine-tuning Gemma 4 E2B with LoRA for a Bilingual Desktop Agent'],
    [COUPLE_POST_PATH, 'COUPLE: Implementation Notes'],
    [POST_PATH, 'RSI: It depends on the Speed of Verification'],
  ]
  const titles = new Set()
  for (const [path, titlePart] of pages) {
    const meta = metaForPath(path)
    assert.match(meta.title, new RegExp(titlePart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    assert.ok(meta.description.length > 20, `${path} needs a description`)
    titles.add(meta.title)
    assert.equal(isAppPath(path), true)
    assert.equal(normalizePath(`${path}/`), path === '/' ? '/' : path)
  }
  assert.equal(titles.size, pages.length)
  assert.equal(canonicalUrl(SKYFALL_ALIAS_PATH), `https://yonghaoz.com${SKYFALL_POST_PATH}`)
  assert.equal(canonicalUrl('/blog/'), 'https://yonghaoz.com/blog')
  assert.equal(metaForPath(SKYFALL_POST_PATH).ogType, 'article')
})
