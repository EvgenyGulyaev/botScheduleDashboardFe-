import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const chatSource = readFileSync(new URL('../src/views/Chat.vue', import.meta.url), 'utf8')

test('schedules visual viewport updates once per frame and cancels pending work', () => {
  assert.match(
    chatSource,
    /const chatMobileViewportFrameScheduler = createAnimationFrameScheduler\(updateChatMobileViewport\)/,
  )
  assert.match(
    chatSource,
    /const scheduleChatMobileViewportUpdate = \(\) => chatMobileViewportFrameScheduler\.schedule\(\)/,
  )
  assert.match(
    chatSource,
    /visualViewport\?\.addEventListener\?\.\('resize', scheduleChatMobileViewportUpdate\)/,
  )
  assert.match(
    chatSource,
    /visualViewport\?\.addEventListener\?\.\('scroll', scheduleChatMobileViewportUpdate\)/,
  )
  assert.match(
    chatSource,
    /visualViewport\?\.removeEventListener\?\.\('resize', scheduleChatMobileViewportUpdate\)/,
  )
  assert.match(
    chatSource,
    /visualViewport\?\.removeEventListener\?\.\('scroll', scheduleChatMobileViewportUpdate\)/,
  )
  assert.match(
    chatSource,
    /onUnmounted\(\(\) => \{[\s\S]*?chatMobileViewportFrameScheduler\.cancel\(\)/,
  )
  assert.match(
    chatSource,
    /const updateMobileLayout = \(\) => \{[\s\S]*?updateChatMobileViewport\(\)/,
  )
})

test('constructs chat date formatters once per component setup', () => {
  assert.match(
    chatSource,
    /const messageTimeFormatter = new Intl\.DateTimeFormat\('ru-RU', \{[\s\S]*?hour: '2-digit',[\s\S]*?minute: '2-digit',[\s\S]*?\}\)\s+const formatMessageTime/,
  )
  assert.match(
    chatSource,
    /const reminderDateFormatter = new Intl\.DateTimeFormat\('ru-RU', \{[\s\S]*?day: '2-digit',[\s\S]*?month: 'short',[\s\S]*?hour: '2-digit',[\s\S]*?minute: '2-digit',[\s\S]*?\}\)\s+const formatReminderDate/,
  )
  assert.match(chatSource, /return messageTimeFormatter\.format\(date\)/)
  assert.match(chatSource, /return reminderDateFormatter\.format\(date\)/)
  assert.equal(chatSource.match(/new Intl\.DateTimeFormat/g)?.length, 2)
})

test('derives active message presentations once and serves them from an id map', () => {
  const presentationStart = chatSource.indexOf('const activeMessagePresentations = computed')
  const presentationEnd = chatSource.indexOf('const activeTimelineItems', presentationStart)
  const presentationSource = chatSource.slice(presentationStart, presentationEnd)

  assert.ok(presentationStart !== -1 && presentationEnd > presentationStart)
  assert.match(presentationSource, /activeConversation\.value\?\.members \|\| \[\]/)
  assert.match(presentationSource, /new Map\(/)
  assert.match(presentationSource, /activeFilteredMessages\.value\.map\(\(message\) => \[/)
  assert.match(presentationSource, /message\.id/)
  assert.match(presentationSource, /html: renderChatMarkdown\(message\.text\)/)
  assert.match(
    presentationSource,
    /mentions: extractChatMentions\(message\.text \|\| '', members\)/,
  )
  assert.match(
    presentationSource,
    /reactionGroups: groupChatReactions\(message\.reactions \|\| \[\]\)/,
  )
  assert.match(
    chatSource,
    /const renderMessageText = \(message\) =>\s*activeMessagePresentations\.value\.get\(message\?\.id\)\?\.html \|\| ''/,
  )
  assert.match(
    chatSource,
    /const messageMentions = \(message\) =>\s*activeMessagePresentations\.value\.get\(message\?\.id\)\?\.mentions \|\| \[\]/,
  )
  assert.match(
    chatSource,
    /const messageReactionGroups = \(message\) =>\s*activeMessagePresentations\.value\.get\(message\?\.id\)\?\.reactionGroups \|\| \[\]/,
  )
  assert.match(chatSource, /v-html="renderMessageText\(message\)"/)
  assert.equal(chatSource.match(/renderChatMarkdown\(/g)?.length, 1)
  assert.equal(chatSource.match(/extractChatMentions\(/g)?.length, 1)
  assert.equal(chatSource.match(/groupChatReactions\(/g)?.length, 1)
})
