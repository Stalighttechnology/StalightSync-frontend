import initSqlJs from 'sql.js'

// we don't ship real types for sql.js, so treat the module as `any`.
// a declaration file (see `types/sqljs.d.ts`) provides the bare minimum
// so that the compiler stops complaining about missing typings.

let SQL: any = null
const LOCAL_WASM_FILES: Record<string, string> = {
  // Load from Vite public assets first (frontendreact/public/*)
  // These paths are stable in both dev and build output.
  'sql-wasm.wasm': '/sql-wasm.wasm',
  'sql-wasm-debug.wasm': '/sql-wasm-debug.wasm',
  'sql-wasm-browser.wasm': '/sql-wasm-browser.wasm',
  'sql-wasm-browser-debug.wasm': '/sql-wasm-browser-debug.wasm'
}
const SQLJS_CDN_BASES = [
  'https://cdn.jsdelivr.net/npm/sql.js@1.14.0/dist/',
  'https://unpkg.com/sql.js@1.14.0/dist/',
  'https://sql.js.org/dist/'
]

export const initSQL = async () => {
  if (!SQL) {
    let lastErr: any = null

    // Prefer bundler-served local wasm (works offline / behind proxies)
    try {
      SQL = await initSqlJs({
        locateFile: (file: string) => LOCAL_WASM_FILES[file] ?? file
      })
    } catch (err: any) {
      lastErr = err
      SQL = null
    }

    for (const base of SQLJS_CDN_BASES) {
      if (SQL) break
      try {
        SQL = await initSqlJs({
          locateFile: (file: string) => `${base}${file}`
        })
        break
      } catch (err: any) {
        lastErr = err
        SQL = null
      }
    }

    if (!SQL) {
      throw new Error(
        lastErr?.message ||
          'Failed to load SQL engine (sql.js wasm). Check network/CDN access.'
      )
    }
  }
  return SQL
}

export const createDatabase = async () => {
  const SQL = await initSQL()
  const db = new SQL.Database()
  try {
    db.create_function('curdate', () => new Date().toISOString().split('T')[0])
    db.create_function('curtime', () => new Date().toTimeString().split(' ')[0])
    db.create_function('now', () => new Date().toISOString().replace('T', ' ').substring(0, 19))
  } catch (e) {
    // Ignore if already defined
  }
  return db
}

export const executeQuery = async (
  query: string,
  setupStatements: string[] = []
) => {
  const db = await createDatabase()

  // Create fresh schema every run
  setupStatements
    .map(s => s?.trim())
    .filter(Boolean)
    .forEach(statement => {
      db.run(statement)
    })

  try {
    const result = db.exec(query)

    if (result.length === 0) {
      return { columns: [], values: [] }
    }

    // If multiple statements were executed, return the last resultset that
    // actually produced columns (e.g. PRAGMA/DDL + SELECT).
    for (let i = result.length - 1; i >= 0; i--) {
      const r = result[i]
      if (r?.columns?.length) {
        return { columns: r.columns, values: r.values }
      }
    }

    return {
      columns: result[0].columns,
      values: result[0].values
    }
  } catch (err: any) {
    throw new Error(err.message)
  }
}
