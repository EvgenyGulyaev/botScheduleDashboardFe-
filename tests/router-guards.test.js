import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveAuthRedirect } from '../src/router/guards.js'

test('redirects guests away from protected routes', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: false,
    to: { path: '/dashboard', meta: { requiresAuth: true } },
  })

  assert.equal(result, '/login')
})

test('redirects authenticated users away from login', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: true,
    to: { path: '/login', meta: {} },
  })

  assert.equal(result, '/chat')
})

test('redirects authenticated users to configured default route', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: true,
    defaultRoute: '/short-links',
    to: { path: '/reset-password', meta: {} },
  })

  assert.equal(result, '/short-links')
})

test('redirects users without app permission away from app routes', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: true,
    appPermissions: ['chat'],
    defaultRoute: '/chat',
    to: { path: '/alice', meta: { requiresAuth: true, appKey: 'alice' } },
  })

  assert.equal(result, '/chat')
})

test('redirects authenticated users without app permissions to access placeholder', () => {
  const loginResult = resolveAuthRedirect({
    isAuthenticated: true,
    appPermissions: [],
    defaultRoute: '/no-access',
    to: { path: '/login', meta: {} },
  })
  const appResult = resolveAuthRedirect({
    isAuthenticated: true,
    appPermissions: [],
    defaultRoute: '/no-access',
    to: { path: '/chat', meta: { requiresAuth: true, appKey: 'chat' } },
  })
  const placeholderResult = resolveAuthRedirect({
    isAuthenticated: true,
    appPermissions: [],
    defaultRoute: '/no-access',
    to: { path: '/no-access', meta: { requiresAuth: true, allowNoAccess: true } },
  })

  assert.equal(loginResult, '/no-access')
  assert.equal(appResult, '/no-access')
  assert.equal(placeholderResult, true)
})

test('allows super admin through app routes with explicit bypass', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: true,
    isAdmin: true,
    isSuperAdmin: true,
    appPermissions: ['chat'],
    defaultRoute: '/chat',
    to: { path: '/proxy', meta: { requiresAuth: true, appKey: 'proxy', superAdminBypass: true } },
  })

  assert.equal(result, true)
})

test('redirects non-super-admin users away from super-admin-only routes', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: true,
    isAdmin: true,
    isSuperAdmin: false,
    appPermissions: ['chat'],
    defaultRoute: '/chat',
    to: { path: '/dashboard', meta: { requiresAuth: true, requiresSuperAdmin: true } },
  })

  assert.equal(result, '/chat')
})

test('allows navigation when route matches auth state', () => {
  const guestResult = resolveAuthRedirect({
    isAuthenticated: false,
    to: { path: '/login', meta: {} },
  })
  const authResult = resolveAuthRedirect({
    isAuthenticated: true,
    isAdmin: true,
    appPermissions: ['messages'],
    to: { path: '/messages', meta: { requiresAuth: true } },
  })
  const adminResult = resolveAuthRedirect({
    isAuthenticated: true,
    appPermissions: ['chat', 'alice'],
    to: { path: '/alice', meta: { requiresAuth: true, appKey: 'alice' } },
  })
  const weddingResult = resolveAuthRedirect({
    isAuthenticated: true,
    appPermissions: ['chat', 'wedding'],
    to: { path: '/wedding', meta: { requiresAuth: true, appKey: 'wedding' } },
  })
  const superAdminResult = resolveAuthRedirect({
    isAuthenticated: true,
    isAdmin: true,
    isSuperAdmin: true,
    appPermissions: ['dashboard'],
    to: { path: '/dashboard', meta: { requiresAuth: true, requiresSuperAdmin: true } },
  })

  assert.equal(guestResult, true)
  assert.equal(authResult, true)
  assert.equal(adminResult, true)
  assert.equal(weddingResult, true)
  assert.equal(superAdminResult, true)
})

test('redirects guests away from /drawing', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: false,
    to: { path: '/drawing', meta: { requiresAuth: true, appKey: 'drawing' } },
  })

  assert.equal(result, '/login')
})

test('redirects authenticated user away from /drawing without drawing permission', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: true,
    isAdmin: false,
    isSuperAdmin: false,
    appPermissions: ['chat'],
    defaultRoute: '/chat',
    to: { path: '/drawing', meta: { requiresAuth: true, appKey: 'drawing' } },
  })

  assert.equal(result, '/chat')
})

test('allows authenticated user to access /drawing with drawing permission', () => {
  const result = resolveAuthRedirect({
    isAuthenticated: true,
    isAdmin: false,
    isSuperAdmin: false,
    appPermissions: ['chat', 'drawing'],
    defaultRoute: '/chat',
    to: { path: '/drawing', meta: { requiresAuth: true, appKey: 'drawing' } },
  })

  assert.equal(result, true)
})
