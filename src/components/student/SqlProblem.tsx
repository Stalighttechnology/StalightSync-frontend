'use client'

import React, { useState, useEffect } from 'react'
import { Check } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { problemsData } from '@/lib/problems-data'
import { createProblemSubmission, fetchProblemSubmissions, findLatestProblemSubmission, getProblemSubmissionKey } from '@/lib/api'

interface SubmissionSuccessPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  message?: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onSecondaryAction?: () => void;
  secondaryActionHref?: string;
}

const SubmissionSuccessPopup = ({
  isOpen,
  onClose,
  title = 'Problem Solved!',
  subtitle = 'Successfully Completed!',
  message = 'Your code has been saved and marked as completed. Great job!',
  primaryButtonText = 'Continue Coding',
  secondaryButtonText,
  onSecondaryAction,
  secondaryActionHref,
}: SubmissionSuccessPopupProps) => {
  const [showCheckmark, setShowCheckmark] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowCheckmark(false);
      const timer = setTimeout(() => setShowCheckmark(true), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div
            className={`w-40 h-40 bg-purple-400 rounded-full opacity-0 transition-all duration-500 ${
              showCheckmark ? 'opacity-20 scale-100' : 'scale-50'
            }`}
            style={{
              filter: 'blur(40px)',
            }}
          />
        </div>
      </div>

      <div className="relative z-10 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden max-w-md w-full">
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-8 pt-8 pb-6 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 dark:bg-gray-700/10 rounded-full -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 dark:bg-gray-700/10 rounded-full -ml-12 -mb-12" />

          <div className="relative z-10 flex justify-center mb-4">
            <div
              className={`relative w-20 h-20 transition-all duration-500 ${
                showCheckmark ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              }`}
            >
              <div className="absolute inset-0 bg-white dark:bg-gray-800 rounded-full animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Check className="w-12 h-12 text-purple-600 font-bold" strokeWidth={3} />
              </div>
            </div>
          </div>

          <h2
            className={`text-3xl font-bold text-white transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {title}
          </h2>
        </div>

        <div className="px-8 py-8 text-center space-y-6">
          <div
            className={`transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            <p className="text-2xl font-bold text-purple-600 mb-2">{subtitle}</p>
            <p className="text-gray-600">{message}</p>
          </div>

          <div
            className={`bg-purple-50 rounded-xl p-4 transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
            style={{
              transitionDelay: '100ms',
            }}
          >
            <div className="flex items-center justify-center gap-2 text-purple-700">
              <div className="w-2 h-2 bg-purple-600 rounded-full" />
              <span className="font-medium">All test cases passed</span>
              <div className="w-2 h-2 bg-purple-600 rounded-full" />
            </div>
          </div>

          <div
            className={`space-y-3 transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
            style={{
              transitionDelay: '200ms',
            }}
          >
            <button
              onClick={onClose}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              {primaryButtonText}
            </button>
            {secondaryButtonText && secondaryActionHref ? (
              <Link
                to={secondaryActionHref}
                onClick={onSecondaryAction}
                className="block w-full px-6 py-3 bg-white text-purple-700 font-semibold rounded-xl border border-purple-200 hover:bg-purple-50 transition-all duration-300"
              >
                {secondaryButtonText}
              </Link>
            ) : null}
            {secondaryButtonText && !secondaryActionHref && onSecondaryAction ? (
              <button
                onClick={onSecondaryAction}
                className="w-full px-6 py-3 bg-white text-purple-700 font-semibold rounded-xl border border-purple-200 hover:bg-purple-50 transition-all duration-300"
              >
                {secondaryButtonText}
              </button>
            ) : null}
            <p className="text-xs text-gray-500">
              You can code and submit again if you want to improve your solution
            </p>
          </div>
        </div>

        <div className="absolute top-0 right-0 w-1 h-20 bg-gradient-to-b from-purple-400 to-transparent" />
      </div>
    </div>
  );
};


const SqlProblemPage = () => {
  const params = useParams()
  const navigate = useNavigate()
  const topic = params.topic as string
  const id = parseInt(params.id as string)
  const formattedTopicName = topic.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

  const [query, setQuery] = useState('')
  const [output, setOutput] = useState('')
  const [isCorrect, setIsCorrect] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)

  const problem = problemsData[topic]?.find(p => p.id === id)

  useEffect(() => {
    const checkCompleted = async () => {
      try {
          const submissions = await fetchProblemSubmissions();
          const fullProblemId = getProblemSubmissionKey('sql', topic, id);
          const savedSubmission = findLatestProblemSubmission(submissions, fullProblemId);
          setIsCompleted(Boolean(savedSubmission));
          if (savedSubmission) {
            setQuery(String(savedSubmission.code ?? ''));
            setSubmitted(true);
            setIsCorrect(savedSubmission.status === 'passed');
            setOutput(
              savedSubmission.created_at
                ? `Submitted on ${new Date(savedSubmission.created_at).toLocaleString()}`
                : 'Previously submitted SQL solution loaded.'
            );
          }
      } catch (error) {
        console.error('Error fetching submissions:', error);
      }
    };

    if (topic && id) {
      checkCompleted();
    }
  }, [topic, id])

  if (!problem) {
    return <div>Problem not found</div>
  }

  const getExpectedQuery = (title: string) => {
    const lowerTitle = title.toLowerCase()
    if (lowerTitle.includes('select all records')) return 'SELECT * FROM employees'
    if (lowerTitle.includes('select specific columns')) return 'SELECT employee_id, employee_name, salary FROM employees'
    if (lowerTitle.includes('insert a new employee with id 101')) return 'INSERT INTO employees (employee_id, employee_name, salary, department_id, manager_id) VALUES (101, \'John Doe\', 60000, 2, 10)'
    if (lowerTitle.includes('update the salary of employee with id 102 to 65000')) return 'UPDATE employees SET salary = 65000 WHERE employee_id = 102'
    if (lowerTitle.includes('delete the employee with id 1')) return 'DELETE FROM employees WHERE employee_id = 1'
    if (lowerTitle.includes('select employees from department 1')) return 'SELECT * FROM employees WHERE department_id = 1'
    if (lowerTitle.includes('select records where a column is greater')) return 'SELECT * FROM employees WHERE salary > 50000'
    if (lowerTitle.includes('select records using and')) return 'SELECT * FROM employees WHERE department_id = 1 AND salary > 40000'
    if (lowerTitle.includes('select records using or')) return 'SELECT * FROM employees WHERE department_id = 1 OR department_id = 2'
    if (lowerTitle.includes('select records using not')) return 'SELECT * FROM employees WHERE NOT department_id = 1'
    if (lowerTitle.includes('order records by a column in ascending')) return 'SELECT * FROM employees ORDER BY employee_name ASC'
    if (lowerTitle.includes('order records by a column in descending')) return 'SELECT * FROM employees ORDER BY salary DESC'
    if (lowerTitle.includes('order records by multiple columns')) return 'SELECT * FROM employees ORDER BY department_id ASC, salary DESC'
    if (lowerTitle.includes('order records with null values')) return 'SELECT * FROM employees ORDER BY manager_id ASC NULLS LAST'
    if (lowerTitle.includes('count the number of records')) return 'SELECT COUNT(*) FROM employees'
    if (lowerTitle.includes('find the sum of a column')) return 'SELECT SUM(salary) FROM employees'
    if (lowerTitle.includes('find the average of a column')) return 'SELECT AVG(salary) FROM employees'
    if (lowerTitle.includes('find the maximum value')) return 'SELECT MAX(salary) FROM employees'
    if (lowerTitle.includes('find the minimum value')) return 'SELECT MIN(salary) FROM employees'
    if (lowerTitle.includes('group records by a column and count')) return 'SELECT department_id, COUNT(*) FROM employees GROUP BY department_id'
    if (lowerTitle.includes('group records and find sum')) return 'SELECT department_id, SUM(salary) FROM employees GROUP BY department_id'
    if (lowerTitle.includes('group records with having clause')) return 'SELECT department_id, COUNT(*) FROM employees GROUP BY department_id HAVING COUNT(*) > 5'
    if (lowerTitle.includes('group by multiple columns')) return 'SELECT department_id, manager_id, COUNT(*) FROM employees GROUP BY department_id, manager_id'
    if (lowerTitle.includes('perform inner join')) return 'SELECT e.employee_name, d.department_name FROM employees e INNER JOIN departments d ON e.department_id = d.department_id'
    if (lowerTitle.includes('perform left join')) return 'SELECT e.employee_name, d.department_name FROM employees e LEFT JOIN departments d ON e.department_id = d.department_id'
    if (lowerTitle.includes('perform right join')) return 'SELECT e.employee_name, d.department_name FROM employees e RIGHT JOIN departments d ON e.department_id = d.department_id'
    if (lowerTitle.includes('perform full outer join')) return 'SELECT e.employee_name, d.department_name FROM employees e FULL OUTER JOIN departments d ON e.department_id = d.department_id'
    if (lowerTitle.includes('subquery in select')) return 'SELECT employee_name, (SELECT AVG(salary) FROM employees) AS avg_salary FROM employees'
    if (lowerTitle.includes('subquery in where')) return 'SELECT * FROM employees WHERE salary > (SELECT AVG(salary) FROM employees)'
    if (lowerTitle.includes('subquery in from')) return 'SELECT * FROM (SELECT department_id, AVG(salary) AS avg_salary FROM employees GROUP BY department_id) AS dept_avg'
    if (lowerTitle.includes('correlated subquery')) return 'SELECT * FROM employees e WHERE salary > (SELECT AVG(salary) FROM employees WHERE department_id = e.department_id)'
    if (lowerTitle.includes('case statement for conditional logic')) return 'SELECT employee_name, CASE WHEN salary > 50000 THEN \'High\' ELSE \'Low\' END AS salary_level FROM employees'
    if (lowerTitle.includes('case statement with multiple conditions')) return 'SELECT employee_name, CASE WHEN salary > 70000 THEN \'Senior\' WHEN salary > 50000 THEN \'Mid\' ELSE \'Junior\' END AS level FROM employees'
    return ''
  }

  const getHint = (title: string) => {
    const lowerTitle = title.toLowerCase()
    if (lowerTitle.includes('select all records')) return 'Use SELECT * FROM table_name to select all columns from a table.'
    if (lowerTitle.includes('select specific columns')) return 'Use SELECT column1, column2 FROM table_name to select specific columns.'
    if (lowerTitle.includes('insert a new employee with id 101')) return 'Use INSERT INTO employees (employee_id, employee_name, salary, department_id, manager_id) VALUES (101, \'John Doe\', 60000, 2, 10) to add the new employee.'
    if (lowerTitle.includes('update the salary of employee with id 102 to 65000')) return 'Use UPDATE employees SET salary = 65000 WHERE employee_id = 102 to update the specific employee\'s salary.'
    if (lowerTitle.includes('delete the employee with id 1')) return 'Use DELETE FROM employees WHERE employee_id = 1 to remove the employee with id 1.'
    if (lowerTitle.includes('select employees from department 1')) return 'Use WHERE department_id = 1 to filter employees from department 1.'
    if (lowerTitle.includes('select records where a column is greater')) return 'Use WHERE column > value for greater than conditions.'
    if (lowerTitle.includes('select records using and')) return 'Use AND to combine multiple conditions.'
    if (lowerTitle.includes('select records using or')) return 'Use OR to match any of multiple conditions.'
    if (lowerTitle.includes('select records using not')) return 'Use NOT to negate a condition.'
    if (lowerTitle.includes('order records by a column in ascending')) return 'Use ORDER BY column ASC to sort in ascending order.'
    if (lowerTitle.includes('order records by a column in descending')) return 'Use ORDER BY column DESC to sort in descending order.'
    if (lowerTitle.includes('order records by multiple columns')) return 'Use ORDER BY column1, column2 to sort by multiple columns.'
    if (lowerTitle.includes('order records with null values')) return 'Use NULLS FIRST or NULLS LAST with ORDER BY for null handling.'
    if (lowerTitle.includes('count the number of records')) return 'Use SELECT COUNT(*) FROM table_name to count records.'
    if (lowerTitle.includes('find the sum of a column')) return 'Use SELECT SUM(column) FROM table_name for summation.'
    if (lowerTitle.includes('find the average of a column')) return 'Use SELECT AVG(column) FROM table_name for average.'
    if (lowerTitle.includes('find the maximum value')) return 'Use SELECT MAX(column) FROM table_name for maximum.'
    if (lowerTitle.includes('find the minimum value')) return 'Use SELECT MIN(column) FROM table_name for minimum.'
    if (lowerTitle.includes('group records by a column and count')) return 'Use GROUP BY column with COUNT(*).'
    if (lowerTitle.includes('group records and find sum')) return 'Use GROUP BY column with SUM(column).'
    if (lowerTitle.includes('group records with having clause')) return 'Use HAVING after GROUP BY for filtering grouped results.'
    if (lowerTitle.includes('group by multiple columns')) return 'Use GROUP BY column1, column2 for multiple grouping.'
    if (lowerTitle.includes('perform inner join')) return 'Use INNER JOIN table2 ON condition for matching records.'
    if (lowerTitle.includes('perform left join')) return 'Use LEFT JOIN table2 ON condition to include all from left table.'
    if (lowerTitle.includes('perform right join')) return 'Use RIGHT JOIN table2 ON condition to include all from right table.'
    if (lowerTitle.includes('perform full outer join')) return 'Use FULL OUTER JOIN table2 ON condition for all records.'
    if (lowerTitle.includes('subquery in select')) return 'Use (SELECT ...) in SELECT clause for subqueries.'
    if (lowerTitle.includes('subquery in where')) return 'Use (SELECT ...) in WHERE clause for filtering.'
    if (lowerTitle.includes('subquery in from')) return 'Use (SELECT ...) AS alias in FROM clause.'
    if (lowerTitle.includes('correlated subquery')) return 'Use subquery referencing outer query columns.'
    if (lowerTitle.includes('case statement for conditional logic')) return 'Use CASE WHEN condition THEN value ELSE value END.'
    if (lowerTitle.includes('case statement with multiple conditions')) return 'Use multiple WHEN clauses in CASE statement.'
    return 'Please check your SQL syntax and try again.'
  }

  const expectedQuery = getExpectedQuery(problem.title)

  const [isQueryCorrect, setIsQueryCorrect] = useState(false)

  const sampleData = {
    employees: [
      { employee_id: 1, employee_name: 'John Doe', salary: 50000, department_id: 1, manager_id: null },
      { employee_id: 2, employee_name: 'Jane Smith', salary: 60000, department_id: 2, manager_id: 1 },
      { employee_id: 3, employee_name: 'Bob Johnson', salary: 55000, department_id: 1, manager_id: 1 },
      { employee_id: 4, employee_name: 'Alice Brown', salary: 65000, department_id: 3, manager_id: 2 },
      { employee_id: 5, employee_name: 'Charlie Wilson', salary: 70000, department_id: 2, manager_id: 2 },
    ]
  }

  const handleRunQuery = () => {
    const normalizedQuery = query.trim().toUpperCase().replace(/\s+/g, ' ').replace(/;/g, '')
    const normalizedExpected = expectedQuery.toUpperCase().replace(/\s+/g, ' ').replace(/;/g, '')
    const correct = normalizedQuery === normalizedExpected
    setIsQueryCorrect(correct)

    if (correct) {
      const q = query.trim().toUpperCase()
      if (q.includes('SELECT * FROM EMPLOYEES')) {
        const tableData = sampleData.employees
        const headers = Object.keys(tableData[0])
        let result = headers.join('\t') + '\n'
        tableData.forEach(row => {
          result += headers.map(h => (row as any)[h]).join('\t') + '\n'
        })
        setOutput(result)
      } else if (q.includes('SELECT EMPLOYEE_ID, EMPLOYEE_NAME, SALARY FROM EMPLOYEES')) {
        const tableData = sampleData.employees.map(row => ({
          employee_id: row.employee_id,
          employee_name: row.employee_name,
          salary: row.salary
        }))
        const headers = Object.keys(tableData[0])
        let result = headers.join('\t') + '\n'
        tableData.forEach(row => {
          result += headers.map(h => (row as any)[h]).join('\t') + '\n'
        })
        setOutput(result)
      } else {
        setOutput('Query executed successfully.')
      }
    } else {
      setOutput(`Error: ${getHint(problem.title)}`)
    }
  }

  const handleSubmit = async () => {
    const normalizedQuery = query.trim().toUpperCase().replace(/\s+/g, ' ').replace(/;/g, '')
    const normalizedExpected = expectedQuery.toUpperCase().replace(/\s+/g, ' ')
    const correct = normalizedQuery === normalizedExpected
    setIsCorrect(correct)
    setSubmitted(true)
    if (correct) {
      try {
        await createProblemSubmission({
          problemType: 'sql',
          topic,
          problemId: id.toString(),
          language: 'sql',
          code: query,
          status: 'passed',
        })

        setIsCompleted(true)
        setShowSuccessPopup(true)
      } catch (error) {
        console.error('Error submitting SQL problem:', error)
      }
    }
  }

  const handleReset = () => {
    setQuery('')
    setOutput('')
    setIsCorrect(false)
    setSubmitted(false)
    setIsQueryCorrect(false)
  }

  return (
    <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">SQL Question</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{problem.title}</p>
        </div>
        <div className="flex items-center gap-4">
            {isCompleted && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                Completed
                </span>
            )}
            <Link to={`/learn-practice/${topic}`}>
                <Button variant="outline" className="cursor-pointer !bg-white hover:!bg-blue-50 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700">Back to {formattedTopicName}</Button>
            </Link>
        </div>
      </div>

      {/* Solved Status - Removed */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Side - Problem Details */}
        <div className="space-y-6">
          {/* Difficulty */}
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 text-xs font-medium rounded-full border ${
              problem.difficulty === 'Easy' ? 'bg-green-50 text-green-700 border-green-200' :
              problem.difficulty === 'Medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
              'bg-red-50 text-red-700 border-red-200'
            }`}>
              {problem.difficulty}
            </span>
          </div>

          {/* Allowed Tables */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Allowed Tables</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-sm">employees</p>
            </CardContent>
          </Card>

          {/* Table Structure */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Table Structure</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Column</th>
                      <th className="text-left py-2">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-2">employee_id</td>
                      <td className="py-2">INT</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">employee_name</td>
                      <td className="py-2">VARCHAR</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">salary</td>
                      <td className="py-2">INT</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2">department_id</td>
                      <td className="py-2">INT</td>
                    </tr>
                    <tr>
                      <td className="py-2">manager_id</td>
                      <td className="py-2">INT</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Explanation */}
          {submitted && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Explanation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className={isCorrect ? 'text-green-600' : 'text-red-600'}>
                  {isCorrect ? 'This is correct' : getHint(problem.title)}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Side - Query Editor */}
        <div className="space-y-6">
          {/* Query Input */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Write your SQL query</CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="SELECT * FROM employees"
                className="w-full h-32 p-3 border border-gray-300 rounded-md font-mono text-sm"
              />
            </CardContent>
          </Card>

          {/* Output */}
          {output && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Output</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-sm font-mono whitespace-pre-wrap">{output}</pre>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex gap-4">
            <Button onClick={handleRunQuery} className="!bg-blue-600 hover:!bg-blue-700 !text-white">
              ▶ Run Query
            </Button>
            <Button onClick={handleSubmit} disabled={!isQueryCorrect} className="!bg-green-600 hover:!bg-green-700 !text-white disabled:!bg-green-300 disabled:!text-white">
              ✓ Submit Answer
            </Button>
            <Button onClick={handleReset} variant="outline" className="!bg-gray-700 hover:!bg-gray-800 !text-white !border-gray-700">
              ↺ Reset
            </Button>
          </div>
        </div>
      </div>
      <SubmissionSuccessPopup
        isOpen={showSuccessPopup}
        onClose={() => setShowSuccessPopup(false)}
        title="SQL Query Solved!"
        subtitle="Query Executed Successfully! ✨"
        message="Your SQL query has been saved and marked as completed. Great job on mastering SQL!"
      />
    </div>
  )
}

export default SqlProblemPage

