import type { ResolvedOptions } from './types'

export function createSetupLayoutsCode(
  defaultLayout: string,
  layoutInitCode = '',
  skipTopLevelRouteLayout = false,
) {
  return `
export const createGetRoutes = (router, withLayout = false) => {
  const routes = router.getRoutes()
  return withLayout ? routes : () => routes.filter(route => !route.meta.isLayout)
}

export function setupLayouts(routes) {
${layoutInitCode}
  function deepSetupLayout(routes, top = true) {
    return routes.map(route => {
      if (route.children?.length > 0) {
        route.children = deepSetupLayout(route.children, false)
      }

      if (top) {
        // unplugin-vue-router adds a top-level route to the routing group, which we should skip.
        const skipLayout = !route.component && route.children?.find(r => (r.path === '' || r.path === '/') && r.meta?.isLayout)

        if (skipLayout || route.meta?.layout === false || (${skipTopLevelRouteLayout} && route.children?.length > 0)) {
          return route
        }

        return {
          path: route.path,
          component: layouts[route.meta?.layout || '${defaultLayout}'],
          children: route.path === '/' ? [route] : [{...route, path: ''}],
          meta: { isLayout: true }
        }
      }

      if (route.meta?.layout) {
        return {
          path: route.path,
          component: layouts[route.meta.layout],
          children: [{...route, path: ''}],
          meta: { isLayout: true }
        }
      }

      return route
    })
  }

  return deepSetupLayout(routes)
}
`
}

function getClientCode(importCode: string, options: ResolvedOptions) {
  return `
${importCode}
${createSetupLayoutsCode(options.defaultLayout, '', options.skipTopLevelRouteLayout)}
`
}

export default getClientCode
