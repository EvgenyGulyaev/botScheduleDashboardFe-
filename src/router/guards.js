export const resolveAuthRedirect = ({
  isAuthenticated,
  isAdmin = false,
  isSuperAdmin = false,
  appPermissions = [],
  to,
  defaultRoute = '/chat',
}) => {
  if (!isAuthenticated && to.meta?.requiresAuth) {
    return '/login'
  }

  const hasNoAppAccess =
    isAuthenticated &&
    Array.isArray(appPermissions) &&
    appPermissions.length === 0 &&
    !isSuperAdmin

  if (
    isAuthenticated &&
    (to.path === '/login' || to.path === '/forgot-password' || to.path === '/reset-password')
  ) {
    return defaultRoute
  }

  if (hasNoAppAccess && to.meta?.requiresAuth && !to.meta?.allowNoAccess) {
    return '/no-access'
  }

  if (isAuthenticated && to.meta?.requiresAdmin && !isAdmin) {
    return defaultRoute
  }

  if (isAuthenticated && to.meta?.requiresSuperAdmin && !isSuperAdmin) {
    return defaultRoute
  }

  const canBypassAppPermission = Boolean(to.meta?.superAdminBypass && isSuperAdmin)

  if (
    isAuthenticated &&
    to.meta?.appKey &&
    Array.isArray(appPermissions) &&
    !appPermissions.includes(to.meta.appKey) &&
    !canBypassAppPermission
  ) {
    return defaultRoute
  }

  return true
}
