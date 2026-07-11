import test from 'node:test'
import assert from 'node:assert/strict'
import { groupProxyRoutes, inferVlessCountry, normalizeProxyState } from '../src/lib/proxy.js'

test('infers Finland for known Finnish Hiddify node without matching de inside words', () => {
  const link =
    'vless://9aa7ba20-9b43-4a22-b27b-bd80b9828111@31.56.196.40:443?flow=xtls-rprx-vision&type=tcp&headerType=none&security=reality&fp=safari&sni=31.56.196.40&pbk=-zFEwuaFlhIj3vGGXjSEF8Xx7S1Jj2eqyrqPpB_b1Eg&sid=53fdb69aefab818e#Hiddify-Reality'

  assert.equal(inferVlessCountry(link), 'FI')
})

test('infers Germany from explicit flag or country token', () => {
  assert.equal(inferVlessCountry('vless://id@example.com:443#🇩🇪 Основной'), 'DE')
  assert.equal(inferVlessCountry('vless://id@example.com:443#Germany'), 'DE')
})

test('normalizes proxy route groups and user route group links', () => {
  const state = normalizeProxyState({
    routeGroups: [{ id: 'default', name: 'default' }],
    routes: [
      {
        id: 'route-1',
        group_id: 'default',
        name: 'RU',
        kind: 'domain',
        value: '.ru',
        enabled: true,
      },
    ],
    users: [{ id: 'user-1', label: 'evgeny', enabled: true, route_groups: ['default', 'evgeny'] }],
  })

  assert.equal(state.routeGroups[0].id, 'default')
  assert.equal(state.routes[0].groupId, 'default')
  assert.deepEqual(state.users[0].routeGroups, ['default', 'evgeny'])
})

test('groups routes in supplied rows, defaults missing group ids, and sorts names in Russian', () => {
  const groups = [
    { id: 'default', name: 'Основные' },
    { id: 'extra', name: 'Дополнительные' },
  ]
  const routes = [
    { id: '3', groupId: 'extra', name: 'Яндекс' },
    { id: '1', groupId: '', name: 'Ёж' },
    { id: '4', groupId: 'unknown', name: 'Игнорировать' },
    { id: '2', name: 'Альфа' },
    { id: '5', groupId: 'extra', name: 'Бета' },
  ]

  assert.deepEqual(groupProxyRoutes(groups, routes, 'default'), [
    { ...groups[0], routes: [routes[3], routes[1]] },
    { ...groups[1], routes: [routes[4], routes[0]] },
  ])
})
