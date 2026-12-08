'use client'
import React from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { sqlSections } from '@/lib/sql-data'
import { executeQuery } from '@/lib/sql-engine'
import { datasets } from '@/lib/sql-datasets'
import { authenticatedFetch, createProblemSubmission, fetchProblemSubmissions, findLatestProblemSubmission, getProblemSubmissionKey } from '@/lib/api'
import { Check, ArrowRight } from 'lucide-react'
const tableSchemas: Record<string, Record<string, string>> = {
  customers: {
    customer_id: 'INT',
    customer_name: 'VARCHAR',
    city: 'VARCHAR',
    country: 'VARCHAR',
    contact_name: 'VARCHAR'
  },
  employees: {
    employee_id: 'INT',
    employee_name: 'VARCHAR',
    salary: 'REAL',
    department_id: 'INT',
    manager_id: 'INT'
  },
  orders: {
    order_id: 'INT',
    customer_id: 'INT',
    order_date: 'TEXT',
    employee_id: 'INT'
  },
  products: {
    product_id: 'INT',
    product_name: 'VARCHAR',
    price: 'REAL',
    category_id: 'INT'
  },
  departments: {
    department_id: 'INT',
    department_name: 'VARCHAR'
  },
  categories: {
    category_id: 'INT',
    category_name: 'VARCHAR'
  },
  order_details: {
    order_id: 'INT',
    product_id: 'INT',
    quantity: 'INT'
  }
}
export default function SqlSectionPage() {
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams] = useSearchParams()

  const sectionId = params.section as string
  const selectedProblemId = searchParams.get('problem')
  const [showHint, setShowHint] = React.useState(false)
  const [completedIds, setCompletedIds] = React.useState<number[]>([])
  const [query, setQuery] = React.useState('')
  const [result, setResult] = React.useState<any>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [ranOnce, setRanOnce] = React.useState(false)
  const [submissionModal, setSubmissionModal] = React.useState<{
    open: boolean
    status: 'passed' | 'failed' | 'no_tests' | 'error'
    title: string
    message?: string
  }>({
    open: false,
    status: 'no_tests',
    title: ''
  })
  const [sampleCustomers, setSampleCustomers] = React.useState<any>(null)
  const [sampleOrders, setSampleOrders] = React.useState<any>(null)
  const [sampleProducts, setSampleProducts] = React.useState<any>(null)
  const [sampleEmployees, setSampleEmployees] = React.useState<any>(null)
  const [sampleDepartments, setSampleDepartments] = React.useState<any>(null)
  const [sampleCategories, setSampleCategories] = React.useState<any>(null)
  const [sampleOrderDetails, setSampleOrderDetails] = React.useState<any>(null)
  const [sampleError, setSampleError] = React.useState<string | null>(null)
  const [showSuccessPopup, setShowSuccessPopup] = React.useState(false)
  const [showCheckmark, setShowCheckmark] = React.useState(false)
  const section = sqlSections.find(s => s.id === sectionId)

  if (!section) {
    return <div className="p-8">Section not found</div>
  }

  const selectedProblem = section.problems.find(
    p => p.id.toString() === selectedProblemId
  )

  // Load/save completion state per section from localStorage + backend
  React.useEffect(() => {
    if (typeof window === 'undefined') return
    const key = `sql-section-completed-${sectionId}`
    let initial: number[] = []
    try {
      const raw = window.localStorage.getItem(key)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          initial = parsed.filter((x: any) => typeof x === 'number')
          setCompletedIds(initial)
        }
      }
    } catch {
      // ignore
    }

    ; (async () => {
      try {
        const subs = await fetchProblemSubmissions()
        const merged = new Set<number>(initial)

        subs.forEach((sub: any) => {
          const problemId = sub.problem_id as string | undefined
          if (!problemId) return
          const parts = problemId.split('-')
          if (parts[0] !== 'sql') return
          const topic = parts.slice(1, -1).join('-')
          const pid = Number(parts[parts.length - 1])
          if (topic === sectionId && !Number.isNaN(pid)) {
            merged.add(pid)
          }
        })

        const mergedArr = Array.from(merged)
        setCompletedIds(mergedArr)
        persistCompleted(mergedArr)
      } catch {
        // ignore backend failures, keep local progress
      }
    })()
  }, [sectionId])

  const persistCompleted = (ids: number[]) => {
    if (typeof window === 'undefined') return
    const key = `sql-section-completed-${sectionId}`
    try {
      window.localStorage.setItem(key, JSON.stringify(ids))
    } catch {
      // ignore
    }
  }

  React.useEffect(() => {
    setQuery('')
    setResult(null)
    setError(null)
    setLoading(false)
    setRanOnce(false)
    setSubmissionModal(prev => ({ ...prev, open: false }))
    setShowHint(false)
    setSampleCustomers(null)
    setSampleOrders(null)
    setSampleProducts(null)
    setSampleEmployees(null)
    setSampleDepartments(null)
    setSampleCategories(null)
    setSampleOrderDetails(null)
    setSampleError(null)
    setShowSuccessPopup(false)

    if (!selectedProblem) return

    let cancelled = false
      ; (async () => {
        try {
          const submissions = await fetchProblemSubmissions()
          const fullProblemId = getProblemSubmissionKey('sql', sectionId, selectedProblem.id)
          const savedSubmission = findLatestProblemSubmission(submissions, fullProblemId)

          if (!cancelled && savedSubmission) {
            setQuery(String(savedSubmission.code ?? ''))
          }
        } catch {
          // Keep the editor empty if the saved review payload is unavailable.
        }
      })()

    return () => {
      cancelled = true
    }
  }, [sectionId, selectedProblemId])

  React.useEffect(() => {
    if (showSuccessPopup) {
      setShowCheckmark(false)
      const timer = setTimeout(() => setShowCheckmark(true), 200)
      return () => clearTimeout(timer)
    }
  }, [showSuccessPopup])

  React.useEffect(() => {
    if (!selectedProblem) return

    let cancelled = false
      ; (async () => {
        try {
          const setupStatements =
            datasets[(selectedProblem.dataset as string) || 'basic'] || []
          const customersRes = await executeQuery(
            'SELECT customer_id, customer_name, city, country, contact_name FROM customers;',
            setupStatements
          )
          const ordersRes = await executeQuery(
            'SELECT order_id, customer_id, order_date, employee_id FROM orders;',
            setupStatements
          )
          const productsRes = await executeQuery(
            'SELECT product_id, product_name, price, category_id FROM products;',
            setupStatements
          )
          const employeesRes = await executeQuery(
            'SELECT employee_id, employee_name, salary, department_id, manager_id FROM employees;',
            setupStatements
          )
          const departmentsRes = await executeQuery(
            'SELECT department_id, department_name FROM departments;',
            setupStatements
          )
          const categoriesRes = await executeQuery(
            'SELECT category_id, category_name FROM categories;',
            setupStatements
          )
          const orderDetailsRes = await executeQuery(
            'SELECT order_id, product_id, quantity FROM order_details;',
            setupStatements
          )

          if (cancelled) return
          setSampleCustomers(customersRes)
          setSampleOrders(ordersRes)
          setSampleProducts(productsRes)
          setSampleEmployees(employeesRes)
          setSampleDepartments(departmentsRes)
          setSampleCategories(categoriesRes)
          setSampleOrderDetails(orderDetailsRes)
          setSampleError(null)
        } catch (err: any) {
          if (cancelled) return
          setSampleError(err?.message || 'Failed to load sample data.')
          setSampleCustomers(null)
          setSampleOrders(null)
          setSampleProducts(null)
          setSampleEmployees(null)
          setSampleDepartments(null)
          setSampleCategories(null)
          setSampleOrderDetails(null)
        }
      })()

    return () => {
      cancelled = true
    }
  }, [selectedProblemId])

  const normalize = (rows: any[][]) =>
    rows.map(row => row.map(cell => String(cell)))

  const buildAutoHint = (title: string): string => {
    const lower = title.toLowerCase()
    if (lower.includes('count')) return 'Hint: Use COUNT() with an appropriate WHERE/GROUP BY clause.'
    if (lower.includes('sum')) return 'Hint: Use SUM(column) with GROUP BY when aggregating.'
    if (lower.includes('average') || lower.includes('avg')) return 'Hint: Use AVG(column) to get average values.'
    if (lower.includes('order') && lower.includes('by')) return 'Hint: Use ORDER BY with ASC or DESC as needed.'
    if (lower.includes('group')) return 'Hint: Combine GROUP BY with aggregate functions.'
    if (lower.includes('join')) return 'Hint: Use JOIN ... ON matching key columns between tables.'
    if (lower.includes('where')) return 'Hint: Filter rows using a WHERE condition.'
    if (lower.includes('between')) return 'Hint: Use BETWEEN for range conditions.'
    if (lower.includes('like')) return "Hint: Use LIKE with % or _ wildcards for pattern matching."
    if (lower.includes('max')) return 'Hint: Use MAX(column) to get the highest value.'
    if (lower.includes('min')) return 'Hint: Use MIN(column) to get the lowest value.'
    if (lower.includes('delete')) return 'Hint: Use DELETE FROM table WHERE condition.'
    if (lower.includes('update')) return 'Hint: Use UPDATE table SET column = value WHERE condition.'
    if (lower.includes('insert')) return 'Hint: Use INSERT INTO table (columns...) VALUES (...).'
    if (lower.includes('distinct')) return 'Hint: Use SELECT DISTINCT column to remove duplicates.'
    return 'Hint: Start by identifying the needed columns and tables, then combine SELECT, FROM, WHERE, and optional GROUP BY / ORDER BY clauses.'
  }

  const handleFormat = () => {
    if (!query.trim()) return

    const keywords = [
      'select',
      'from',
      'where',
      'group by',
      'order by',
      'inner join',
      'left join',
      'right join',
      'on',
      'having',
      'limit',
      'and',
      'or',
      'not',
      'as'
    ]

    let formatted = query.trim().replace(/\s+/g, ' ')

    keywords.forEach(k => {
      const pattern = k.replace(' ', '\\s+')
      const re = new RegExp(`\\b${pattern}\\b`, 'ig')
      formatted = formatted.replace(re, k.toUpperCase())
    })

    setQuery(formatted)
  }

  const handleClear = () => {
    setQuery('')
    setResult(null)
    setError(null)
    setRanOnce(false)
  }

  const handleSuccessClose = () => {
    if (!selectedProblem) {
      setShowSuccessPopup(false)
      return
    }

    setShowSuccessPopup(false)

    const idx = section.problems.findIndex(
      p => p.id === selectedProblem.id
    )
    const next = idx >= 0 ? section.problems[idx + 1] : null

    if (next) {
      navigate(
        `/learn-practice/sql/${sectionId}?problem=${next.id}`
      )
    } else {
      navigate(`/learn-practice/sql/${sectionId}`)
    }
  }

  const handleRun = async () => {
    if (!selectedProblem) return

    setError(null)
    setLoading(true)
    setRanOnce(true)

    const normalizeQuery = (q: string) =>
      q
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\s*;\s*$/, '')

    try {

      // =====================================================
      // 🔥 TABLE CONSTRAINTS (syntax validation only)
      // =====================================================

      if (sectionId === 'table-constraints') {

        const normalizeDDL = (q: string) =>
          q
            .trim()
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .replace(/\b(integer|bigint|smallint)\b/g, 'int')
            .replace(/\bvarchar\(\d+\)|\bvarchar\b|\btext\b|\bstring\b/g, 'varchar')
            .replace(/\s*\(\s*/g, ' (')
            .replace(/\s*\)\s*/g, ')')
            .replace(/\s*,\s*/g, ', ')
            .replace(/;$/, '')

        const userQuery = normalizeQuery(query)
        const expectedQuery = normalizeQuery(selectedProblem.expectedQuery || '')

        if (userQuery === expectedQuery || normalizeDDL(query) === normalizeDDL(selectedProblem.expectedQuery || '')) {
          setResult({
            columns: ['status'],
            values: [[
              selectedProblem.successMessage ||
              'Constraint syntax is correct ✔'
            ]]
          })
        } else {
          setResult({
            columns: ['status'],
            values: [[
              selectedProblem.errorMessage ||
              'Query syntax is incorrect ✖'
            ]]
          })
        }

        setLoading(false)
        return
      }


      // =====================================================
      // 🔥 COMMAND CATEGORIES (some commands unsupported)
      // =====================================================

      if (sectionId === 'command-categories') {

        const syntaxOnlyIds = [
          9, 13, 14, 15, 18, 19, 20
        ]

        if (syntaxOnlyIds.includes(selectedProblem.id)) {

          const userQuery = normalizeQuery(query)
          const expected = normalizeQuery(selectedProblem.expectedQuery || '')

          const isValid = userQuery.includes(expected)

          if (isValid) {
            setResult({
              columns: ['status'],
              values: [[
                selectedProblem.successMessage ||
                'Command syntax looks correct ✔'
              ]]
            })
          } else {
            setResult({
              columns: ['status'],
              values: [[
                selectedProblem.errorMessage ||
                'Command syntax does not match expected pattern ✖'
              ]]
            })
          }

          setLoading(false)
          return
        }
      }


    // =====================================================
    // 🔥 STORED PROCEDURES & VIEWS (syntax only)
    // =====================================================

    if (sectionId === 'stored-procedures' || sectionId === 'views') {
      const normalizeDDL = (q: string) => {
        let str = q.trim().toLowerCase().replace(/\s+/g, ' ')
        str = str
          .replace(/\b(integer|bigint|smallint)\b/g, 'int')
          .replace(/\bvarchar\(\d+\)|\bvarchar\b|\btext\b|\bstring\b/g, 'varchar')
          .replace(/strftime\s*\(\s*['"]%m['"]\s*,\s*order_date\s*\)\s*=\s*(?:printf\s*\(\s*['"]%02d['"]\s*,\s*)?([a-z0-9_]+)\s*\)?/gi, 'month(order_date) = $1')
          .replace(/strftime\s*\(\s*['"]%y['"]\s*,\s*order_date\s*\)\s*=\s*(?:cast\s*\(\s*)?([a-z0-9_]+)(?:\s+as\s+[a-z0-9_]+\s*\))?/gi, 'year(order_date) = $1')

        const headerMatch = str.match(/(?:procedure|function)\s+[a-z0-9_]+\s*\(([^)]+)\)/i)
        if (headerMatch && headerMatch[1]) {
          const paramsList = headerMatch[1].split(',')
          paramsList.forEach((paramStr, idx) => {
            const match = paramStr.trim().match(/(?:in\s+|out\s+|inout\s+)?([a-z0-9_]+)\s+/i)
            if (match && match[1]) {
              const paramName = match[1].toLowerCase()
              if (!['int', 'integer', 'varchar', 'text', 'real', 'float', 'double', 'boolean'].includes(paramName)) {
                const paramRegex = new RegExp(`\\b${paramName}\\b`, 'gi')
                str = str.replace(paramRegex, `p${idx + 1}`)
              }
            }
          })
        }
        return str
          .replace(/\b(integer|bigint|smallint)\b/g, 'int')
          .replace(/\bvarchar\(\d+\)|\bvarchar\b|\btext\b|\bstring\b/g, 'varchar')
          .replace(/\bprocedure\s+[a-z0-9_]+/gi, 'procedure proc')
          .replace(/\bfunction\s+[a-z0-9_]+/gi, 'function func')
          .replace(/\bview\s+[a-z0-9_]+/gi, 'view vw')
          .replace(/\b(deterministic|reads sql data|no sql|modifies sql data|not deterministic)\b/gi, '')
          .replace(/\bbegin\b|\bend\b/gi, '')
          .replace(/\b(o\.|orders\.)?order_date\s*,\s*/gi, '')
          .replace(/coalesce\s*\(\s*(sum\([^)]+\))\s*,\s*0\s*\)/gi, '$1')
          .replace(/price\s*\*\s*\(\s*1\s*\+\s*([a-z0-9_]+)\s*\/\s*100\s*\)/gi, 'price + (price * $1 / 100)')
          .replace(/insert into ([a-z0-9_]+)\s*\([^)]+\)/gi, 'insert into $1')
          .replace(/\(\s+/g, '(')
          .replace(/\s+\)/g, ')')
          .replace(/\s*=\s*/g, '=')
          .replace(/;/g, '')
          .replace(/\s+/g, ' ')
          .trim()
      }

      const userQuery = normalizeQuery(query)
      const expectedQuery = normalizeQuery(selectedProblem.expectedQuery || '')

      if (userQuery === expectedQuery || normalizeDDL(query) === normalizeDDL(selectedProblem.expectedQuery || '')) {
        setResult({
          columns: ['status'],
          values: [['Procedure / Function / View syntax is correct ✔']]
        })
      } else {
        setResult({
          columns: ['status'],
          values: [['Incorrect procedure/view syntax ✖']]
        })
      }

        setLoading(false)
        return
      }

      // =====================================================
      // 🔥 SECURITY & USERS (syntax only)
      // =====================================================

      if (sectionId === 'security-users') {
        const normalizeUser = (q: string) =>
          normalizeQuery(q)
            .replace(/@\s*'[^']+'/g, '')
            .replace(/@\s*"[^"]+"/g, '')
            .replace(/identified by\s*'[^']+'/gi, '')
            .replace(/identified by\s*"[^"]+"/gi, '')
            .replace(/\s+/g, ' ')
            .trim()

        const userQuery = normalizeQuery(query)
        const expectedQuery = normalizeQuery(selectedProblem.expectedQuery || '')

        if (userQuery === expectedQuery || normalizeUser(query) === normalizeUser(selectedProblem.expectedQuery || '')) {
          setResult({
            columns: ['status'],
            values: [['Security command syntax is correct ✔']]
          })
        } else {
          setResult({
            columns: ['status'],
            values: [['Incorrect security/privilege syntax ✖']]
          })
        }

        setLoading(false)
        return
      }

      // =====================================================
      // 🔥 TRANSACTIONS (syntax & structure validation)
      // =====================================================

      if (sectionId === 'transactions') {
        const u = query.trim().toLowerCase().replace(/\s+/g, ' ').replace(/;/g, '')
        let isTxCorrect = false

        if (selectedProblem.id === 1) {
          isTxCorrect = u.includes('begin') || u.includes('start transaction')
        } else if (selectedProblem.id === 2) {
          isTxCorrect = u.includes('commit')
        } else if (selectedProblem.id === 3) {
          isTxCorrect = u.includes('rollback')
        } else if (selectedProblem.id === 4) {
          isTxCorrect = (u.includes('begin') || u.includes('start')) && u.includes('insert into customers')
        } else if (selectedProblem.id === 5) {
          isTxCorrect = (u.includes('begin') || u.includes('start')) && u.includes('update employees')
        } else if (selectedProblem.id === 6) {
          isTxCorrect = (u.includes('begin') || u.includes('start')) && u.includes('delete from products')
        } else if (selectedProblem.id === 7) {
          isTxCorrect = u.includes('savepoint') && u.includes('sp1')
        } else if (selectedProblem.id === 8) {
          isTxCorrect = u.includes('rollback to') && u.includes('sp1')
        } else if (selectedProblem.id === 9) {
          isTxCorrect = u.includes('release') && u.includes('sp1')
        } else if (selectedProblem.id === 10) {
          isTxCorrect = (u.includes('begin') || u.includes('start')) && u.includes('insert into products') && u.includes('commit')
        } else {
          isTxCorrect = normalizeQuery(query) === normalizeQuery(selectedProblem.expectedQuery || '')
        }

        if (isTxCorrect) {
          setResult({
            columns: ['status'],
            values: [['Transaction syntax is correct ✔']]
          })
        } else {
          setResult({
            columns: ['status'],
            values: [['Incorrect transaction command syntax ✖']]
          })
        }

        setLoading(false)
        return
      }


      // =====================================================
      // 🔥 NORMAL SQL EXECUTION (SQLite)
      // =====================================================

      const setupStatements =
        datasets[(selectedProblem.dataset as string) || 'basic'] || []

      const res = await executeQuery(query, setupStatements)

      setResult(res)

    } catch (err: any) {

      setError(err.message)

      setResult({
        columns: ['error'],
        values: [[err.message]]
      })

    }

    setLoading(false)
  }

  const handleSubmit = async () => {
    if (!selectedProblem) return

    setError(null)
    setLoading(true)
    setSubmissionModal(prev => ({ ...prev, open: false }))

    const normalizeQuery = (q: string) =>
      q
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\s*=\s*/g, '=')
        .replace(/;$/, '')

    const normalize = (rows: any[][]) =>
      rows.map(row => row.map(cell => String(cell)))

    try {

      const markSolved = async () => {
        if (!completedIds.includes(selectedProblem.id)) {
          const updated = [...completedIds, selectedProblem.id]
          setCompletedIds(updated)
          persistCompleted(updated)
        }

        try {
          await createProblemSubmission({
            problemType: 'sql',
            topic: sectionId,
            problemId: selectedProblem.id.toString(),
            language: 'sql',
            code: query,
            status: 'passed',
            difficulty: selectedProblem.difficulty,
          })
        } catch (submitErr) {
          console.error('Error submitting SQL problem progress:', submitErr)
        }
      }

      // =====================================================
      // 🔥 SYNTAX MATCHING SECTIONS
      // =====================================================

    const normalizeDDL = (q: string) => {
      let str = q.trim().toLowerCase().replace(/\s+/g, ' ')
      str = str
        .replace(/\b(integer|bigint|smallint)\b/g, 'int')
        .replace(/\bvarchar\(\d+\)|\bvarchar\b|\btext\b|\bstring\b/g, 'varchar')
        .replace(/strftime\s*\(\s*['"]%m['"]\s*,\s*order_date\s*\)\s*=\s*(?:printf\s*\(\s*['"]%02d['"]\s*,\s*)?([a-z0-9_]+)\s*\)?/gi, 'month(order_date) = $1')
        .replace(/strftime\s*\(\s*['"]%y['"]\s*,\s*order_date\s*\)\s*=\s*(?:cast\s*\(\s*)?([a-z0-9_]+)(?:\s+as\s+[a-z0-9_]+\s*\))?/gi, 'year(order_date) = $1')

      const headerMatch = str.match(/(?:procedure|function)\s+[a-z0-9_]+\s*\(([^)]+)\)/i)
      if (headerMatch && headerMatch[1]) {
        const paramsList = headerMatch[1].split(',')
        paramsList.forEach((paramStr, idx) => {
          const match = paramStr.trim().match(/(?:in\s+|out\s+|inout\s+)?([a-z0-9_]+)\s+/i)
          if (match && match[1]) {
            const paramName = match[1].toLowerCase()
            if (!['int', 'integer', 'varchar', 'text', 'real', 'float', 'double', 'boolean'].includes(paramName)) {
              const paramRegex = new RegExp(`\\b${paramName}\\b`, 'gi')
              str = str.replace(paramRegex, `p${idx + 1}`)
            }
          }
        })
      }
      return str
        .replace(/\b(integer|bigint|smallint)\b/g, 'int')
        .replace(/\bvarchar\(\d+\)|\bvarchar\b|\btext\b|\bstring\b/g, 'varchar')
        .replace(/\bprocedure\s+[a-z0-9_]+/gi, 'procedure proc')
        .replace(/\bfunction\s+[a-z0-9_]+/gi, 'function func')
        .replace(/\bview\s+[a-z0-9_]+/gi, 'view vw')
        .replace(/\b(deterministic|reads sql data|no sql|modifies sql data|not deterministic)\b/gi, '')
        .replace(/\bbegin\b|\bend\b/gi, '')
        .replace(/\b(o\.|orders\.)?order_date\s*,\s*/gi, '')
        .replace(/coalesce\s*\(\s*(sum\([^)]+\))\s*,\s*0\s*\)/gi, '$1')
        .replace(/price\s*\*\s*\(\s*1\s*\+\s*([a-z0-9_]+)\s*\/\s*100\s*\)/gi, 'price + (price * $1 / 100)')
        .replace(/insert into ([a-z0-9_]+)\s*\([^)]+\)/gi, 'insert into $1')
        .replace(/\(\s+/g, '(')
        .replace(/\s+\)/g, ')')
        .replace(/\s*=\s*/g, '=')
        .replace(/;/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    }

    const syntaxSections = ['table-constraints', 'stored-procedures', 'views', 'security-users', 'transactions']
    const isCommandSyntax = sectionId === 'command-categories' && [9, 13, 14, 15, 18, 19, 20].includes(selectedProblem.id)
    const isSyntaxOnly = syntaxSections.includes(sectionId) || isCommandSyntax

      const normalizeUser = (q: string) =>
        normalizeQuery(q)
          .replace(/@\s*'[^']+'/g, '')
          .replace(/@\s*"[^"]+"/g, '')
          .replace(/identified by\s*'[^']+'/gi, '')
          .replace(/identified by\s*"[^"]+"/gi, '')
          .replace(/\s+/g, ' ')
          .trim()

      if (isSyntaxOnly && selectedProblem.expectedQuery) {
        const userQuery = normalizeQuery(query)
        const expectedQuery = normalizeQuery(selectedProblem.expectedQuery)

        let isCorrect =
          userQuery === expectedQuery ||
          normalizeDDL(query) === normalizeDDL(selectedProblem.expectedQuery) ||
          normalizeUser(query) === normalizeUser(selectedProblem.expectedQuery)
        if (isCommandSyntax) {
          isCorrect = userQuery.includes(expectedQuery) || normalizeDDL(query).includes(normalizeDDL(selectedProblem.expectedQuery))
        }
        if (sectionId === 'transactions') {
          const u = query.trim().toLowerCase().replace(/\s+/g, ' ').replace(/;/g, '')
          if (selectedProblem.id === 1) isCorrect = u.includes('begin') || u.includes('start transaction')
          else if (selectedProblem.id === 2) isCorrect = u.includes('commit')
          else if (selectedProblem.id === 3) isCorrect = u.includes('rollback')
          else if (selectedProblem.id === 4) isCorrect = (u.includes('begin') || u.includes('start')) && u.includes('insert into customers')
          else if (selectedProblem.id === 5) isCorrect = (u.includes('begin') || u.includes('start')) && u.includes('update employees')
          else if (selectedProblem.id === 6) isCorrect = (u.includes('begin') || u.includes('start')) && u.includes('delete from products')
          else if (selectedProblem.id === 7) isCorrect = u.includes('savepoint') && u.includes('sp1')
          else if (selectedProblem.id === 8) isCorrect = u.includes('rollback to') && u.includes('sp1')
          else if (selectedProblem.id === 9) isCorrect = u.includes('release') && u.includes('sp1')
          else if (selectedProblem.id === 10) isCorrect = (u.includes('begin') || u.includes('start')) && u.includes('insert into products') && u.includes('commit')
        }

        if (isCorrect) {
          await markSolved()
          setSubmissionModal({
            open: true,
            status: 'passed',
            title: 'Accepted',
            message: sectionId === 'table-constraints' ? 'Constraint syntax is correct.' : 'Query matches expected syntax.'
          })
          setShowSuccessPopup(true)
        } else {
          setSubmissionModal({
            open: true,
            status: 'failed',
            title: 'Wrong Answer',
            message: sectionId === 'table-constraints' ? 'Query does not match expected constraint syntax.' : 'Query does not match expected syntax.'
          })
        }

        setLoading(false)
        return
      }

      // =====================================================
      // 🔥 NORMAL SQL JUDGE (SQLite sections)
      // =====================================================

      const setupStatements =
        datasets[(selectedProblem.dataset as string) || 'basic'] || []

      // =====================================================
      // 🔥 DYNAMIC DATE/TIME PROBLEMS (Problems 60 & 61)
      // =====================================================
      if (selectedProblem.id === 60 || selectedProblem.id === 61) {
        const studentResult = await executeQuery(query, setupStatements)
        setResult(studentResult)
        const val = studentResult.values?.[0]?.[0] ? String(studentResult.values[0][0]) : ''
        const isDate60 = selectedProblem.id === 60 && (/^\d{4}-\d{2}-\d{2}$/.test(val) || val === 'YYYY-MM-DD' || val === '2023-01-01')
        const isTime61 = selectedProblem.id === 61 && (/^\d{2}:\d{2}:\d{2}$/.test(val) || val === 'HH:MM:SS' || val === '00:00:00')

        if (isDate60 || isTime61) {
          await markSolved()
          setSubmissionModal({
            open: true,
            status: 'passed',
            title: 'Accepted',
            message: 'Output matches expected result.'
          })
          setShowSuccessPopup(true)
          setLoading(false)
          return
        }
      }

      if (selectedProblem.expectedQuery) {
        const studentResult = await executeQuery(query, setupStatements)
        const expectedResult = await executeQuery(selectedProblem.expectedQuery, setupStatements)

        setResult(studentResult)

        let actual = normalize(studentResult.values || [])
        let expected = normalize(expectedResult.values || [])

        if (query.trim().toUpperCase().startsWith('EXPLAIN')) {
          const normExplain = (str: string) =>
            str
              .toLowerCase()
              .replace(/\b(departments|employees|customers|orders|products|categories|order_details)\b/gi, 'tbl')
              .replace(/\b[a-z]{1,3}\b/gi, 'tbl')
              .replace(/\s+/g, ' ')
              .trim()

          let actualDetails = (studentResult.values || []).map((r: any) => normExplain(String(r[r.length - 1])))
          let expectedDetails = (expectedResult.values || []).map((r: any) => normExplain(String(r[r.length - 1])))
          if (selectedProblem.ignoreOrder) {
            actualDetails.sort()
            expectedDetails.sort()
          }
          if (JSON.stringify(actualDetails) === JSON.stringify(expectedDetails)) {
            await markSolved()
            setSubmissionModal({
              open: true,
              status: 'passed',
              title: 'Accepted',
              message: 'Query plan matches expected execution plan.'
            })
            setShowSuccessPopup(true)
            setLoading(false)
            return
          }
        }

        if (selectedProblem.ignoreOrder) {
          actual = [...actual].sort((a, b) =>
            JSON.stringify(a).localeCompare(JSON.stringify(b))
          )
          expected = [...expected].sort((a, b) =>
            JSON.stringify(a).localeCompare(JSON.stringify(b))
          )
        }

        if (JSON.stringify(actual) === JSON.stringify(expected)) {
          await markSolved()
          setSubmissionModal({
            open: true,
            status: 'passed',
            title: 'Accepted',
            message: 'Output matches expected result.'
          })
          setShowSuccessPopup(true)
        } else {
          setSubmissionModal({
            open: true,
            status: 'failed',
            title: 'Wrong Answer',
            message: 'Output does not match expected result.'
          })
        }

        setLoading(false)
        return
      }

      if (!selectedProblem.testCases || selectedProblem.testCases.length === 0) {

        setSubmissionModal({
          open: true,
          status: 'no_tests',
          title: 'No test cases configured',
          message: 'This problem does not have judge test cases yet.'
        })

        setLoading(false)
        return
      }

      const res = await executeQuery(query, setupStatements)

      setResult(res)

      let allPassed = true

      for (const test of selectedProblem.testCases) {

        let actual = normalize(res.values || [])
        let expected = normalize(test.expectedResult || [])
        if (selectedProblem.ignoreOrder) {

          actual = [...actual].sort((a, b) =>
            JSON.stringify(a).localeCompare(JSON.stringify(b))
          )

          expected = [...expected].sort((a, b) =>
            JSON.stringify(a).localeCompare(JSON.stringify(b))
          )
        }

        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          allPassed = false
          break
        }
      }

      if (allPassed) {

        await markSolved()

        setSubmissionModal({
          open: true,
          status: 'passed',
          title: 'Accepted',
          message: 'All test cases passed.'
        })

        setShowSuccessPopup(true)

      } else {

        setSubmissionModal({
          open: true,
          status: 'failed',
          title: 'Wrong Answer',
          message: 'Some test cases failed.'
        })

      }

    } catch (err: any) {

      setError(err.message)

      setSubmissionModal({
        open: true,
        status: 'error',
        title: 'Execution Error',
        message: err?.message || 'Something went wrong while executing your query.'
      })
    }

    setLoading(false)
  }

  /* ==========================================================
     🔥 SOLVING PAGE (Split Layout)
  ========================================================== */
  if (selectedProblem) {
    return (
      <div className="min-h-screen lg:h-screen flex flex-col lg:flex-row bg-gray-100 overflow-y-auto lg:overflow-hidden p-3 sm:p-4 lg:p-0 gap-4 lg:gap-0">
        {/* LEFT PANEL */}
        <div className="w-full lg:w-2/5 bg-white border border-gray-200 lg:border-none rounded-2xl lg:rounded-none p-4 sm:p-6 space-y-6 lg:h-full lg:overflow-y-auto shadow-sm lg:shadow-none">
          {/* Title */}
          <div className="flex justify-between items-start gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex-1 min-w-0 break-words">
              Q{selectedProblem.id}. {selectedProblem.title}
            </h1>

            <div className="flex flex-col sm:flex-row gap-1.5 items-end sm:items-center flex-shrink-0">
              <span
                className={`px-3 py-1 text-xs rounded-full ${selectedProblem.difficulty === 'Easy'
                    ? 'bg-green-100 text-green-800'
                    : selectedProblem.difficulty === 'Medium'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}
              >
                {selectedProblem.difficulty}
              </span>
              {completedIds.includes(selectedProblem.id) && (
                <span className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  Completed
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="text-gray-600 text-sm leading-relaxed">
            Write an SQL query to solve this problem using the available tables.
          </div>

          <div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHint(!showHint)}
              className="mt-3 bg-yellow-50 border-yellow-200 text-yellow-800 hover:bg-yellow-100"
            >
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </Button>
          </div>
          {showHint && (
            <div className="mt-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
              💡 {selectedProblem.hint || buildAutoHint(selectedProblem.title)}
            </div>
          )}

          {/* Allowed Tables / Context */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">
              Available Tables
            </h3>

            {selectedProblem.tables && selectedProblem.tables.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedProblem.tables.map(table => (
                  <span
                    key={table}
                    className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-md"
                  >
                    {table}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-xs text-gray-500">
                {selectedProblem.expectedQuery
                  ? 'This is a syntax-focused question. Use the description and hint to write the correct SQL command.'
                  : 'No specific tables are required for this question.'}
              </div>
            )}
          </div>

          {/* Table Structure + Sample Data */}
          {selectedProblem.tables && selectedProblem.tables.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">
                Table Structure
              </h3>

              {selectedProblem.tables
                .filter(table => tableSchemas[table])
                .map(table => (
                  <div
                    key={table}
                    className="border rounded-lg overflow-hidden text-sm mb-4"
                  >
                    <div className="bg-gray-50 px-4 py-2 font-medium border-b">
                      {table}
                    </div>

                    <table className="w-full text-left">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-2">Column</th>
                          <th className="p-2">Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(tableSchemas[table]).map(
                          ([column, type], index) => (
                            <tr key={index} className="border-t">
                              <td className="p-2">{column}</td>
                              <td className="p-2 text-gray-500">{type}</td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                ))}
            </div>
          )}

          {/* Expected Output Sample / Syntax Info */}
          {selectedProblem.testCases &&
            selectedProblem.testCases[0]?.expectedResult ? (
            <div className="mt-6">
              <h3 className="font-semibold text-gray-800 mb-3">
                Expected Output (Sample)
              </h3>
              {selectedProblem.testCases[0].expectedResult.length === 0 ? (
                <div className="border rounded-lg p-3 text-sm bg-gray-50 text-gray-700">
                  This query is expected to return no rows (empty result set).
                </div>
              ) : (
                <div className="border rounded-lg overflow-hidden text-sm">
                  <table className="w-full text-left">
                    <thead className="bg-gray-100">
                      <tr>
                        {selectedProblem.testCases[0].expectedResult[0].map(
                          (_: any, idx: number) => (
                            <th key={idx} className="p-2">
                              {`col${idx + 1}`}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {selectedProblem.testCases[0].expectedResult.map(
                        (row: any[], i: number) => (
                          <tr key={i} className="border-t">
                            {row.map((cell: any, j: number) => (
                              <td key={j} className="p-2">
                                {String(cell)}
                              </td>
                            ))}
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : selectedProblem.expectedQuery ? (
            <div className="mt-6 text-xs text-gray-500">
              This problem is validated by matching your SQL against an expected query,
              so there is no separate sample result set to display.
            </div>
          ) : null}

        </div>


        {/* RIGHT PANEL */}
        <div className="w-full lg:w-3/5 flex flex-col h-auto lg:h-full bg-white border border-gray-200 lg:border-none rounded-2xl lg:rounded-none overflow-hidden shadow-sm lg:shadow-none">
          {/* Editor Header */}
          <div className="px-4 sm:px-6 py-4 bg-white border-b border-gray-200 flex flex-col sm:flex-row gap-3 sm:gap-0 justify-between items-start sm:items-center">
            <h3 className="font-semibold text-gray-800">SQL Editor</h3>

            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="cursor-pointer !bg-white hover:!bg-primary/5 !text-primary !border-primary dark:!bg-slate-900 dark:hover:!bg-primary/10 transition-all duration-200 rounded-xl font-semibold text-xs shadow-sm"
                onClick={() => navigate(`/learn-practice/sql/${sectionId}`)}
              >
                ← Back to Problems
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="!bg-white hover:!bg-gray-100 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700 text-xs"
                onClick={handleFormat}
                disabled={!query.trim() || loading}
              >
                Format
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="!bg-white hover:!bg-gray-100 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700 text-xs"
                onClick={handleClear}
                disabled={loading && !query}
              >
                Clear
              </Button>
            </div>
          </div>

          {/* Editor Area */}
          <div className="flex-none lg:flex-1 bg-white p-4 sm:p-6">
            <textarea
              placeholder="SELECT * FROM customers;"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full min-h-[320px] lg:h-full border border-gray-300 rounded-lg p-3 sm:p-4 font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
            />
          </div>

          {/* Controls */}
          <div className="px-4 sm:px-6 py-4 bg-white border-t border-gray-200 flex justify-between items-center">
            <div className="flex gap-3">
              <Button
                onClick={handleRun}
                disabled={loading}
                className="!bg-blue-600 hover:!bg-blue-700 !text-white text-xs sm:text-sm"
              >
                Run Query
              </Button>

              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="!bg-green-600 hover:!bg-green-700 !text-white text-xs sm:text-sm"
              >
                Submit
              </Button>
            </div>

            <span className="text-sm text-gray-500">
              MySQL 8.0
            </span>
          </div>

          {/* Result Grid */}
          <div className="h-64 bg-white border-t border-gray-200 p-4 sm:p-6 overflow-auto">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">
              Query Result
            </h4>

            {error && (
              <div className="text-sm text-red-600">
                {error}
              </div>
            )}

            {ranOnce &&
              !loading &&
              !error &&
              (!result ||
                ((result.columns?.length ?? 0) === 0 &&
                  (result.values?.length ?? 0) === 0)) && (
                <div className="border rounded-lg p-3 text-sm bg-gray-50 text-gray-700">
                  Query executed. No results to display.
                </div>
              )}

            {result &&
              ((result.columns?.length ?? 0) > 0 || (result.values?.length ?? 0) > 0) && (
                <div className="border rounded-lg overflow-hidden text-sm">
                  <table className="w-full text-left">
                    <thead className="bg-gray-100">
                      <tr>
                        {(result.columns?.length
                          ? result.columns
                          : Array.from(
                            {
                              length: Math.max(
                                0,
                                ...(result.values || []).map((r: any[]) => r.length)
                              )
                            },
                            (_, i) => `col${i + 1}`
                          )
                        ).map((col: string) => (
                          <th key={col} className="p-2">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.values.map((row: any[], i: number) => (
                        <tr key={i} className="border-t">
                          {row.map((cell: any, j: number) => (
                            <td key={j} className="p-2">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </div>

        </div>

        {/* SUBMISSION RESULT MODAL (matches coding success UI) */}
        {showSuccessPopup && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div
              className="absolute inset-0"
              onClick={() => setShowSuccessPopup(false)}
            />

            <div className="relative z-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden max-w-[340px] w-full p-8 flex flex-col items-center text-center animate-in zoom-in-95 duration-200">

              {/* Floating Cute Checkmark Icon */}
              <div className="mb-4.5 relative">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${showCheckmark ? 'scale-100 rotate-0' : 'scale-50 rotate-12'
                  } bg-purple-50 dark:bg-purple-950/40 border-2 border-purple-100 dark:border-purple-800/80`}>
                  <Check className="w-6 h-6 text-[#9333ea] dark:text-purple-400 font-black" strokeWidth={3.5} />
                </div>
                {/* Subtle surrounding decorative ring */}
                <div className="absolute -inset-1 border border-purple-400/20 rounded-2xl animate-ping pointer-events-none" />
              </div>

              {/* Content Section */}
              <h3 className="text-base font-black text-slate-900 dark:text-white mb-2 tracking-tight">SQL Query Solved!</h3>

              {/* Subtle Status Pill */}
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30 text-[10px] font-bold mb-3.5">
                Query Executed Successfully
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-405 leading-relaxed mb-5.5 px-1 font-medium">
                Your SQL query has been saved and marked as completed. Great job on mastering SQL!
              </p>

              {/* Action Button Container */}
              <div className="w-full space-y-2.5">
                <button
                  onClick={() => setShowSuccessPopup(false)}
                  className="w-full h-10 bg-[#9333ea] hover:bg-[#7e22ce] text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-200 active:scale-[0.98] cursor-pointer"
                >
                  Continue
                </button>

                {(() => {
                  const idx = section.problems.findIndex(p => p.id === selectedProblem.id)
                  const next = idx >= 0 ? section.problems[idx + 1] : null
                  if (!next) return null
                  return (
                    <button
                      onClick={() => {
                        setShowSuccessPopup(false)
                        navigate(`/learn-practice/sql/${sectionId}?problem=${next.id}`)
                      }}
                      className="flex items-center justify-center gap-1.5 w-full h-10 bg-white dark:bg-slate-800 text-[#9333ea] dark:text-purple-400 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-purple-50 dark:hover:bg-purple-950/20 transition-all duration-200 cursor-pointer"
                    >
                      Next Question <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )
                })()}

                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold pt-1">
                  You can run and submit again if you want to improve your solution
                </p>
              </div>

            </div>
          </div>
        )}

        {/* SUBMIT FEEDBACK (Wrong Answer / No tests / Error) */}
        {submissionModal.open && submissionModal.status !== 'passed' && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-40">
            <div
              className="absolute inset-0"
              onClick={() => setSubmissionModal(prev => ({ ...prev, open: false }))}
            />
            <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl border p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${submissionModal.status === 'failed'
                        ? 'bg-red-100 text-red-700'
                        : submissionModal.status === 'error'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                  >
                    {submissionModal.status === 'failed'
                      ? '❌'
                      : submissionModal.status === 'error'
                        ? '⚠️'
                        : 'ℹ️'}{' '}
                    {submissionModal.title}
                  </div>
                  {submissionModal.message && (
                    <div className="mt-3 text-sm text-gray-700">
                      {submissionModal.message}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSubmissionModal(prev => ({ ...prev, open: false }))
                  }
                  className="text-gray-500 hover:text-gray-800 text-sm"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  /* ==========================================================
     🔥 SECTION PROBLEM LIST PAGE
  ========================================================== */

  const solved = completedIds.length
  const total = section.problems.length
  const progress = total > 0 ? Math.round((solved / total) * 100) : 0

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">

      <div className="bg-white rounded-2xl p-6 border shadow-sm mb-8">
        <div className="flex justify-between items-center">

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {section.title}
            </h1>
            <p className="text-gray-600 mt-1">
              Practice SQL problems to master this topic
            </p>
          </div>

          <Link to="/learn-practice/sql">
            <Button variant="outline" className="cursor-pointer !bg-white hover:!bg-primary/5 !text-primary !border-primary dark:!bg-slate-900 dark:hover:!bg-primary/10 transition-all duration-200 rounded-xl px-5 py-2.5 font-semibold shadow-sm">
              ← Back to SQL
            </Button>
          </Link>
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-sm mb-2 text-gray-600">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="h-2 bg-blue-600 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {section.problems.map(problem => (
          <div
            key={problem.id}
            className="bg-white border rounded-2xl p-6 shadow-sm flex items-center justify-between hover:shadow-md transition"
          >

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 flex items-center justify-center rounded-xl border text-lg font-semibold">
                {problem.id}
              </div>

              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {problem.title}
                </p>

                <span
                  className={`inline-block mt-2 px-3 py-1 text-xs rounded-full ${problem.difficulty === 'Easy'
                      ? 'bg-green-100 text-green-800'
                      : problem.difficulty === 'Medium'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                >
                  {problem.difficulty}
                </span>
                {completedIds.includes(problem.id) && (
                  <span className="inline-block mt-2 ml-2 px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                    Completed
                  </span>
                )}
              </div>
            </div>

            <Button
              onClick={() =>
                navigate(
                  `/learn-practice/sql/${sectionId}?problem=${problem.id}`
                )
              }
              className={`px-6 !text-white ${completedIds.includes(problem.id)
                  ? '!bg-green-600 hover:!bg-green-700'
                  : '!bg-blue-600 hover:!bg-blue-700'
                }`}
            >
              {completedIds.includes(problem.id) ? 'Review Query →' : 'Solve →'}
            </Button>
          </div>
        ))}
      </div>

    </div>
  )
}
