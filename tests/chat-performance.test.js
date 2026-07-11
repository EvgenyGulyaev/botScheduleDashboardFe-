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
