import { posix } from 'node:path'
import { createSetupLayoutsCode } from './RouteLayout'
import { extensionsToGlob } from './utils'

function normalizePath(path: string) {
  return posix.normalize(`${path.startsWith('/')
    ? ''
    : '/'}${path}`)
}

interface VirtualModuleCodeOptions {
  layoutDir: string
  defaultLayout: string
  importMode: 'sync' | 'async'
  extensions?: string[]
  exclude?: string[]
  skipTopLevelRouteLayout?: boolean
}

function createVirtualGlob(
  target: string,
  isSync: boolean,
  extensions: string[],
  exclude: string[],
) {
  const extGlob = extensionsToGlob(extensions)
  const includePattern = `${target}/**/*.${extGlob}`
  if (exclude.length === 0) {
    return `import.meta.glob("${includePattern}", { eager: ${isSync} })`
  }

  const negatedExcludes = exclude.map((pattern) => {
    const clean = pattern.startsWith('!')
      ? pattern.slice(1)
      : pattern
    const abs = clean.startsWith('/')
      ? clean
      : `${target}/${clean}`
    return `!${abs}`
  })
  const patterns = [includePattern, ...negatedExcludes].map(p => `"${p}"`).join(', ')
  return `import.meta.glob([${patterns}], { eager: ${isSync} })`
}

export async function createVirtualModuleCode(
  options: VirtualModuleCodeOptions,
) {
  const {
    layoutDir,
    defaultLayout,
    importMode,
    extensions = ['vue'],
    exclude = [],
    skipTopLevelRouteLayout = false,
  } = options
  const normalizedTarget = normalizePath(layoutDir)
  const isSync = importMode === 'sync'
  const extRegex = extensions.length === 1
    ? `\\.${extensions[0]}$`
    : `\\.(${extensions.join('|')})$`

  const layoutInitCode = `  const layouts = {}
  const modules = ${createVirtualGlob(normalizedTarget, isSync, extensions, exclude)}

  Object.entries(modules).forEach(([name, module]) => {
    const key = name.replace("${normalizedTarget}/", '').replace(new RegExp("${extRegex}"), '')
    layouts[key] = ${isSync ? 'module.default' : 'module'}
  })
`

  return createSetupLayoutsCode(defaultLayout, layoutInitCode, skipTopLevelRouteLayout)
}
