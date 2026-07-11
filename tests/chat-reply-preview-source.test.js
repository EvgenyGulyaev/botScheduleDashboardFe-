import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const chatSource = readFileSync(new URL('../src/views/Chat.vue', import.meta.url), 'utf8')

test('reply preview fallback uses the active message id map', () => {
  const serverPreviewGuard = chatSource.indexOf('if (message?.replyPreview?.id)')
  const fallbackLookup = chatSource.indexOf(
    'activeMessagesById.value.get(message.replyToMessageId)',
  )

  assert.match(chatSource, /const activeMessagesById = computed\(\(\) =>\s*new Map\(/)
  assert.match(
    chatSource,
    /const source = activeMessagesById\.value\.get\(message\.replyToMessageId\)/,
  )
  assert.ok(serverPreviewGuard !== -1 && serverPreviewGuard < fallbackLookup)
})
