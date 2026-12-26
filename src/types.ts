/**
 * Plugin options.
 */
interface Options {
  /**
   * Relative path to the directory to search for page components.
   * @default 'src/layouts'
   */
  layoutsDirs: string | string[]
  /**
   * Relative path to the pages directory.
   * @default 'src/pages'
   */
  pagesDirs: string | string[] | null
  /**
   * Valid file extensions for page components.
   * @default ['vue']
   */
  extensions: string[]
  /**
   * List of path globs to exclude when resolving pages.
   */
  exclude: string[]
  /**
   * Filename of default layout (".vue" is not needed)
   * @default 'default'
   */
  defaultLayout: string
  /**
   * Mode for importing layouts
   */
  importMode: (name: string) => 'sync' | 'async'
  /**
   * Generate TypeScript declaration for layout names
   * @default false
   */
  dts: boolean | string
  /**
   * Skip wrapping top-level routes that have children
   * @default false
   */
  skipTopLevelRouteLayout: boolean
}

export interface FileContainer {
  path: string
  files: string[]
}
export type UserOptions = Partial<Options>

export interface ResolvedOptions extends Options {}

export interface clientSideOptions {
  /**
   * layouts dir
   * @default "src/layouts"
   */
  layoutDir?: string
  /**
   * default layout
   * @default "default"
   */
  defaultLayout?: string
  /**
   * default auto resolve
   */
  importMode?: 'sync' | 'async'
  /**
   * Valid file extensions for layout components
   * @default ['vue']
   */
  extensions?: string[]
  /**
   * List of path globs to exclude
   */
  exclude?: string[]
  /**
   * Skip wrapping top-level routes that have children
   * @default false
   */
  skipTopLevelRouteLayout?: boolean
}
