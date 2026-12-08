'use client'

import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { createProblemSubmission, fetchProblemSubmissions, findLatestProblemSubmission, getProblemSubmissionKey } from '@/lib/api'
import { executeQuery } from '@/lib/sql-engine'
import { sqlSections } from '@/lib/sql-data'
import { datasets } from '@/lib/sql-datasets'
const tableSchemas: Record<string, { name: string; type: string }[]> = {
  customers: [
    { name: 'customer_id', type: 'INT' },
    { name: 'customer_name', type: 'VARCHAR' },
    { name: 'city', type: 'VARCHAR' },
    { name: 'country', type: 'VARCHAR' },
    { name: 'contact_name', type: 'VARCHAR' }
  ],

  employees: [
    { name: 'employee_id', type: 'INT' },
    { name: 'employee_name', type: 'VARCHAR' },
    { name: 'salary', type: 'REAL' },
    { name: 'department_id', type: 'INT' },
    { name: 'manager_id', type: 'INT' }
  ],

  products: [
    { name: 'product_id', type: 'INT' },
    { name: 'product_name', type: 'VARCHAR' },
    { name: 'price', type: 'REAL' },
    { name: 'category_id', type: 'INT' }
  ],

  orders: [
    { name: 'order_id', type: 'INT' },
    { name: 'customer_id', type: 'INT' },
    { name: 'order_date', type: 'TEXT' },
    { name: 'employee_id', type: 'INT' }
  ],

  departments: [
    { name: 'department_id', type: 'INT' },
    { name: 'department_name', type: 'VARCHAR' }
  ],

  categories: [
    { name: 'category_id', type: 'INT' },
    { name: 'category_name', type: 'VARCHAR' }
  ],

  order_details: [
    { name: 'order_id', type: 'INT' },
    { name: 'product_id', type: 'INT' },
    { name: 'quantity', type: 'INT' }
  ]
}
export default function SqlProblemPage() {
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams] = useSearchParams()

  const sectionId = params.section as string
  const problemId = searchParams.get('problem')

  const section = sqlSections.find(s => s.id === sectionId)
  const problem = section?.problems.find(
    p => p.id === Number(problemId)
  )
  useEffect(() => {
    console.log("Section ID:", sectionId)
    console.log("Problem ID:", problemId)
    console.log("Problem Object:", problem)
    console.log("Tables:", problem?.tables)
  }, [problem])
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [loading, setLoading] = useState(false)
  const [ranOnce, setRanOnce] = useState(false)
  const [submissionModal, setSubmissionModal] = useState<{
    open: boolean
    status: 'passed' | 'failed' | 'no_tests' | 'error'
    title: string
    message?: string
  }>({
    open: false,
    status: 'no_tests',
    title: ''
  })

  useEffect(() => {
    if (!sectionId || !problem?.id) return

    let cancelled = false
    ;(async () => {
      try {
        const submissions = await fetchProblemSubmissions()
        const fullProblemId = getProblemSubmissionKey('sql', sectionId, problem.id)
        const savedSubmission = findLatestProblemSubmission(submissions, fullProblemId)

        if (!cancelled && savedSubmission) {
          setQuery(String(savedSubmission.code ?? ''))
        }
      } catch {
        // Review mode should still render if saved code cannot be loaded.
      }
    })()

    return () => {
      cancelled = true
    }
  }, [sectionId, problem?.id])

  if (!section || !problem) {
    return <div className="p-8">Problem not found</div>
  }

  // RUN QUERY
 const handleRun = async () => {
  setError(null)
  setLoading(true)
  setRanOnce(true)

  try {
    const setupStatements = datasets[problem.dataset as string] || []

    const res = await executeQuery(query, setupStatements)

    setResult(res)
  } catch (err: any) {
    setError(err.message)
    setResult(null)
  }

  setLoading(false)
}

  // SUBMIT (Compare Results)
 const normalize = (rows: any[][]) => {
  return rows.map(row => row.map(cell => String(cell)))
}

