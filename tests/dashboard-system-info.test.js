import test from 'node:test'
import assert from 'node:assert/strict'
import {
  emptySystemInfo,
  normalizeSystemInfo,
  systemUsageTone,
} from '../src/lib/dashboard-system-info.js'

test('normalizes CPU usage while preserving unavailable measurements', () => {
  assert.equal(emptySystemInfo().cpu.usedPercent, null)
  for (const cpu of [{}, { used_percent: null }, { used_percent: 'invalid' }]) {
    assert.equal(normalizeSystemInfo({ cpu }).cpu.usedPercent, null)
  }
  for (const value of [0, 30.5, 100]) {
    assert.equal(normalizeSystemInfo({ cpu: { used_percent: value } }).cpu.usedPercent, value)
    assert.equal(normalizeSystemInfo({ cpu: { usedPercent: value } }).cpu.usedPercent, value)
  }
})

test('normalizes server system info payload', () => {
  const info = normalizeSystemInfo({
    hostname: 'srv',
    os: 'linux',
    arch: 'amd64',
    cpu: {
      cores: 4,
      load: { one: 0.5, five: 0.25, fifteen: 0.1 },
    },
    memory: {
      total: '1.0G',
      used: '512.0M',
      available: '512.0M',
      used_percent: 50,
      swap_used: '0B',
    },
    disk: {
      path: '/',
      total: '20.0G',
      used: '8.0G',
      free: '12.0G',
      used_percent: 40,
    },
    uptime: { human: '2d 3h 10m' },
    alerts: [
      {
        level: 'warning',
        metric: 'disk',
        message: 'Диск заполнен на 82%.',
      },
    ],
  })

  assert.equal(info.hostname, 'srv')
  assert.equal(info.cpu.cores, 4)
  assert.equal(info.memory.usedPercent, 50)
  assert.equal(info.disk.usedPercent, 40)
  assert.equal(info.uptime.human, '2d 3h 10m')
  assert.deepEqual(info.alerts, [
    {
      level: 'warning',
      metric: 'disk',
      message: 'Диск заполнен на 82%.',
    },
  ])
})

test('maps usage percent to dashboard tone', () => {
  assert.equal(systemUsageTone(30), 'ok')
  assert.equal(systemUsageTone(75), 'warning')
  assert.equal(systemUsageTone(92), 'danger')
})
