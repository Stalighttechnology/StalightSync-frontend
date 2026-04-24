// minimal declaration for sql.js so TypeScript stops whining
// add additional members as you use them

declare module 'sql.js' {
  interface SqlJSStatic {
    Database: new (buffer?: ArrayBuffer | Uint8Array) => any;
    // there are other helpers but we only need Database for now
  }

  function initSqlJs(config?: any): Promise<SqlJSStatic>;

  export default initSqlJs;
}