const handleSubmit = async () => {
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

  try {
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

    const normalizeUser = (q: string) =>
      normalizeQuery(q)
        .replace(/@\s*'[^']+'/g, '')
        .replace(/@\s*"[^"]+"/g, '')
        .replace(/identified by\s*'[^']+'/gi, '')
        .replace(/identified by\s*"[^"]+"/gi, '')
        .replace(/\s+/g, ' ')
        .trim()

    const syntaxSections = ['table-constraints', 'stored-procedures', 'views', 'security-users', 'transactions']
    const isCommandSyntax = sectionId === 'command-categories' && [9, 13, 14, 15, 18, 19, 20].includes(problem.id)
    const isSyntaxOnly = syntaxSections.includes(sectionId) || isCommandSyntax

    if (isSyntaxOnly && problem.expectedQuery) {
      const userQuery = normalizeQuery(query)
      const expectedQuery = normalizeQuery(problem.expectedQuery)
      
      let isCorrect =
        userQuery === expectedQuery ||
        normalizeDDL(query) === normalizeDDL(problem.expectedQuery) ||
        normalizeUser(query) === normalizeUser(problem.expectedQuery)
      if (isCommandSyntax) {
        isCorrect = userQuery.includes(expectedQuery) || normalizeDDL(query).includes(normalizeDDL(problem.expectedQuery))
      }
      if (sectionId === 'transactions') {
        const u = query.trim().toLowerCase().replace(/\s+/g, ' ').replace(/;/g, '')
        if (problem.id === 1) isCorrect = u.includes('begin') || u.includes('start transaction')
        else if (problem.id === 2) isCorrect = u.includes('commit')
        else if (problem.id === 3) isCorrect = u.includes('rollback')
        else if (problem.id === 4) isCorrect = (u.includes('begin') || u.includes('start')) && u.includes('insert into customers')
        else if (problem.id === 5) isCorrect = (u.includes('begin') || u.includes('start')) && u.includes('update employees')
        else if (problem.id === 6) isCorrect = (u.includes('begin') || u.includes('start')) && u.includes('delete from products')
        else if (problem.id === 7) isCorrect = u.includes('savepoint') && u.includes('sp1')
        else if (problem.id === 8) isCorrect = u.includes('rollback to') && u.includes('sp1')
        else if (problem.id === 9) isCorrect = u.includes('release') && u.includes('sp1')
        else if (problem.id === 10) isCorrect = (u.includes('begin') || u.includes('start')) && u.includes('insert into products') && u.includes('commit')
      }

      if (isCorrect) {
        await createProblemSubmission({
          problemType: 'sql',
          topic: sectionId,
          problemId: String(problem.id),
          language: 'sql',
          code: query,
          status: 'passed',
          difficulty: problem.difficulty,
        })
        setSubmissionModal({
          open: true,
          status: 'passed',
          title: 'Accepted',
          message: sectionId === 'table-constraints' ? 'Constraint syntax is correct.' : 'Query matches expected syntax.'
        })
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

    const setupStatements = datasets[problem.dataset as string] || []

    if (problem.id === 60 || problem.id === 61) {
      const studentResult = await executeQuery(query, setupStatements)
      setResult(studentResult)
      const val = studentResult.values?.[0]?.[0] ? String(studentResult.values[0][0]) : ''
      const isDate60 = problem.id === 60 && (/^\d{4}-\d{2}-\d{2}$/.test(val) || val === 'YYYY-MM-DD' || val === '2023-01-01')
      const isTime61 = problem.id === 61 && (/^\d{2}:\d{2}:\d{2}$/.test(val) || val === 'HH:MM:SS' || val === '00:00:00')

      if (isDate60 || isTime61) {
        await createProblemSubmission({
          problemType: 'sql',
          topic: sectionId,
          problemId: String(problem.id),
          language: 'sql',
          code: query,
          status: 'passed',
          difficulty: problem.difficulty,
        })
        setSubmissionModal({
          open: true,
          status: 'passed',
          title: 'Accepted',
          message: 'Output matches expected result.'
        })
        setLoading(false)
        return
      }
    }

    if (problem.expectedQuery) {
      const studentResult = await executeQuery(query, setupStatements)
      const expectedResult = await executeQuery(problem.expectedQuery, setupStatements)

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
        if (problem.ignoreOrder) {
          actualDetails.sort()
          expectedDetails.sort()
        }
        if (JSON.stringify(actualDetails) === JSON.stringify(expectedDetails)) {
          await createProblemSubmission({
            problemType: 'sql',
            topic: sectionId,
            problemId: String(problem.id),
            language: 'sql',
            code: query,
            status: 'passed',
            difficulty: problem.difficulty,
          })
          setSubmissionModal({
            open: true,
            status: 'passed',
            title: 'Accepted',
            message: 'Query plan matches expected execution plan.'
          })
          setLoading(false)
          return
        }
      }

      if (problem.ignoreOrder) {
        actual = [...actual].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
        expected = [...expected].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
      }

      if (JSON.stringify(actual) === JSON.stringify(expected)) {
        await createProblemSubmission({
          problemType: 'sql',
          topic: sectionId,
          problemId: String(problem.id),
          language: 'sql',
          code: query,
          status: 'passed',
          difficulty: problem.difficulty,
        })

        setSubmissionModal({
          open: true,
          status: 'passed',
          title: 'Accepted',
          message: 'Output matches expected result.'
        })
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

    const res = await executeQuery(query, setupStatements)
    setResult(res)

    if (!problem.testCases || problem.testCases.length === 0) {
      setSubmissionModal({
        open: true,
        status: 'no_tests',
        title: 'No test cases configured',
        message: 'This problem does not have judge test cases yet.'
      })
      setLoading(false)
      return
    }

    let allPassed = true

    for (const test of problem.testCases) {
      let actual = normalize(res.values)
      let expected = normalize(test.expectedResult)

      if (problem.ignoreOrder) {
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
      await createProblemSubmission({
        problemType: 'sql',
        topic: sectionId,
        problemId: String(problem.id),
        language: 'sql',
        code: query,
        status: 'passed',
        difficulty: problem.difficulty,
      })

      setSubmissionModal({
        open: true,
        status: 'passed',
        title: 'Accepted',
        message: 'All test cases passed.'
      })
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">

      <div className="w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* LEFT PANEL - PROBLEM DESCRIPTION */}
        <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col">

          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            {problem.title}
          </h1>

          <span className={`inline-block px-3 py-1 text-xs rounded-full mb-4 ${
            problem.difficulty === 'Easy'
              ? 'bg-green-100 text-green-700'
              : problem.difficulty === 'Medium'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-red-100 text-red-700'
          }`}>
            {problem.difficulty}
          </span>

          
          {/* HINT */}
          <Button
            variant="outline"
            onClick={() => setShowHint(!showHint)}
            className="mb-3"
          >
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </Button>

          {showHint && (
            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 text-sm text-yellow-700 mb-4">
              {problem.hint || 'No hint available'}
            </div>
          )}
{/* AVAILABLE TABLES */}
<div className="mt-6">
  <h3 className="font-semibold text-gray-700 mb-2">
    Available Tables
  </h3>

  <div className="flex flex-wrap gap-2">
  {problem.tables && problem.tables.length > 0 ? (
  problem.tables.map((table) => (
    <span
      key={table}
      className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-md"
    >
      {table}
    </span>
  ))
) : (
  <span className="text-sm text-gray-500">
    No table information available.
  </span>
)}
  </div>
</div>

{/* TABLE STRUCTURE */}
<div className="mt-6">
  <h3 className="font-semibold text-gray-700 mb-2">
    Table Structure
  </h3>

  {problem.tables?.map((table) => (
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
          {tableSchemas[table]?.map((col, i) => (
            <tr key={i} className="border-t">
              <td className="p-2">{col.name}</td>
              <td className="p-2 text-gray-500">
                {col.type}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ))}
</div>
          <div className="mt-auto">
            <Button
              variant="outline"
              className="cursor-pointer !bg-white hover:!bg-primary/5 !text-primary !border-primary dark:!bg-slate-900 dark:hover:!bg-primary/10 transition-all duration-200 rounded-xl px-5 py-2.5 font-semibold shadow-sm"
              onClick={() =>
                navigate(`/learn-practice/sql/${sectionId}`)
              }
            >
              ← Back to Problems
            </Button>
          </div>
        </div>

        {/* RIGHT PANEL - SQL EDITOR */}
        <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col">

          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Write Your SQL Query
          </h2>

          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Write your SQL query here..."
            className="flex-1 w-full border rounded-lg p-3 font-mono text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex gap-3 mt-4">
            <Button
              onClick={handleRun}
              disabled={loading}
              className="!bg-blue-600 hover:!bg-blue-700 !text-white"
            >
              Run
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="!bg-green-600 hover:!bg-green-700 !text-white"
            >
              Submit
            </Button>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mt-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* RUN FEEDBACK (when there are no rows) */}
{ranOnce &&
  !loading &&
  !error &&
  result &&
  result.values &&
  result.values.length === 0 && (
    <div className="mt-4 border rounded-lg p-3 text-sm bg-gray-50 text-gray-700">
      Query executed. No results to display.
    </div>
)}
          {/* RESULT TABLE */}
          {result && result.values && result.values.length > 0 && (
            <div className="mt-4 overflow-x-auto border rounded-lg">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100">
                  <tr>
                    {result.columns.map((col: string) => (
                      <th key={col} className="p-2">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.values.map((row: any[], i: number) => (
                    <tr key={i} className="border-t">
                      {row.map((cell, j) => (
                        <td key={j} className="p-2">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>

      {/* SUBMISSION RESULT MODAL */}
      {submissionModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() =>
              setSubmissionModal(prev => ({ ...prev, open: false }))
            }
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl border p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
                    submissionModal.status === 'passed'
                      ? 'bg-green-100 text-green-700'
                      : submissionModal.status === 'failed'
                      ? 'bg-red-100 text-red-700'
                      : submissionModal.status === 'error'
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {submissionModal.status === 'passed'
                    ? '✅'
                    : submissionModal.status === 'failed'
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
