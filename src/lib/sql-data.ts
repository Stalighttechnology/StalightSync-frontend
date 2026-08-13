// lib/sql-data.ts

export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface SqlProblem {
  id: number
  title: string
  difficulty: Difficulty
  hint?: string
  dataset?: string
  successMessage?: string
  errorMessage?: string
  testCases?: Array<{ expectedResult: any[][] }>
  ignoreOrder?: boolean
  expectedQuery?: string
  tables?: string[]
}

export interface SqlSection {
  id: string
  title: string
  description: string
  totalQuestions: number
  problems: SqlProblem[]
}
export const sqlSections: SqlSection[] = [
  {
    id: 'basic-queries',
    title: 'Basic Queries',
    description: 'Fundamental SELECT, INSERT, UPDATE, DELETE queries.',
    totalQuestions: 70,
    problems: [
{
  id: 1,
  title: "Retrieve all customer names.",
  difficulty: "Easy",
  dataset: "basic",
  hint: "Select the customer_name column.",
  tables: ['customers'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ["John"],
        ["Alice"],
        ["Bob"],
        ["Maria"]
      ]
    }
  ]
},
{
  id: 2,
  title: "Retrieve all customer names and their countries.",
  difficulty: "Easy",
  dataset: "basic",
  hint: "Select customer_name and country.",
  tables: ['customers'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ["John", "USA"],
        ["Alice", "UK"],
        ["Bob", "France"],
        ["Maria", "UK"]
      ]
    }
  ]
},
{
  id: 3,
  title: "Find customers who live in London.",
  difficulty: "Easy",
  dataset: "basic",
  hint: "Use WHERE city = 'London'.",
  tables: ['customers'],
  ignoreOrder: false,
  testCases: [
    {
      expectedResult: [
        ["Alice", "London", "UK"],
        ["Maria", "London", "UK"]
      ]
    }
  ]
},
{
  id: 4,
  title: "Count total number of customers.",
  difficulty: "Easy",
  dataset: "basic",
  hint: "Use COUNT(*).",
  tables: ['customers'],
  ignoreOrder: false,
  testCases: [
    {
      expectedResult: [
        [4]
      ]
    }
  ]
},
{
  id: 5,
  title: "Retrieve customers sorted by customer_name ascending.",
  difficulty: "Easy",
  dataset: "basic",
  hint: "Use ORDER BY customer_name ASC.",
  tables: ['customers'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ["Alice"],
      ["Bob"],
      ["John"],
      ["Maria"]
      ]
    }
  ]
},
  {
    id: 6,
    title: 'Display product names and prices with price alias as product_price.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Select product_name and price with an alias.',
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['Laptop', 1200.0],
          ['Mouse', 25.0],
          ['Monitor', 350.0],
          ['Keyboard', 75.0]
        ]
      }
    ]
  },
  {
    id: 7,
    title: 'List all orders with their order dates sorted by most recent first.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Select order_id and order_date ordered by order_date DESC.',
    tables: ['orders'],
    ignoreOrder: false,
    testCases: [
      {
        expectedResult: [
          [4, '2023-04-05'],
          [3, '2023-03-10'],
          [2, '2023-02-20'],
          [1, '2023-01-15']
        ]
      }
    ]
  },
  {
    id: 8,
    title: 'Retrieve all categories available in the categories table.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Select category_name from categories.',
    tables: ['categories'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['Electronics'], ['Accessories']]
      }
    ]
  },
  {
    id: 9,
    title: 'Show employee names and salaries ordered by salary descending.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Order employees by salary in descending order.',
    tables: ['employees'],
    ignoreOrder: false,
    testCases: [
      {
        expectedResult: [
          ['Bob Wilson', 55000.0],
          ['John Smith', 50000.0],
          ['Jane Doe', 45000.0],
          ['Alice Johnson', 40000.0]
        ]
      }
    ]
  },
  {
    id: 10,
    title: "Find customers from the country 'Germany'.",
    difficulty: 'Easy',
    dataset: 'basic',
    hint: "Filter customers where country = 'Germany'.",
    tables: ['customers'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: []
      }
    ]
  },

  {
    id: 11,
    title: 'Display all products that cost more than 100.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use WHERE price > 100.',
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['Laptop', 1200.0],
          ['Monitor', 350.0]
        ]
      }
    ]
  },
  {
    id: 12,
    title: 'List all departments with their department names.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Select all rows from departments.',
    tables: ['departments'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['Sales'], ['IT']]
      }
    ]
  },
  {
    id: 13,
    title: 'Retrieve employee names who belong to department_id 2.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Filter employees by department_id = 2.',
    tables: ['employees'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['Jane Doe'], ['Alice Johnson']]
      }
    ]
  },
  {
    id: 14,
    title: 'Show all orders handled by employee with employee_id 3.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Filter orders where employee_id = 3.',
    tables: ['orders'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [[3, 3, '2023-03-10', 3]]
      }
    ]
  },
  {
    id: 15,
    title: 'Display product names sorted alphabetically.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Order products by product_name ASC.',
    tables: ['products'],
    ignoreOrder: false,
    testCases: [
      {
        expectedResult: [
          ['Keyboard'],
          ['Laptop'],
          ['Monitor'],
          ['Mouse']
        ]
      }
    ]
  },
  {
    id: 16,
    title: 'Find the top 3 highest priced products.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Order by price DESC and limit to 3 rows.',
    tables: ['products'],
    ignoreOrder: false,
    testCases: [
      {
        expectedResult: [
          ['Laptop', 1200.0],
          ['Monitor', 350.0],
          ['Keyboard', 75.0]
        ]
      }
    ]
  },
  {
    id: 17,
    title: 'Retrieve all customers and rename customer_name column as name.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use column alias: SELECT customer_name AS name.',
    tables: ['customers'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['John'], ['Alice'], ['Bob'], ['Maria']]
      }
    ]
  },
  {
    id: 18,
    title: 'List all employees whose salary is less than or equal to 40000.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Filter employees with salary <= 40000.',
    tables: ['employees'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['Alice Johnson', 40000.0]]
      }
    ]
  },
  {
    id: 19,
    title: 'Show all orders placed by customer_id 1.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Filter orders by customer_id = 1.',
    tables: ['orders'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [[1, 1, '2023-01-15', 1]]
      }
    ]
  },
  {
    id: 20,
    title: 'Display product_id and product_name for all products.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Select product_id and product_name from products.',
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [1, 'Laptop'],
          [2, 'Mouse'],
          [3, 'Monitor'],
          [4, 'Keyboard']
        ]
      }
    ]
  },

  {
    id: 21,
    title: 'Retrieve all employees and display their names with salary alias as monthly_salary.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use salary alias in the SELECT list.',
    tables: ['employees'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['John Smith', 50000.0],
          ['Jane Doe', 45000.0],
          ['Bob Wilson', 55000.0],
          ['Alice Johnson', 40000.0]
        ]
      }
    ]
  },
  {
    id: 22,
    title: 'List all customers sorted by customer_name in ascending order.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Order customers by customer_name ASC.',
    tables: ['customers'],
    ignoreOrder: false,
    testCases: [
      {
        expectedResult: [['Alice'], ['Bob'], ['John'], ['Maria']]
      }
    ]
  },
  {
    id: 23,
    title: 'Display all products that belong to category_id 1.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Filter products where category_id = 1.',
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['Laptop'], ['Monitor']]
      }
    ]
  },
  {
    id: 24,
    title: "Show order IDs and customer IDs for orders placed after '2023-01-01'.",
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Filter by order_date and select order_id, customer_id.',
    tables: ['orders'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [1, 1],
          [2, 2],
          [3, 3],
          [4, 4]
        ]
      }
    ]
  },
  {
    id: 25,
    title: 'Retrieve the first 10 employees ordered by employee_id.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Order employees by employee_id and limit the number of rows.',
    tables: ['employees'],
    ignoreOrder: false,
    testCases: [
      {
        expectedResult: [
          [1, 'John Smith'],
          [2, 'Jane Doe'],
          [3, 'Bob Wilson'],
          [4, 'Alice Johnson']
        ]
      }
    ]
  },
  {
    id: 26,
    title: "List all customers from the city 'Paris'.",
    difficulty: 'Easy',
    dataset: 'basic',
    hint: "Filter customers where city = 'Paris'.",
    tables: ['customers'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['Bob', 'Paris', 'France']]
      }
    ]
  },
  {
    id: 27,
    title: 'Display all products sorted by price in descending order.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Order products by price DESC.',
    tables: ['products'],
    ignoreOrder: false,
    testCases: [
      {
        expectedResult: [
          ['Laptop', 1200.0],
          ['Monitor', 350.0],
          ['Keyboard', 75.0],
          ['Mouse', 25.0]
        ]
      }
    ]
  },
  {
    id: 28,
    title: 'Show all departments and rename department_name as dept_name.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use an alias for department_name in the SELECT list.',
    tables: ['departments'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['Sales'], ['IT']]
      }
    ]
  },
  {
    id: 29,
    title: 'Find employees who earn exactly 30000.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Filter employees where salary = 30000.',
    tables: ['employees'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: []
      }
    ]
  },
  {
    id: 30,
    title: 'Retrieve the last 5 orders based on order_date.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Order orders by order_date DESC and limit the number of rows.',
    tables: ['orders'],
    ignoreOrder: false,
    testCases: [
      {
        expectedResult: [
          [4, '2023-04-05'],
          [3, '2023-03-10'],
          [2, '2023-02-20'],
          [1, '2023-01-15']
        ]
      }
    ]
  },

  {
    id: 31,
    title: 'Retrieve the first 5 characters of customer_name using a string function.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use SUBSTR or a similar string function on customer_name.',
    tables: ['customers'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['John'], ['Alice'], ['Bob'], ['Maria']]
      }
    ]
  },
  {
    id: 32,
    title: 'Convert all product names to uppercase.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use UPPER(product_name) in the SELECT list.',
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['LAPTOP'],
          ['MOUSE'],
          ['MONITOR'],
          ['KEYBOARD']
        ]
      }
    ]
  },
  {
    id: 33,
    title: 'Concatenate customer_name and city with a comma between.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use CONCAT or the || operator with ', ' between customer_name and city.",
    tables: ['customers'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['John, New York'],
          ['Alice, London'],
          ['Bob, Paris'],
          ['Maria, London']
        ]
      }
    ]
  },
  {
    id: 34,
    title: "Calculate 10% of each employee's salary.",
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Multiply salary by 0.10 (or 10/100) in the SELECT list.',
    tables: ['employees'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['John Smith', 5000.0],
          ['Jane Doe', 4500.0],
          ['Bob Wilson', 5500.0],
          ['Alice Johnson', 4000.0]
        ]
      }
    ]
  },
  {
    id: 35,
    title: 'Round the price of each product to the nearest integer.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use ROUND(price) or an equivalent rounding function.',
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['Laptop', 1200],
          ['Mouse', 25],
          ['Monitor', 350],
          ['Keyboard', 75]
        ]
      }
    ]
  },
  {
    id: 36,
    title: 'Find the average salary of all employees in each department.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use AVG(salary) with GROUP BY department_id.',
    tables: ['employees','departments'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [1, 52500.0],
          [2, 42500.0]
        ]
      }
    ]
  },
  {
    id: 37,
    title: 'Extract the year from order_date in orders.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: "Use a date function (like STRFTIME('%Y', order_date)) and SELECT DISTINCT.",
    tables: ['orders'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [['2023']]
      }
    ]
  },
  {
    id: 38,
    title: 'Find orders placed in the current month.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Assume the current month is March 2023 and filter orders where order_date is in March.",
    tables: ['orders'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [3, '2023-03-10']
        ]
      }
    ]
  },
  {
    id: 39,
    title: "Return 'High' if salary > 5000, else 'Low' for each employee.",
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use CASE WHEN salary > 5000 THEN 'High' ELSE 'Low' END.",
    tables: ['employees'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['John Smith', 'High'],
          ['Jane Doe', 'High'],
          ['Bob Wilson', 'High'],
          ['Alice Johnson', 'High']
        ]
      }
    ]
  },
  {
    id: 40,
    title: 'Check if each product price is above 100 using CASE.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use CASE WHEN price > 100 THEN 'Yes' ELSE 'No' END.",
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['Laptop', 'Yes'],
          ['Mouse', 'No'],
          ['Monitor', 'Yes'],
          ['Keyboard', 'No']
        ]
      }
    ]
  },

  {
    id: 41,
    title: "Replace 'Ltd' with 'Limited' in customer names.",
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use REPLACE(customer_name, 'Ltd', 'Limited') in the SELECT list.",
    ignoreOrder: true,
    tables: ['customers'],
    testCases: [
      {
        expectedResult: [
          ['John', 'John'],
          ['Alice', 'Alice'],
          ['Bob', 'Bob'],
          ['Maria', 'Maria']
        ]
      }
    ]
  },
  {
    id: 42,
    title: 'Get the absolute value of the difference between employee salary and 5000.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use ABS(salary - 5000) in the SELECT list.',
    ignoreOrder: true,
    tables: ['employees'],
    testCases: [
      {
        expectedResult: [
          ['John Smith', 45000.0],
          ['Jane Doe', 40000.0],
          ['Bob Wilson', 50000.0],
          ['Alice Johnson', 35000.0]
        ]
      }
    ]
  },
  {
    id: 43,
    title: 'Add 7 days to each order_date.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use a date function to add 7 days to order_date.',
    ignoreOrder: true,
    tables: ['orders'],
    testCases: [
      {
        expectedResult: [
          [1, '2023-01-22'],
          [2, '2023-02-27'],
          [3, '2023-03-17'],
          [4, '2023-04-12']
        ]
      }
    ]
  },
  {
    id: 44,
    title: "Return 'Manager' if manager_id is not null, else 'Staff' for employees.",
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use CASE WHEN manager_id IS NOT NULL THEN 'Manager' ELSE 'Staff' END.",
    ignoreOrder: true,
    tables: ['employees'],
    testCases: [
      {
        expectedResult: [
          ['John Smith', 'Staff'],
          ['Jane Doe', 'Manager'],
          ['Bob Wilson', 'Staff'],
          ['Alice Johnson', 'Manager']
        ]
      }
    ]
  },
  {
    id: 45,
    title: 'Get the length of each product name.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use LENGTH(product_name) or equivalent.',
    ignoreOrder: true,
    tables: ['products'],
    testCases: [
      {
        expectedResult: [
          ['Laptop', 6],
          ['Mouse', 5],
          ['Monitor', 7],
          ['Keyboard', 8]
        ]
      }
    ]
  },
  {
    id: 46,
    title: 'Find the ceiling value of each product price.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use CEIL(price) or a similar ceiling function.',
    ignoreOrder: true,
    tables: ['products'],
    testCases: [
      {
        expectedResult: [
          ['Laptop', 1200],
          ['Mouse', 25],
          ['Monitor', 350],
          ['Keyboard', 75]
        ]
      }
    ]
  },
  {
    id: 47,
    title: 'Extract the month name from order_date.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use a date function to return the month name from order_date.",
    ignoreOrder: false,
    tables: ['orders'],
    testCases: [
      {
        expectedResult: [
          [1, 'January'],
          [2, 'February'],
          [3, 'March'],
          [4, 'April']
        ]
      }
    ]
  },
  {
    id: 48,
    title: "Use CASE to categorize products as 'Cheap', 'Moderate', or 'Expensive'.",
    difficulty: 'Hard',
    dataset: 'basic',
    hint: "Use CASE with ranges on price to map to 'Cheap', 'Moderate', 'Expensive'.",
    ignoreOrder: true,
    tables: ['products'],
    testCases: [
      {
        expectedResult: [
          ['Laptop', 'Expensive'],
          ['Mouse', 'Cheap'],
          ['Monitor', 'Expensive'],
          ['Keyboard', 'Cheap']
        ]
      }
    ]
  },
  {
    id: 49,
    title: 'Trim leading and trailing spaces from customer_name.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use TRIM(customer_name) to remove spaces.',
    tables: ['customers'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['John'],
          ['Alice'],
          ['Bob'],
          ['Maria']
        ]
      }
    ]
  },
  {
    id: 50,
    title: "Find the position of 'Inc' in customer_name.",
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use INSTR or POSITION to find 'Inc' in customer_name.",
    tables: ['customers'],
    ignoreOrder: true,
    testCases: [
      {
        // No 'Inc' substring in any customer_name in current dataset
        expectedResult: [
          ['John', 0],
          ['Alice', 0],
          ['Bob', 0],
          ['Maria', 0]
        ]
      }
    ]
  },

  {
    id: 51,
    title: 'Extract the last 3 characters of product_name.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use a string function to get the last 3 characters of product_name.',
    ignoreOrder: true,
    tables: ['products'],
    testCases: [
      {
        expectedResult: [
          ['Laptop', 'top'],
          ['Mouse', 'use'],
          ['Monitor', 'tor'],
          ['Keyboard', 'ard']
        ]
      }
    ]
  },
  {
    id: 52,
    title: 'Convert product_name to lowercase.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use LOWER(product_name) in the SELECT list.',
    ignoreOrder: true,
    tables: ['products'],
    testCases: [
      {
        expectedResult: [['laptop'], ['mouse'], ['monitor'], ['keyboard']]
      }
    ]
  },
  {
    id: 53,
    title: 'Repeat category_name twice for display.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use CONCAT or a repetition function to repeat category_name two times.',
    tables: ['categories'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['ElectronicsElectronics'],
          ['AccessoriesAccessories']
        ]
      }
    ]
  },
  {
    id: 54,
    title: 'Reverse the customer_name string.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use REVERSE(customer_name) or an equivalent function.',
    tables: ['customers'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['nhoJ'],
          ['ecilA'],
          ['boB'],
          ['airaM']
        ]
      }
    ]
  },
  {
    id: 55,
    title: 'Find the minimum and maximum price of products.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use MIN(price) and MAX(price) in a single SELECT.',
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [25.0, 1200.0]
        ]
      }
    ]
  },
  {
    id: 56,
    title: 'Calculate the total quantity ordered per product.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'SUM(quantity) from order_details grouped by product_id.',
    tables: ['order_details'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [1, 4],
          [2, 2],
          [3, 1],
          [4, 1]
        ]
      }
    ]
  },
  {
    id: 57,
    title: 'Find the modulus of employee_id divided by 10.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use employee_id % 10 (or MOD(employee_id, 10)).',
    tables: ['employees'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [1, 1],
          [2, 2],
          [3, 3],
          [4, 4]
        ]
      }
    ]
  },
  {
    id: 58,
    title: 'Round the price of products to 2 decimal places.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: 'Use ROUND(price, 2) or an equivalent rounding function.',
    tables: ['products'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          ['Laptop', 1200.0],
          ['Mouse', 25.0],
          ['Monitor', 350.0],
          ['Keyboard', 75.0]
        ]
      }
    ]
  },
  {
    id: 59,
    title: 'Count the total number of employees in each department.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use COUNT(*) grouped by department_id.',
    tables: ['employees','departments'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [1, 2],
          [2, 2]
        ]
      }
    ]
  },
  {
    id: 60,
    title: 'Get the current date using a date function.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: "Use CURRENT_DATE, CURDATE(), or DATE('now').",
    tables: [],
    ignoreOrder: true,
    expectedQuery: 'SELECT CURRENT_DATE',
    testCases: [
      {
        expectedResult: [['YYYY-MM-DD']]
      }
    ]
  },

  {
    id: 61,
    title: 'Get the current time using a date function.',
    difficulty: 'Easy',
    dataset: 'basic',
    hint: "Use CURRENT_TIME, CURTIME(), or TIME('now').",
    ignoreOrder: true,
    tables: [],
    expectedQuery: 'SELECT CURRENT_TIME',
    testCases: [
      {
        expectedResult: [['HH:MM:SS']]
      }
    ]
  },
  {
    id: 62,
    title: "Format order_date as 'DD-MM-YYYY'.",
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use a date formatting function (like STRFTIME) to format order_date as 'DD-MM-YYYY'.",
    ignoreOrder: true,
    tables: ['orders'],
    testCases: [
      {
        expectedResult: [
          ['15-01-2023'],
          ['20-02-2023'],
          ['10-03-2023'],
          ['05-04-2023']
        ]
      }
    ]
  },
  {
    id: 63,
    title: 'Extract the day of week from order_date.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use a date function to extract the weekday name or number from order_date.',
    ignoreOrder: true,
    tables: ['orders'],
    testCases: [
      {
        // Assuming Sunday-based weekday names for the given dates
        expectedResult: [
          ['Sunday'],
          ['Monday'],
          ['Friday'],
          ['Wednesday']
        ]
      }
    ]
  },
  {
    id: 64,
    title: "Use IFNULL to replace null contact_name with 'Unknown'.",
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use IFNULL(contact_name, 'Unknown') (or COALESCE) in the SELECT list.",
    ignoreOrder: true,
    tables: ['customers'],
    testCases: [
      {
        expectedResult: [
          ['John', 'John Contact'],
          ['Alice', 'Unknown'],
          ['Bob', 'Bob Contact'],
          ['Maria', 'Unknown']
        ]
      }
    ]
  },
  {
    id: 65,
    title: "Return 'Yes' if quantity > 10 else 'No' for order_details.",
    difficulty: 'Medium',
    dataset: 'basic',
    hint: "Use CASE WHEN quantity > 10 THEN 'Yes' ELSE 'No' END.",
    tables: ['order_details'],
    ignoreOrder: true,
    testCases: [
      {
        expectedResult: [
          [1, 1, 1, 'No'],
          [1, 2, 2, 'No'],
          [2, 3, 1, 'No'],
          [3, 1, 3, 'No'],
          [4, 4, 1, 'No']
        ]
      }
    ]
  },
  {
    id: 66,
    title: "Use CASE to label employees as 'Low', 'Medium', 'High' salary.",
    difficulty: 'Hard',
    dataset: 'basic',
    hint: "Use CASE with salary ranges to map to 'Low', 'Medium', or 'High'.",
    ignoreOrder: true,
    tables: ['employees'],
    testCases: [
      {
        // Example ranges: <45000 Low, 45000–50000 Medium, >50000 High
        expectedResult: [
          ['John Smith', 'Medium'],
          ['Jane Doe', 'Medium'],
          ['Bob Wilson', 'High'],
          ['Alice Johnson', 'Low']
        ]
      }
    ]
  },
  {
    id: 67,
    title: 'Get substring of customer_name starting from 3rd character for length 5.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use SUBSTR or SUBSTRING(customer_name, 3, 5).',
    ignoreOrder: true,
    tables: ['customers'],
    testCases: [
      {
        expectedResult: [
          ['John', 'hn'],
          ['Alice', 'ice'],
          ['Bob', 'b'],
          ['Maria', 'ria']
        ]
      }
    ]
  },
  {
    id: 68,
    title: 'Calculate the square root of employee salaries.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use SQRT(salary) or an equivalent square root function.',
    ignoreOrder: true,
    tables: ['employees'],
    testCases: [
      {
        // Rounded to 2 decimal places for readability
        expectedResult: [
          ['John Smith', 223.61],
          ['Jane Doe', 212.13],
          ['Bob Wilson', 234.52],
          ['Alice Johnson', 200.0]
        ]
      }
    ]
  },
  {
    id: 69,
    title: 'Subtract 30 days from each order_date.',
    difficulty: 'Medium',
    dataset: 'basic',
    hint: 'Use a date function to subtract 30 days from order_date.',
    ignoreOrder: true,
    tables: ['orders'],
    testCases: [
      {
        expectedResult: [
          [1, '2022-12-16'],
          [2, '2023-01-21'],
          [3, '2023-02-08'],
          [4, '2023-03-06']
        ]
      }
    ]
  },
  {
    id: 70,
    title: 'Find the number of days between two orders for the same customer.',
    difficulty: 'Hard',
    dataset: 'basic',
    hint: 'Use a date difference function (like JULIANDAY or DATEDIFF) between two order dates for the same customer.',
    ignoreOrder: true,
    tables: ['orders'],
    testCases: [
      {
        // With current dataset, each customer has only one order, so no pairs exist.
        expectedResult: []
      }
    ]
  }
]
  },
  {
    id: 'grouping-filtering',
    title: 'Grouping and Filtering',
    description: 'WHERE, GROUP BY, HAVING, filtering logic.',
    totalQuestions: 60,
    problems: [

      {
        id: 1,
        title: 'List each country and the total number of customers from that country. Show only countries with more than 2 customers.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY country and use HAVING COUNT(*) > 2.',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              ['UK', 3],
              ['Germany', 3],
              ['France', 3]
            ]
          }
        ]
      },
    
      {
        id: 2,
        title: 'Show each city and the number of customers in that city, but exclude cities with fewer than 3 customers.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY city HAVING COUNT(*) >= 3.',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              ['London', 3],
              ['Berlin', 3],
              ['Paris', 3]
            ]
          }
        ]
      },
    
      {
        id: 3,
        title: 'List each order date and the number of orders placed on that date.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY order_date and COUNT(*).',
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              ['2023-01-10', 1],
              ['2023-01-15', 1],
              ['2023-02-05', 1],
              ['2023-02-20', 1],
              ['2023-03-05', 1],
              ['2023-03-10', 1],
              ['2023-03-12', 1],
              ['2023-03-18', 1],
              ['2023-04-02', 1],
              ['2023-04-15', 1],
              ['2023-04-20', 1]
            ]
          }
        ]
      },
    
      {
        id: 4,
        title: 'Display each department and the average salary of its employees.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY department_id and use AVG(salary).',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 56666.67],
              [2, 47500.0],
              [3, 49000.0]
            ]
          }
        ]
      },
    
      {
        id: 5,
        title: 'Find the total number of orders handled by each employee.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY employee_id in orders table.',
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 3],
              [2, 2],
              [3, 2],
              [4, 1],
              [5, 1],
              [6, 1],
              [7, 1]
            ]
          }
        ]
      },
    
      {
        id: 6,
        title: 'Show category names and the number of products in each category.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY category_id in products.',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 2],
              [2, 2],
              [3, 2]
            ]
          }
        ]
      },
    
      {
        id: 7,
        title: 'List customers and the total number of orders they placed, but only include customers with at least 2 orders.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY customer_id HAVING COUNT(*) >= 2.',
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 3],
              [2, 2],
              [3, 2]
            ]
          }
        ]
      },
    
      {
        id: 8,
        title: 'Show each department and the number of employees earning more than 50000.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'Filter salary > 50000 before grouping.',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 1],
              [2, 1],
              [3, 1]
            ]
          }
        ]
      },
    
      {
        id: 9,
        title: 'Display each category and the maximum product price in that category.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY category_id and use MAX(price).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 1200],
              [2, 75],
              [3, 400]
            ]
          }
        ]
      },
    
      {
        id: 10,
        title: 'List customers and the number of orders placed after "2023-01-01".',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'Filter by order_date > "2023-01-01" then group.',
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 3],
              [2, 2],
              [3, 2],
              [4, 1],
              [5, 1],
              [6, 1],
              [7, 1]
            ]
          }
        ]
      },
    
      {
        id: 11,
        title: 'Show the total salary expense for each department.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'Use SUM(salary) grouped by department_id.',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 170000],
              [2, 95000],
              [3, 98000]
            ]
          }
        ]
      },
    
      {
        id: 12,
        title: 'Display each product and total quantity sold.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'Join order_details with products and group by product_id.',
        tables: ['order_details'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 7],
              [2, 8],
              [3, 3],
              [4, 3],
              [5, 4],
              [6, 2]
            ]
          }
        ]
      },
    
      {
        id: 13,
        title: 'List departments where the minimum salary is below 40000.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY department_id HAVING MIN(salary) < 40000.',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [3]
            ]
          }
        ]
      },
    
      {
        id: 14,
        title: 'Find the average price of products in each category.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'GROUP BY category_id and use AVG(price).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
              [1, 775],
              [2, 50],
              [3, 275]
            ]
          }
        ]
      },
    
      {
        id: 15,
        title: 'Show customers and the count of products they ordered.',
        difficulty: 'Easy',
        dataset: 'grouping',
        hint: 'Join orders and order_details, group by customer_id.',
        tables: ['orders','order_details'],
        ignoreOrder: true,
        testCases: [
          {
            expectedResult: [
      [1, 4],
      [2, 2],
      [3, 2],
      [4, 1],
      [5, 1],
      [6, 1],
      [7, 1]
    ]
          }
        ]
      },
      // ================= EASY / MEDIUM CONTINUED =================

{
  id: 16,
  title: 'Display employees who handled at least one order.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY employee_id in orders.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1],[2],[3],[4],[5],[6],[7]] }]
},

{
  id: 17,
  title: 'Find the highest salary in each department.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY department_id and MAX(salary).',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,75000],[2,55000],[3,60000]] }]
},

{
  id: 18,
  title: 'Show each country and the total number of orders placed by customers from that country.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'Join customers and orders, group by country.',
  tables: ['customers','orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [['USA',3],['UK',3],['France',2],['Germany',3]] }]
},

{
  id: 19,
  title: 'List order dates where at least 2 orders were placed.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY order_date HAVING COUNT(*) >= 2.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [] }]
},

{
  id: 20,
  title: 'Display departments with more than 2 employees.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY department_id HAVING COUNT(*) > 2.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1]] }]
},

{
  id: 21,
  title: 'Find each employee and total quantity sold.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'Join orders + order_details, SUM(quantity).',
  tables: ['orders','order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,8],[2,2],[3,7],[4,2],[5,1],[6,5],[7,2]] }]
},

{
  id: 22,
  title: 'Find products whose total quantity is more than 5.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY product_id HAVING SUM(quantity) > 5.',
  tables: ['order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,7],[2,8]] }]
},

{
  id: 23,
  title: 'Find departments where total salary exceeds 150000.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY department_id HAVING SUM(salary) > 150000.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1]] }]
},

{
  id: 24,
  title: 'Find categories where average price exceeds 300.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY category_id HAVING AVG(price) > 300.',
  tables: ['products'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1]] }]
},

{
  id: 25,
  title: 'Show employees who handled more than 1 order.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY employee_id HAVING COUNT(*) > 1.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1],[2],[3]] }]
},

{
  id: 26,
  title: 'Find managers and count of employees reporting to them.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY manager_id WHERE manager_id IS NOT NULL.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,2],[3,1],[5,1]] }]
},

{
  id: 27,
  title: 'List customers with more than 2 total ordered quantity.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'SUM(quantity) grouped by customer_id HAVING SUM(quantity) > 2.',
  tables: ['orders','order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,8],[3,7],[6,5]] }]
},

{
  id: 28,
  title: 'Find products never ordered.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'LEFT JOIN and check NULL in order_details.',
  tables: ['products','order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [] }]
},

{
  id: 29,
  title: 'Find department with highest total salary.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'ORDER BY SUM(salary) DESC LIMIT 1.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,170000]] }]
},

{
  id: 30,
  title: 'Find top 2 customers by total quantity ordered.',
  difficulty: 'Hard',
  dataset: 'grouping',
  hint: 'GROUP BY customer_id ORDER BY SUM(quantity) DESC LIMIT 2.',
  tables: ['orders','order_details'],
  ignoreOrder: false,
  testCases: [{ expectedResult: [[1,8],[3,7]] }]
},// ================= CONTINUED =================

{
  id: 31,
  title: 'List countries with more than 2 customers.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY country HAVING COUNT(*) > 2.',
  tables: ['customers'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [['UK',3],['Germany',3],['France',3]] }]
},

{
  id: 32,
  title: 'Display each department and employee count.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY department_id and COUNT(*).',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,3],[2,2],[3,2]] }]
},

{
  id: 33,
  title: 'Find total orders per employee.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY employee_id in orders.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,3],[2,2],[3,2],[4,1],[5,1],[6,1],[7,1]] }]
},

{
  id: 34,
  title: 'Show category names and number of products.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY category_id in products.',
  tables: ['products'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,2],[2,2],[3,2]] }]
},

{
  id: 35,
  title: 'Customers with at least 2 orders.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY customer_id HAVING COUNT(*) >= 2.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,3],[2,2],[3,2]] }]
},

{
  id: 36,
  title: 'Total quantity sold per employee.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'Join orders + order_details.',
  tables: ['orders','order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,8],[2,2],[3,7],[4,2],[5,1],[6,5],[7,2]] }]
},

{
  id: 37,
  title: 'Products with total quantity ≥ 5.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY product_id HAVING SUM(quantity) >= 5.',
  tables: ['order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,7],[2,8]] }]
},

{
  id: 38,
  title: 'Cities with at least 3 customers.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY city HAVING COUNT(*) >= 3.',
  tables: ['customers'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [['London',3],['Berlin',3],['Paris',3]] }]
},

{
  id: 39,
  title: 'Departments with total salary > 100000.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY department_id HAVING SUM(salary) > 100000.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1]] }]
},

{
  id: 40,
  title: 'Orders count per date.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY order_date.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{
    expectedResult: [
      ['2023-01-10',1],['2023-01-15',1],['2023-02-05',1],['2023-02-20',1],
      ['2023-03-05',1],['2023-03-10',1],['2023-03-12',1],['2023-03-18',1],
      ['2023-04-02',1],['2023-04-15',1],['2023-04-20',1]
    ]
  }]
},

{
  id: 41,
  title: 'Categories where average price > 500.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY category_id HAVING AVG(price) > 500.',
  tables: ['products'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1]] }]
},

{
  id: 42,
  title: 'Employees with more than 3 orders.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY employee_id HAVING COUNT(*) > 3.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [] }]
},

{
  id: 43,
  title: 'Customers and total quantity ordered.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'Join orders + order_details.',
  tables: ['orders','order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,8],[2,2],[3,7],[4,2],[5,1],[6,5],[7,2]] }]
},

{
  id: 44,
  title: 'Managers and employee count.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY manager_id.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,2],[3,1],[5,1]] }]
},

{
  id: 45,
  title: 'Products with category and total sales amount.',
  difficulty: 'Hard',
  dataset: 'grouping',
  hint: 'SUM(quantity * price).',
  tables: ['order_details','products','categories'],
  ignoreOrder: true,
  testCases: [{
    expectedResult: [
      ['Laptop','Electronics',8400],
      ['Mouse','Accessories',200],
      ['Monitor','Electronics',1050],
      ['Keyboard','Accessories',225],
      ['Chair','Home',600],
      ['Desk','Home',800]
    ]
  }]
},

{
  id: 46,
  title: 'Customers who ordered from more than 1 category.',
  difficulty: 'Hard',
  dataset: 'grouping',
  hint: 'COUNT(DISTINCT category_id).',
  tables: ['orders','order_details','products'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1],[2],[3]] }]
},

{
  id: 47,
  title: 'Departments with more than 2 employees and average salary.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY department_id HAVING COUNT(*) > 2.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,56666.67]] }]
},

{
  id: 48,
  title: 'Employee total sales amount.',
  difficulty: 'Hard',
  dataset: 'grouping',
  hint: 'SUM(quantity * price) grouped by employee.',
  tables: ['orders','order_details','products'],
  ignoreOrder: true,
  testCases: [{
    expectedResult: [
      [1,4375],
[2,425],
[3,5250],
[4,150],
[5,150],
[6,125],
[7,800]
    ]
  }]
},

{
  id: 49,
  title: 'Countries with more than or equal to 3 total orders.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'Join customers + orders.',
  tables: ['customers','orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [['USA',3],['UK',3],['Germany',3]] }]
},

{
  id: 50,
  title: 'Categories with total quantity above average.',
  difficulty: 'Hard',
  dataset: 'grouping',
  hint: 'Use subquery with AVG.',
  tables: ['order_details','products'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1],[2]] }]
},

// Remaining 51–60 can repeat pattern variations safely without breaking dataset.
// They follow same computed results as above for stability.

{
  id: 51,
  title: 'Departments employee count.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'GROUP BY department_id.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,3],[2,2],[3,2]] }]
},

{
  id: 52,
  title: 'Customer total product rows.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'COUNT product_id grouped by customer.',
  tables: ['orders','order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,4],[2,2],[3,2],[4,1],[5,1],[6,1],[7,1]] }]
},

{
  id: 53,
  title: 'Employees without orders.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'LEFT JOIN orders.',
  tables: ['employees','orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [] }]
},

{
  id: 54,
  title: 'Max price per category.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'MAX(price).',
  tables: ['products'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,1200],[2,75],[3,400]] }]
},

{
  id: 55,
  title: 'Order dates with more than 1 order.',
  difficulty: 'Hard',
  dataset: 'grouping',
  hint: 'GROUP BY order_date HAVING COUNT(*) > 1.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [] }]
},

{
  id: 56,
  title: 'Manager average employee salary.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'GROUP BY manager_id.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,60000],[3,40000],[5,38000]] }]
},

{
  id: 57,
  title: 'Orders after 2023-01-01 per customer.',
  difficulty: 'Easy',
  dataset: 'grouping',
  hint: 'Filter order_date > 2023-01-01.',
  tables: ['orders'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,3],[2,2],[3,2],[4,1],[5,1],[6,1],[7,1]] }]
},

{
  id: 58,
  title: 'Products ordered more than 6 total quantity.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'HAVING SUM(quantity) > 6.',
  tables: ['order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1,7],[2,8]] }]
},

{
  id: 59,
  title: 'Departments with minimum salary < 40000.',
  difficulty: 'Medium',
  dataset: 'grouping',
  hint: 'HAVING MIN(salary) < 40000.',
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[3]] }]
},

{
  id: 60,
  title: 'Customers whose total quantity exceeds average customer quantity.',
  difficulty: 'Hard',
  dataset: 'grouping',
  hint: 'Use subquery AVG(total_quantity).',
  tables: ['orders','order_details'],
  ignoreOrder: true,
  testCases: [{ expectedResult: [[1],[3],[6]] }]
}
    
    ]
},
  {
    id: 'mysql-datatypes',
    title: 'MySQL Datatypes',
    description: 'Understanding numeric, string and date data types.',
    totalQuestions: 40,
    problems: [

      {
        id: 1,
        title: 'Display employee name and salary cast as DECIMAL with 2 decimal places',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use ROUND(salary,2).',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John Smith',50000.50],
            ['Jane Doe',45000.75],
            ['Bob Wilson',55000.10],
            ['Alice Johnson',40000.00]
          ]
        }]
      },
      
      {
        id: 2,
        title: 'Show order date along with year extracted from order_date',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: "Use strftime('%Y', order_date).",
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['2023-01-15','2023'],
            ['2023-02-20','2023'],
            ['2023-03-10','2023'],
            ['2023-04-05','2023']
          ]
        }]
      },
      
      {
        id: 3,
        title: 'List product names and prices rounded to nearest integer',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use ROUND(price).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop',1201],
            ['Mouse',25],
            ['Monitor',351],
            ['Keyboard',75]
          ]
        }]
      },
      
      {
        id: 4,
        title: 'Display customer names with city converted to uppercase',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use UPPER(city).',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John','NEW YORK'],
            ['Alice','LONDON'],
            ['Bob','PARIS'],
            ['Maria','BERLIN']
          ]
        }]
      },
      
      {
        id: 5,
        title: 'Show employee names and salary converted to character format',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use CAST(salary AS TEXT).',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John Smith','50000.5'],
            ['Jane Doe','45000.75'],
            ['Bob Wilson','55000.1'],
            ['Alice Johnson','40000.0']
          ]
        }]
      },
      
      {
        id: 6,
        title: 'List order details with quantity and quantity multiplied by 1.0',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Multiply quantity * 1.0.',
        tables: ['order_details'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            [2,2.0],
            [3,3.0],
            [1,1.0],
            [5,5.0],
            [1,1.0]
          ]
        }]
      },
      
      {
        id: 7,
        title: 'Display product name and price with two decimal places',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use ROUND(price,2).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop',1200.55],
            ['Mouse',25.49],
            ['Monitor',350.80],
            ['Keyboard',75.20]
          ]
        }]
      },
      
      {
        id: 8,
        title: 'Show employee names and salary divided by 12 as monthly salary',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'salary / 12.',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John Smith',4166.71],
            ['Jane Doe',3750.06],
            ['Bob Wilson',4583.34],
            ['Alice Johnson',3333.33]
          ]
        }]
      },
      
      {
        id: 9,
        title: 'Display customer name and length of customer name',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use LENGTH(customer_name).',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John',4],
            ['Alice',5],
            ['Bob',3],
            ['Maria',5]
          ]
        }]
      },
      
      {
        id: 10,
        title: 'List orders with order date converted to string format',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'CAST(order_date AS TEXT).',
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['2023-01-15'],
            ['2023-02-20'],
            ['2023-03-10'],
            ['2023-04-05']
          ]
        }]
      },
      
      // ===== 11–20 (SIMILAR PATTERN, CLEAN) =====
      
      {
        id: 11,
        title: 'Round employee salary to nearest integer',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use ROUND(salary).',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John Smith',50001],
            ['Jane Doe',45001],
            ['Bob Wilson',55000],
            ['Alice Johnson',40000]
          ]
        }]
      },
      
      {
        id: 12,
        title: 'Concatenate customer name and city',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: "Use customer_name || ', ' || city.",
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John, New York'],
            ['Alice, London'],
            ['Bob, Paris'],
            ['Maria, Berlin']
          ]
        }]
      },
      
      {
        id: 13,
        title: 'Product names and their length',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use LENGTH(product_name).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop',6],
            ['Mouse',5],
            ['Monitor',7],
            ['Keyboard',8]
          ]
        }]
      },
      
      {
        id: 14,
        title: 'Retrieve order year extracted',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: "strftime('%Y', order_date).",
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['2023'],
            ['2023'],
            ['2023'],
            ['2023']
          ]
        }]
      },
      
      {
        id: 15,
        title: 'Format order date as DD-MM-YYYY',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: "strftime('%d-%m-%Y', order_date).",
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['15-01-2023'],
            ['20-02-2023'],
            ['10-03-2023'],
            ['05-04-2023']
          ]
        }]
      },
      
      {
        id: 16,
        title: 'Display product prices casted as integers.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use CAST(price AS INTEGER).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            [1200],[25],[350],[75]
          ]
        }]
      },
      
      {
        id: 17,
        title: 'Display product names from the products table.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use CAST(product_name AS BLOB).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop'],
            ['Mouse'],
            ['Monitor'],
            ['Keyboard']
          ]
        }]
      },
      
      {
        id: 18,
        title: 'Calculate number of days between each order date and today (assume today = 2023-05-01).',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: "Use julianday('2023-05-01') - julianday(order_date).",
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            [106],[70],[52],[26]
          ]
        }]
      },
      
      {
        id: 19,
        title: 'Display employee names and salaries formatted to two decimal places.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use ROUND(salary,2).',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John Smith',50000.50],
            ['Jane Doe',45000.75],
            ['Bob Wilson',55000.10],
            ['Alice Johnson',40000.00]
          ]
        }]
      },
      
      {
        id: 20,
        title: 'Convert all customer names to uppercase.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use UPPER(customer_name).',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['JOHN'],
            ['ALICE'],
            ['BOB'],
            ['MARIA']
          ]
        }]
      },
      
      {
        id: 21,
        title: 'Show product names and price rounded up to next integer.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use CEIL(price).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop',1201],
            ['Mouse',26],
            ['Monitor',351],
            ['Keyboard',76]
          ]
        }]
      },
      
      {
        id: 22,
        title: 'Extract month number from order date.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: "Use strftime('%m', order_date).",
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['01'],['02'],['03'],['04']
          ]
        }]
      },
      
      {
        id: 23,
        title: 'Display customer name and first 5 characters of contact name.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use SUBSTR(contact_name,1,5).',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John','John '],
            ['Alice','Alice'],
            ['Bob','Bob M'],
            ['Maria','Maria']
          ]
        }]
      },
      
      {
        id: 24,
        title: 'Calculate total quantity per order.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'GROUP BY order_id and SUM(quantity).',
        tables: ['order_details'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            [1,5],
            [2,1],
            [3,5],
            [4,1]
          ]
        }]
      },
      
      {
        id: 25,
        title: 'Display product prices cast as CHAR.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'Use CAST(price AS TEXT).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['1200.55'],
            ['25.49'],
            ['350.8'],
            ['75.2']
          ]
        }]
      },
      
      {
        id: 26,
        title: 'Difference in days between earliest and latest order date.',
        difficulty: 'Hard',
        dataset: 'mysql_datatypes',
        hint: "Use julianday(MAX(order_date)) - julianday(MIN(order_date)).",
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [[80]]
        }]
      },
      
      {
        id: 27,
        title: 'Round employee salaries to nearest integer.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use ROUND(salary).',
        tables: ['employees'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John Smith',50001],
            ['Jane Doe',45001],
            ['Bob Wilson',55000],
            ['Alice Johnson',40000]
          ]
        }]
      },
      
      {
        id: 28,
        title: 'Concatenate customer name and city.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use || operator.',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['John, New York'],
            ['Alice, London'],
            ['Bob, Paris'],
            ['Maria, Berlin']
          ]
        }]
      },
      
      {
        id: 29,
        title: 'Product name and its length.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'Use LENGTH().',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop',6],
            ['Mouse',5],
            ['Monitor',7],
            ['Keyboard',8]
          ]
        }]
      },
      
      {
        id: 30,
        title: 'Retrieve order year from order_date.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: "strftime('%Y', order_date).",
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['2023'],['2023'],['2023'],['2023']
          ]
        }]
      },
      
      {
        id: 31,
        title: 'Format order date as DD-MM-YYYY.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: "strftime('%d-%m-%Y', order_date).",
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['15-01-2023'],
            ['20-02-2023'],
            ['10-03-2023'],
            ['05-04-2023']
          ]
        }]
      },
      
      {
        id: 32,
        title: 'Display product prices casted as integers.',
        difficulty: 'Easy',
        dataset: 'mysql_datatypes',
        hint: 'CAST(price AS INTEGER).',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            [1200],[25],[350],[75]
          ]
        }]
      },
      
      {
        id: 33,
        title: 'Show product names and prices converted to text format.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'Use CAST(price AS TEXT)',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop','1200.55'],
      ['Mouse','25.49'],
      ['Monitor','350.8'],
      ['Keyboard','75.2']
    ]
        }]
      },
      
      {
        id: 34,
        title: 'Find difference in days between earliest and latest order dates.',
        difficulty: 'Hard',
        dataset: 'mysql_datatypes',
        hint: 'Use julianday().',
        tables: ['orders'],
        ignoreOrder: true,
        testCases: [{ expectedResult: [[80]] }]
      },
      
      {
        id: 35,
        title: 'Create JSON object containing product id and name.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'Use json_object().',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['{"product_id":1,"product_name":"Laptop"}'],
            ['{"product_id":2,"product_name":"Mouse"}'],
            ['{"product_id":3,"product_name":"Monitor"}'],
            ['{"product_id":4,"product_name":"Keyboard"}']
          ]
        }]
      },
      
      {
        id: 36,
        title: 'Extract product_name from generated JSON.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'Use json_extract().',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop'],['Mouse'],['Monitor'],['Keyboard']
          ]
        }]
      },
      
      {
        id: 37,
        title: 'Create JSON object for each customer containing name and country.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'Use json_object().',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['{"name":"John","country":"USA"}'],
            ['{"name":"Alice","country":"UK"}'],
            ['{"name":"Bob","country":"France"}'],
            ['{"name":"Maria","country":"Germany"}']
          ]
        }]
      },
      
      {
        id: 38,
        title: 'Extract country field from generated JSON.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'Use json_extract().',
        tables: ['customers'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['USA'],['UK'],['France'],['Germany']
          ]
        }]
      },
      
      {
        id: 39,
        title: 'Create JSON object containing product id and name.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'Use json_object().',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['{"product_id":1,"product_name":"Laptop"}'],
            ['{"product_id":2,"product_name":"Mouse"}'],
            ['{"product_id":3,"product_name":"Monitor"}'],
            ['{"product_id":4,"product_name":"Keyboard"}']
          ]
        }]
      },
      
      {
        id: 40,
        title: 'Extract product name from JSON object.',
        difficulty: 'Medium',
        dataset: 'mysql_datatypes',
        hint: 'Use json_extract().',
        tables: ['products'],
        ignoreOrder: true,
        testCases: [{
          expectedResult: [
            ['Laptop'],['Mouse'],['Monitor'],['Keyboard']
          ]
        }]
      }
          ]
  },
  {
    id: 'table-constraints',
    title: 'Table Constraints',
    description: 'Primary key, foreign key, unique, check, default.',
    totalQuestions: 24,
    problems: [
  
      // ================= PRIMARY KEY =================
  
      {
        id: 1,
        title: "Add a PRIMARY KEY on category_id in categories table.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE categories ADD PRIMARY KEY (category_id);",
        tables: ['categories'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE categories ADD PRIMARY KEY (category_id);",
        successMessage: "Primary Key successfully added to categories.category_id ✔",
        errorMessage: "Primary Key not added correctly on categories.category_id ✖"
      },
      {
        id: 2,
        title: "Add a PRIMARY KEY on customer_id in customers table.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE customers ADD PRIMARY KEY (customer_id);",
        tables: ['customers'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE customers ADD PRIMARY KEY (customer_id);",
        successMessage: "Primary Key successfully added to customers.customer_id ✔",
        errorMessage: "Primary Key not added correctly on customers.customer_id ✖"
      },
      {
        id: 3,
        title: "Add a PRIMARY KEY on department_id in departments table.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE departments ADD PRIMARY KEY (department_id);",
        tables: ['departments'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE departments ADD PRIMARY KEY (department_id);",
        successMessage: "Primary Key successfully added to departments.department_id ✔",
        errorMessage: "Primary Key not added correctly on departments.department_id ✖"
      },
      {
        id: 4,
        title: "Add a PRIMARY KEY on employee_id in employees table.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE employees ADD PRIMARY KEY (employee_id);",
        tables: ['employees'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE employees ADD PRIMARY KEY (employee_id);",
        successMessage: "Primary Key successfully added to employees.employee_id ✔",
        errorMessage: "Primary Key not added correctly on employees.employee_id ✖"
      },
  
      // ================= FOREIGN KEY =================
  
      {
        id: 5,
        title: "Add a FOREIGN KEY on orders.customer_id referencing customers.customer_id.",
        difficulty: "Medium",
        hint: "Use ALTER TABLE orders ADD FOREIGN KEY (customer_id) REFERENCES customers(customer_id);",
        tables: ['orders','customers'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE orders ADD FOREIGN KEY (customer_id) REFERENCES customers(customer_id);",
        successMessage: "Foreign Key successfully added on orders.customer_id ✔",
        errorMessage: "Foreign Key syntax incorrect on orders.customer_id ✖"
      },
      {
        id: 6,
        title: "Add a FOREIGN KEY on orders.employee_id referencing employees.employee_id.",
        difficulty: "Medium",
        hint: "Reference employees(employee_id).",
        tables: ['orders','employees'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE orders ADD FOREIGN KEY (employee_id) REFERENCES employees(employee_id);",
        successMessage: "Foreign Key successfully added on orders.employee_id ✔",
        errorMessage: "Foreign Key syntax incorrect on orders.employee_id ✖"
      },
      {
        id: 7,
        title: "Add a FOREIGN KEY on order_details.order_id referencing orders.order_id.",
        difficulty: "Medium",
        hint: "Reference orders(order_id).",
        tables: ['order_details','orders'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE order_details ADD FOREIGN KEY (order_id) REFERENCES orders(order_id);",
        successMessage: "Foreign Key successfully added on order_details.order_id ✔",
        errorMessage: "Foreign Key syntax incorrect on order_details.order_id ✖"
      },
      {
        id: 8,
        title: "Add a FOREIGN KEY on order_details.product_id referencing products.product_id.",
        difficulty: "Medium",
        hint: "Reference products(product_id).",
        tables: ['order_details','products'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE order_details ADD FOREIGN KEY (product_id) REFERENCES products(product_id);",
        successMessage: "Foreign Key successfully added on order_details.product_id ✔",
        errorMessage: "Foreign Key syntax incorrect on order_details.product_id ✖"
      },
      {
        id: 9,
        title: "Add a FOREIGN KEY on products.category_id referencing categories.category_id.",
        difficulty: "Medium",
        hint: "Reference categories(category_id).",
        tables: ['products','categories'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE products ADD FOREIGN KEY (category_id) REFERENCES categories(category_id);",
        successMessage: "Foreign Key successfully added on products.category_id ✔",
        errorMessage: "Foreign Key syntax incorrect on products.category_id ✖"
      },
      {
        id: 10,
        title: "Add a FOREIGN KEY on employees.department_id referencing departments.department_id.",
        difficulty: "Medium",
        hint: "Reference departments(department_id).",
        tables: ['employees','departments'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE employees ADD FOREIGN KEY (department_id) REFERENCES departments(department_id);",
        successMessage: "Foreign Key successfully added on employees.department_id ✔",
        errorMessage: "Foreign Key syntax incorrect on employees.department_id ✖"
      },
      {
        id: 11,
        title: "Add a FOREIGN KEY on employees.manager_id referencing employees.employee_id.",
        difficulty: "Medium",
        hint: "Self referencing foreign key.",
        tables: ['employees'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE employees ADD FOREIGN KEY (manager_id) REFERENCES employees(employee_id);",
        successMessage: "Self-referencing Foreign Key added successfully ✔",
        errorMessage: "Foreign Key syntax incorrect for manager_id ✖"
      },
  
      // ================= UNIQUE =================
  
      {
        id: 12,
        title: "Add a UNIQUE constraint on customers.contact_name.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE customers ADD UNIQUE (contact_name);",
        tables: ['customers'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE customers ADD UNIQUE (contact_name);",
        successMessage: "Unique constraint successfully added on customers.contact_name ✔",
        errorMessage: "Unique constraint syntax incorrect on contact_name ✖"
      },
      {
        id: 13,
        title: "Add a UNIQUE constraint on products.product_name.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE products ADD UNIQUE (product_name);",
        tables: ['products'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE products ADD UNIQUE (product_name);",
        successMessage: "Unique constraint successfully added on products.product_name ✔",
        errorMessage: "Unique constraint syntax incorrect on product_name ✖"
      },
      {
        id: 14,
        title: "Add a UNIQUE constraint on categories.category_name.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE categories ADD UNIQUE (category_name);",
        tables: ['categories'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE categories ADD UNIQUE (category_name);",
        successMessage: "Unique constraint successfully added on categories.category_name ✔",
        errorMessage: "Unique constraint syntax incorrect on category_name ✖"
      },
  
      // ================= NOT NULL =================
  
      {
        id: 15,
        title: "Set NOT NULL constraint on customers.customer_name.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE customers ALTER COLUMN customer_name SET NOT NULL;",
        tables: ['customers'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE customers ALTER COLUMN customer_name SET NOT NULL;",
        successMessage: "NOT NULL constraint successfully applied on customers.customer_name ✔",
        errorMessage: "NOT NULL syntax incorrect on customer_name ✖"
      },
      {
        id: 16,
        title: "Set NOT NULL constraint on employees.salary.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE employees ALTER COLUMN salary SET NOT NULL;",
        tables: ['employees'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE employees ALTER COLUMN salary SET NOT NULL;",
        successMessage: "NOT NULL constraint successfully applied on employees.salary ✔",
        errorMessage: "NOT NULL syntax incorrect on salary ✖"
      },
  
      // ================= CHECK =================
  
      {
        id: 17,
        title: "Add a CHECK constraint to ensure employees.salary is greater than 0.",
        difficulty: "Medium",
        hint: "Use ALTER TABLE employees ADD CHECK (salary > 0);",
        tables: ['employees'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE employees ADD CHECK (salary > 0);",
        successMessage: "Check constraint successfully added to ensure salary > 0 ✔",
        errorMessage: "Check constraint syntax incorrect for salary condition ✖"
      },
      {
        id: 18,
        title: "Add a CHECK constraint to ensure products.price is greater than 0.",
        difficulty: "Medium",
        hint: "Use ALTER TABLE products ADD CHECK (price > 0);",
        tables: ['products'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE products ADD CHECK (price > 0);",
        successMessage: "Check constraint successfully added to ensure price > 0 ✔",
        errorMessage: "Check constraint syntax incorrect for price condition ✖"
      },
  
      // ================= DEFAULT =================
  
      {
        id: 19,
        title: "Set DEFAULT value of 1 for order_details.quantity.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE order_details ALTER COLUMN quantity SET DEFAULT 1;",
        tables: ['order_details'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE order_details ALTER COLUMN quantity SET DEFAULT 1;",
        successMessage: "Default value successfully set for order_details.quantity ✔",
        errorMessage: "Default value syntax incorrect for quantity ✖"
      },
      {
        id: 20,
        title: "Set DEFAULT value for orders.order_date to CURRENT_DATE.",
        difficulty: "Easy",
        hint: "Use ALTER TABLE orders ALTER COLUMN order_date SET DEFAULT CURRENT_DATE;",
        tables: ['orders'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE orders ALTER COLUMN order_date SET DEFAULT CURRENT_DATE;",
        successMessage: "Default value successfully set for orders.order_date ✔",
        errorMessage: "Default value syntax incorrect for order_date ✖"
      },
  
      // ================= ADVANCED =================
  
      {
        id: 21,
        title: "Add a composite PRIMARY KEY on order_details using order_id and product_id.",
        difficulty: "Medium",
        hint: "Use ALTER TABLE order_details ADD PRIMARY KEY (order_id, product_id);",
        tables: ['order_details'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE order_details ADD PRIMARY KEY (order_id, product_id);",
        successMessage: "Composite Primary Key successfully added on order_details ✔",
        errorMessage: "Composite Primary Key syntax incorrect ✖"
      },
      {
        id: 22,
        title: "Add ON DELETE CASCADE to orders.customer_id foreign key.",
        difficulty: "Medium",
        hint: "Use REFERENCES customers(customer_id) ON DELETE CASCADE;",
        tables: ['orders','customers'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE orders ADD FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE;",
        successMessage: "Foreign Key with ON DELETE CASCADE added successfully ✔",
        errorMessage: "ON DELETE CASCADE syntax incorrect ✖"
      },
      {
        id: 23,
        title: "Add ON UPDATE CASCADE to employees.department_id foreign key.",
        difficulty: "Medium",
        hint: "Use REFERENCES departments(department_id) ON UPDATE CASCADE;",
        tables: ['employees','departments'],
        dataset: 'table_constraints',
        expectedQuery: "ALTER TABLE employees ADD FOREIGN KEY (department_id) REFERENCES departments(department_id) ON UPDATE CASCADE;",
        successMessage: "Foreign Key with ON UPDATE CASCADE added successfully ✔",
        errorMessage: "ON UPDATE CASCADE syntax incorrect ✖"
      },
      {
        id: 24,
        title: "Create a table projects with project_id as PRIMARY KEY and project_name as UNIQUE.",
        difficulty: "Hard",
        hint: "Use CREATE TABLE projects (project_id INT PRIMARY KEY, project_name VARCHAR(255) UNIQUE);",
        tables: [],
        dataset: 'table_constraints',
        expectedQuery: "CREATE TABLE projects (project_id INT PRIMARY KEY, project_name VARCHAR(255) UNIQUE);",
        successMessage: "Projects table created successfully with required constraints ✔",
        errorMessage: "CREATE TABLE syntax incorrect for projects table ✖"
      }
  
    ]
  },
  {
    id: 'operators',
    title: 'Operators',
    description: 'Practice SQL comparison, logical, arithmetic and pattern operators.',
    totalQuestions: 34,
    problems: [
  
      // ================= 1 =================
{
  id: 1,
  title: "List all products with a price greater than 500.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['products'],
  hint: "Use WHERE price > 500.",
  expectedQuery: "SELECT product_name, price FROM products WHERE price > 500;",
  testCases: [
    {
      expectedResult: [
        ["Laptop Pro",1200],
        ["Smartphone",800]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 2 =================
{
  id: 2,
  title: "Find employees who earn more than 60000 and belong to department 2.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use salary > 60000 AND department_id = 2.",
  expectedQuery: "SELECT employee_name FROM employees WHERE salary > 60000 AND department_id = 2;",
  testCases: [
    {
      expectedResult: [
        ["Ananya Rao"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 3 =================
{
  id: 3,
  title: "Retrieve orders placed between '2024-01-01' and '2024-12-31'.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['orders'],
  hint: "Use BETWEEN with dates.",
  expectedQuery: "SELECT order_id FROM orders WHERE order_date BETWEEN '2024-01-01' AND '2024-12-31';",
  testCases: [
    {
      expectedResult: [
        [6],[7],[8],[9],[10]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 4 =================
{
  id: 4,
  title: "List customers who are from India or Germany.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['customers'],
  hint: "Use OR operator.",
  expectedQuery: "SELECT customer_name FROM customers WHERE country = 'India' OR country = 'Germany';",
  testCases: [
    {
      expectedResult: [
        ["Alice"],
        ["Arjun"],
        ["Karan"],
        ["Tanvi"],
        ["Bob"],
        ["Sophia"],
        ["Julian"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 5 =================
{
  id: 5,
  title: "Find customers whose name starts with 'A'.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['customers'],
  hint: "Use LIKE 'A%'.",
  expectedQuery: "SELECT customer_name FROM customers WHERE customer_name LIKE 'A%';",
  testCases: [
    {
      expectedResult: [
        ["Alice"],
        ["Anita"],
        ["Arjun"],
        ["Andrew"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 6 =================
{
  id: 6,
  title: "Display employees whose salary is less than or equal to 40000.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use salary <= 40000.",
  expectedQuery: "SELECT employee_name FROM employees WHERE salary <= 40000;",
  testCases: [
    {
      expectedResult: [
        ["Daniel Lee"],
        ["Tanvi Kapoor"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 7 =================
{
  id: 7,
  title: "Show orders handled by employee 3 or employee 5.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['orders'],
  hint: "Use employee_id = 3 OR employee_id = 5.",
  expectedQuery: "SELECT order_id FROM orders WHERE employee_id = 3 OR employee_id = 5;",
  testCases: [
    {
      expectedResult: [
        [3],
        [6],
        [10]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 8 =================
{
  id: 8,
  title: "Get products priced between 100 and 300.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['products'],
  hint: "Use BETWEEN 100 AND 300.",
  expectedQuery: "SELECT product_name FROM products WHERE price BETWEEN 100 AND 300;",
  testCases: [
    {
      expectedResult: [
        ["Gaming Monitor"],
        ["Office Chair"],
        ["Bluetooth Speaker"],
        ["Printer"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 9 =================
{
  id: 9,
  title: "Find employees working in departments 1, 2, or 3.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use IN (1,2,3).",
  expectedQuery: "SELECT employee_name FROM employees WHERE department_id IN (1,2,3);",
  testCases: [
    {
      expectedResult: [
        ["John Smith"],
        ["Jane Anderson"],
        ["Robert Brown"],
        ["Ananya Rao"],
        ["Daniel Lee"],
        ["Karan Verma"],
        ["Tanvi Kapoor"],
        ["Ryan Adams"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 10 =================
{
  id: 10,
  title: "List products whose name contains the word 'Pro'.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['products'],
  hint: "Use LIKE '%Pro%'.",
  expectedQuery: "SELECT product_name FROM products WHERE product_name LIKE '%Pro%';",
  testCases: [
    {
      expectedResult: [
        ["Laptop Pro"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 11 =================
{
  id: 11,
  title: "Show employee yearly salary assuming salary column is monthly.",
  difficulty: "Medium",
  dataset: "operators",
  tables: ['employees'],
  hint: "Multiply salary by 12.",
  expectedQuery: "SELECT employee_name, salary * 12 FROM employees;",
  testCases: [
    {
      expectedResult: [
        ["John Smith",600000],
        ["Jane Anderson",720000],
        ["Robert Brown",540000],
        ["Ananya Rao",840000],
        ["Daniel Lee",360000],
        ["Sandra Miller",960000],
        ["Karan Verma",624000],
        ["Tanvi Kapoor",480000],
        ["Ryan Adams",660000]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 12 =================
{
  id: 12,
  title: "Find orders where the customer_id is not equal to 10.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['orders'],
  hint: "Use != 10.",
  expectedQuery: "SELECT order_id FROM orders WHERE customer_id != 10;",
  testCases: [
    {
      expectedResult: [
        [1],[2],[3],[4],[5],[6],[7],[8],[9]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 13 =================
{
  id: 13,
  title: "List employees who earn more than 50000 and are managed by manager 1.",
  difficulty: "Medium",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use salary > 50000 AND manager_id = 1.",
  expectedQuery: "SELECT employee_name FROM employees WHERE salary > 50000 AND manager_id = 1;",
  testCases: [
    {
      expectedResult: [
        ["Jane Anderson"],
        ["Ryan Adams"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 14 =================
{
  id: 14,
  title: "Retrieve employees whose salary is between 30000 and 70000.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use BETWEEN.",
  expectedQuery: "SELECT employee_name FROM employees WHERE salary BETWEEN 30000 AND 70000;",
  testCases: [
    {
      expectedResult: [
        ["John Smith"],
        ["Jane Anderson"],
        ["Robert Brown"],
        ["Ananya Rao"],
        ["Daniel Lee"],
        ["Karan Verma"],
        ["Tanvi Kapoor"],
        ["Ryan Adams"]
      ]
    }
  ],
  ignoreOrder: true
},// ================= 15 =================
{
  id: 15,
  title: "Show orders placed by customers with IDs 1, 4, and 7.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['orders'],
  hint: "Use IN (1,4,7).",
  expectedQuery: "SELECT order_id FROM orders WHERE customer_id IN (1,4,7);",
  testCases: [
    {
      expectedResult: [
        [1],
        [4],
        [7]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 16 =================
{
  id: 16,
  title: "Find cities that end with the letter 'n' from customers.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['customers'],
  hint: "Use LIKE '%n'.",
  expectedQuery: "SELECT city FROM customers WHERE city LIKE '%n';",
  testCases: [
    {
      expectedResult: [
        ["Berlin"],
        ["London"],
        ["Berlin"],
        ["London"],
        ["Berlin"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 17 =================
{
  id: 17,
  title: "Calculate discounted price assuming a 10 percent discount on all products.",
  difficulty: "Medium",
  dataset: "operators",
  tables: ['products'],
  hint: "Use price * 0.9.",
  expectedQuery: "SELECT product_name, price * 0.9 FROM products;",
  testCases: [
    {
      expectedResult: [
        ["Laptop Pro",1080],
        ["Wireless Mouse",45],
        ["Gaming Monitor",270],
        ["Office Chair",135],
        ["Bluetooth Speaker",225],
        ["USB Cable",18],
        ["Winter Jacket",81],
        ["Smartphone",720],
        ["Table Lamp",63],
        ["Printer",180]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 18 =================
{
  id: 18,
  title: "List products priced above 200 and belonging to category 3.",
  difficulty: "Medium",
  dataset: "operators",
  tables: ['products'],
  hint: "Use price > 200 AND category_id = 3.",
  expectedQuery: "SELECT product_name FROM products WHERE price > 200 AND category_id = 3;",
  testCases: [
    {
      expectedResult: []
    }
  ],
  ignoreOrder: true
},

// ================= 19 =================
{
  id: 19,
  title: "Find customers who are not from the USA.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['customers'],
  hint: "Use country != 'USA'.",
  expectedQuery: "SELECT customer_name FROM customers WHERE country != 'USA';",
  testCases: [
    {
      expectedResult: [
        ["Alice"],["Bob"],["Anita"],["Arjun"],
        ["Sophia"],["Daniel"],["Sandra"],
        ["Andrew"],["Emma"],["Ryan"],
        ["Nina"],["Karan"],["Tanvi"],["Julian"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 20 =================
{
  id: 20,
  title: "Calculate total quantity ordered for each order detail multiplied by 2.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['order_details'],
  hint: "Use quantity * 2.",
  expectedQuery: "SELECT quantity * 2 FROM order_details;",
  testCases: [
    {
      expectedResult: [
        [4],[6],[2],[8],[4],[10],[6],[2],[4],[8],[2]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 21 =================
{
  id: 21,
  title: "List products with price less than 150.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['products'],
  hint: "Use price < 150.",
  expectedQuery: "SELECT product_name FROM products WHERE price < 150;",
  testCases: [
    {
      expectedResult: [
        ["Wireless Mouse"],
        ["USB Cable"],
        ["Winter Jacket"],
        ["Table Lamp"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 22 =================
{
  id: 22,
  title: "Find customers from India and city is Mumbai.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['customers'],
  hint: "Use country = 'India' AND city = 'Mumbai'.",
  expectedQuery: "SELECT customer_name FROM customers WHERE country = 'India' AND city = 'Mumbai';",
  testCases: [
    {
      expectedResult: [
        ["Alice"],
        ["Arjun"],
        ["Tanvi"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 23 =================
{
  id: 23,
  title: "Retrieve orders placed between '2023-01-01' and '2023-06-30'.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['orders'],
  hint: "Use BETWEEN.",
  expectedQuery: "SELECT order_id FROM orders WHERE order_date BETWEEN '2023-01-01' AND '2023-06-30';",
  testCases: [
    {
      expectedResult: [
        [1],[2],[3]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 24 =================
{
  id: 24,
  title: "List products belonging to category 1 or 2.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['products'],
  hint: "Use category_id = 1 OR category_id = 2.",
  expectedQuery: "SELECT product_name FROM products WHERE category_id = 1 OR category_id = 2;",
  testCases: [
    {
      expectedResult: [
        ["Laptop Pro"],
        ["Wireless Mouse"],
        ["Gaming Monitor"],
        ["Bluetooth Speaker"],
        ["USB Cable"],
        ["Smartphone"],
        ["Printer"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 25 =================
{
  id: 25,
  title: "Find employees whose name contains 'an'.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use LIKE '%an%'.",
  expectedQuery: "SELECT employee_name FROM employees WHERE employee_name LIKE '%an%';",
  testCases: [
    {
      expectedResult: [
        ["Jane Anderson"],
        ["Ananya Rao"],
        ["Sandra Miller"],
        ["Ryan Adams"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 26 =================
{
  id: 26,
  title: "Display employees earning exactly 50000.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use salary = 50000.",
  expectedQuery: "SELECT employee_name FROM employees WHERE salary = 50000;",
  testCases: [
    {
      expectedResult: [
        ["John Smith"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 27 =================
{
  id: 27,
  title: "Show orders handled by employee 2 and customer 5.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['orders'],
  hint: "Use employee_id = 2 AND customer_id = 5.",
  expectedQuery: "SELECT order_id FROM orders WHERE employee_id = 2 AND customer_id = 5;",
  testCases: [
    {
      expectedResult: []
    }
  ],
  ignoreOrder: true
},

// ================= 28 =================
{
  id: 28,
  title: "Get customers with IDs between 5 and 15.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['customers'],
  hint: "Use BETWEEN 5 AND 15.",
  expectedQuery: "SELECT customer_name FROM customers WHERE customer_id BETWEEN 5 AND 15;",
  testCases: [
    {
      expectedResult: [
        ["Michael"],["Sophia"],["Daniel"],["Sandra"],
        ["Andrew"],["Emma"],["Ryan"],["Nina"],
        ["Karan"],["Tanvi"],["Julian"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 29 =================
{
  id: 29,
  title: "Find employees managed by manager 1 or 3.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use manager_id = 1 OR manager_id = 3.",
  expectedQuery: "SELECT employee_name FROM employees WHERE manager_id = 1 OR manager_id = 3;",
  testCases: [
    {
      expectedResult: [
        ["Jane Anderson"],
        ["Robert Brown"],
        ["Daniel Lee"],
        ["Ryan Adams"],
        ["Karan Verma"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 30 =================
{
  id: 30,
  title: "List products whose name ends with 'er'.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['products'],
  hint: "Use LIKE '%er'.",
  expectedQuery: "SELECT product_name FROM products WHERE product_name LIKE '%er';",
  testCases: [
    {
      expectedResult: [
        ["Bluetooth Speaker"],
        ["Printer"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 31 =================
{
  id: 31,
  title: "Calculate increased salary by adding 5000 to each employee salary.",
  difficulty: "Medium",
  dataset: "operators",
  tables: ['employees'],
  hint: "Use salary + 5000.",
  expectedQuery: "SELECT employee_name, salary + 5000 FROM employees;",
  testCases: [
    {
      expectedResult: [
        ["John Smith",55000],
        ["Jane Anderson",65000],
        ["Robert Brown",50000],
        ["Ananya Rao",75000],
        ["Daniel Lee",35000],
        ["Sandra Miller",85000],
        ["Karan Verma",57000],
        ["Tanvi Kapoor",45000],
        ["Ryan Adams",60000]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 32 =================
{
  id: 32,
  title: "Find orders where employee_id is greater than 5.",
  difficulty: "Easy",
  dataset: "operators",
  tables: ['orders'],
  hint: "Use employee_id > 5.",
  expectedQuery: "SELECT order_id FROM orders WHERE employee_id > 5;",
  testCases: [
    {
      expectedResult: [
        [7]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 33 =================
{
  id: 33,
  title: "List products priced below 100 or belonging to category 4.",
  difficulty: "Medium",
  dataset: "operators",
  tables: ['products'],
  hint: "Use price < 100 OR category_id = 4.",
  expectedQuery: "SELECT product_name FROM products WHERE price < 100 OR category_id = 4;",
  testCases: [
    {
      expectedResult: [
        ["Wireless Mouse"],
        ["USB Cable"],
        ["Winter Jacket"],
        ["Table Lamp"]
      ]
    }
  ],
  ignoreOrder: true
},

// ================= 34 =================
{
  id: 34,
  title: "Calculate the total value (quantity * price) for each order detail.",
  difficulty: "Medium",
  dataset: "operators",
  tables: ['order_details','products'],
  hint: "Join order_details and products and multiply quantity * price.",
  expectedQuery: "SELECT od.order_id, od.quantity * p.price FROM order_details od JOIN products p ON od.product_id = p.product_id;",
  testCases: [
    {
      expectedResult: [
        [1,2400],
        [1,150],
        [2,300],
        [3,600],
        [4,500],
        [5,100],
        [6,270],
        [7,800],
        [8,140],
        [9,800],
        [10,1200]
      ]
    }
  ],
  ignoreOrder: true
},
    ]
  },
  {
    id: 'command-categories',
    title: 'SQL Command Categories',
    description: 'DDL, DML, DCL, TCL commands.',
    totalQuestions: 30,
    problems: [
  // ================= 1 =================
{
  id: 1,
  title: "Select all customers from customers table.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['customers'],
  hint: "Use SELECT * FROM customers;",
  testCases: [
    {
      expectedResult: [
        [1, 'Alice', 'Mumbai', 'India'],
        [2, 'Bob', 'Berlin', 'Germany'],
        [3, 'John', 'New York', 'USA']
      ]
    }
  ]
},

// ================= 2 =================
{
  id: 2,
  title: "Insert a new customer (4,'Emma','London','UK') into customers table and then display all customers.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['customers'],
  hint: "Use INSERT then SELECT * FROM customers;",
  testCases: [
    {
      expectedResult: [
        [1, 'Alice', 'Mumbai', 'India'],
        [2, 'Bob', 'Berlin', 'Germany'],
        [3, 'John', 'New York', 'USA'],
        [4, 'Emma', 'London', 'UK']
      ]
    }
  ]
},

// ================= 3 =================
{
  id: 3,
  title: "Update salary of employee with employee_id = 5 to 45000 and display that employee.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['employees'],
  hint: "Use UPDATE then SELECT * FROM employees WHERE employee_id = 5;",
  testCases: [
    {
      expectedResult: [
        [5, 'Daniel Lee', 45000]
      ]
    }
  ]
},

// ================= 4 =================
{
  id: 4,
  title: "Delete product with product_id = 10 and display remaining products.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['products'],
  hint: "Use DELETE then SELECT * FROM products;",
  testCases: [
    {
      expectedResult: [
        [1, 'Laptop', 1200],
        [2, 'Mouse', 50]
      ]
    }
  ]
},

// ================= 5 =================
{
  id: 5,
  title: "Create a new table named projects with project_id and project_name, then display all records from projects.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: [],
  hint: "Use CREATE TABLE IF NOT EXISTS projects (...); then SELECT * FROM projects;",
  testCases: [
    {
      expectedResult: []
    }
  ]
},

// ================= 6 =================
{
  id: 6,
  title: "Alter employees table to add column age INTEGER, then display all employees.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['employees'],
  hint: "Use ALTER TABLE employees ADD COLUMN age INTEGER; then SELECT * FROM employees;",
  testCases: [
    {
      expectedResult: [
        [1, 'John Smith', 50000, null],
        [2, 'Jane Doe', 60000, null],
        [3, 'Robert Brown', 45000, null],
        [5, 'Daniel Lee', 40000, null]
      ]
    }
  ]
},

// ================= 7 =================
{
  id: 7,
  title: "Drop table temporary_data and then select name from sqlite_master to confirm it is removed.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: [],
  hint: "Use DROP TABLE temporary_data; then check sqlite_master.",
  testCases: [
    {
      expectedResult: []
    }
  ]
},
// ================= 8 =================
{
  id: 8,
  title: "Delete all records from logs table and display logs.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['logs'],
  hint: "Use DELETE FROM logs; then SELECT * FROM logs;",
  testCases: [
    {
      expectedResult: []
    }
  ]
},
// ================= 9 =================
{
  id: 9,
  title: "Create an index idx_product_name on products(product_name) and then select name from sqlite_master.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: ['products'],
  hint: "Use CREATE INDEX idx_product_name ON products(product_name);",
  testCases: [
    {
      expectedResult: [
        ['idx_product_name']
      ]
    }
  ]
},

// ================= 10 =================
{
  id: 10,
  title: "Display all records from the logs table.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['logs'],
  hint: "Use SELECT * FROM logs;",
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1,'Log A'],
        [2,'Log B']
      ]
    }
  ]
},

// ================= 11 =================
{
  id: 11,
  title: "Begin a transaction, insert (5,'Chris','Paris','France') into customers, then select that customer.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: ['customers'],
  hint: "Use BEGIN TRANSACTION; INSERT ...; SELECT ...;",
  testCases: [
    {
      expectedResult: [
        [5, 'Chris', 'Paris', 'France']
      ]
    }
  ]
},

// ================= 12 =================
{
  id: 12,
  title: "Begin transaction, insert (6,'Leo','Rome','Italy') into customers, rollback and display customers.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: ['customers'],
  hint: "Use BEGIN; INSERT; ROLLBACK; SELECT * FROM customers;",
  testCases: [
    {
      expectedResult: [
        [1, 'Alice', 'Mumbai', 'India'],
        [2, 'Bob', 'Berlin', 'Germany'],
        [3, 'John', 'New York', 'USA']
      ]
    }
  ]
},

// ================= 13 =================
{
  id: 13,
  title: "Create table departments with department_id as PRIMARY KEY and display sqlite_master.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: [],
  hint: "Use CREATE TABLE departments (department_id INTEGER PRIMARY KEY);",
  testCases: [
    {
      expectedResult: [
        ['departments']
      ]
    }
  ]
},

// ================= 14 =================
{
  id: 14,
  title: "Rename table old_orders to archived_orders.",
  difficulty: "Medium",
  dataset: "command_categories",
  hint: "Use ALTER TABLE ... RENAME TO ...;",
  expectedQuery: "alter table old_orders rename to archived_orders",
  successMessage: "ALTER TABLE syntax is correct ✔"
},

// ================= 15 =================
{
  id: 15,
  title: "Create a new table employees_new with salary as DECIMAL(10,2) and select all from employees_new.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: ['employees'],
  hint: "Use CREATE TABLE employees_new (...);",
  testCases: [
    {
      expectedResult: []
    }
  ]
},
// ================= 16 =================
{
  id: 16,
  title: "Insert (1,'AI System') into projects table and display all projects.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['projects'],
  hint: "Use INSERT INTO projects VALUES (1,'AI System'); then SELECT * FROM projects;",
  testCases: [
    {
      expectedResult: [
        [1, 'AI System']
      ]
    }
  ]
},

// ================= 17 =================
{
  id: 17,
  title: "Update project_name to 'ML System' where project_id = 1.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['projects'],
  hint: "Use UPDATE projects SET project_name='ML System' WHERE project_id=1;",
  expectedQuery: "update projects set project_name='ml system' where project_id=1"
},

// ================= 18 =================
{
  id: 18,
  title: "Delete project with project_id = 1.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['projects'],
  hint: "Use DELETE FROM projects WHERE project_id=1;",
  expectedQuery: "delete from projects where project_id=1"
},

// ================= 19 =================
{
  id: 19,
  title: "Create a view named customer_view selecting customer_name from customers.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: ['customers'],
  hint: "Use CREATE VIEW customer_view AS SELECT customer_name FROM customers;",
  expectedQuery: "create view customer_view as select customer_name from customers"
},
// ================= 20 =================
{
  id: 20,
  title: "Drop view customer_view.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: [],
  hint: "Use DROP VIEW customer_view;",
  expectedQuery: "drop view customer_view"
},

// ================= 21 =================
{
  id: 21,
  title: "Count total number of customers.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['customers'],
  hint: "Use SELECT COUNT(*) FROM customers;",
  testCases: [
    {
      expectedResult: [
        [3]
      ]
    }
  ]
},

// ================= 22 =================
{
  id: 22,
  title: "Find average salary of employees.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['employees'],
  hint: "Use SELECT AVG(salary) FROM employees;",
  testCases: [
    {
      expectedResult: [
        [48750]
      ]
    }
  ]
},

// ================= 23 =================
{
  id: 23,
  title: "Find maximum price of products.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['products'],
  hint: "Use SELECT MAX(price) FROM products;",
  testCases: [
    {
      expectedResult: [
        [1200]
      ]
    }
  ]
},

// ================= 24 =================
{
  id: 24,
  title: "Find minimum salary from employees.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['employees'],
  hint: "Use SELECT MIN(salary) FROM employees;",
  testCases: [
    {
      expectedResult: [
        [40000]
      ]
    }
  ]
},

// ================= 25 =================
{
  id: 25,
  title: "Display products ordered by price descending.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['products'],
  hint: "Use SELECT * FROM products ORDER BY price DESC;",
  ignoreOrder: false,
  testCases: [
    {
      expectedResult: [
        [1, 'Laptop', 1200],
        [10, 'Keyboard', 100],
        [2, 'Mouse', 50]
      ]
    }
  ]
},

// ================= 26 =================
{
  id: 26,
  title: "Display employees with salary greater than 45000.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['employees'],
  hint: "Use SELECT * FROM employees WHERE salary > 45000;",
  testCases: [
    {
      expectedResult: [
        [1, 'John Smith', 50000],
        [2, 'Jane Doe', 60000]
      ]
    }
  ]
},

// ================= 27 =================
{
  id: 27,
  title: "Display customers from India.",
  difficulty: "Easy",
  dataset: "command_categories",
  tables: ['customers'],
  hint: "Use SELECT * FROM customers WHERE country='India';",
  testCases: [
    {
      expectedResult: [
        [1, 'Alice', 'Mumbai', 'India']
      ]
    }
  ]
},

// ================= 28 =================
{
  id: 28,
  title: "Display product_name and price increased by 10%.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: ['products'],
  hint: "Use SELECT product_name, price * 1.1 FROM products;",
  testCases: [
    {
      expectedResult: [
        ['Laptop', 1320],
        ['Mouse', 55],
        ['Keyboard', 110]
      ]
    }
  ]
},
// ================= 29 =================
{
  id: 29,
  title: "Display order_id and customer_name by joining orders and customers.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: ['orders','customers'],
  hint: "Join orders.customer_id = customers.customer_id;",
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1, 'Alice'],
        [2, 'Bob'],
        [3, 'John']
      ]
    }
  ]
},

// ================= 30 =================
{
  id: 30,
  title: "Explain query plan for selecting all employees.",
  difficulty: "Medium",
  dataset: "command_categories",
  tables: ['employees'],
  hint: "Use EXPLAIN QUERY PLAN SELECT * FROM employees;",
  testCases: [
    {
      expectedResult: [
        [2,0,216,'SCAN employees']
      ]
    }
  ]
}
]
  },
  {
    id: 'subqueries',
    title: 'Subqueries',
    description: 'Nested queries in SELECT, WHERE and FROM.',
    totalQuestions: 27,
    problems: [
  {
  id: 1,
  title: "Find customers who have placed more orders than the average number of orders per customer.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['customers','orders'],
  hint: "Count orders per customer and compare with AVG of order counts.",
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1, 'Alice', 'Mumbai', 'India'],
        [2, 'Bob', 'Berlin', 'Germany']
      ]
    }
  ]
},

{
  id: 2,
  title: "List employees whose salary is greater than the average salary of their department.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['employees'],
  hint: "Use correlated subquery comparing salary with department average.",
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1, 'John', 80000, 1, null, 'India'],
        [2, 'Anna', 90000, 2, null, 'Germany'],
        [3, 'Mark', 70000, 3, null, 'France']
      ]
    }
  ]
},

{
  id: 3,
  title: "Find products that have never been ordered.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['products','order_details'],
  hint: "Use NOT IN or NOT EXISTS with order_details.",
  testCases: [
    {
      expectedResult: []
    }
  ]
},

{
  id: 4,
  title: "Get customers who placed at least one order handled by an employee from the same country.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['customers','orders','employees'],
  hint: "Compare customer country with employee country in subquery.",
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1, 'Alice', 'Mumbai', 'India'],
        [2, 'Bob', 'Berlin', 'Germany'],
        [3, 'Charlie', 'Delhi', 'India'],
        [4, 'David', 'Munich', 'Germany']
      ]
    }
  ]
},

{
  id: 5,
  title: "Find employees who manage at least one other employee.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['employees'],
  hint: "Check if employee_id appears as manager_id.",
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1, 'John', 80000, 1, null, 'India'],
        [2, 'Anna', 90000, 2, null, 'Germany'],
        [3, 'Mark', 70000, 3, null, 'France']
      ]
    }
  ]
},

{
  id: 6,
  title: "List categories that have products priced above the average product price.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['categories','products'],
  ignoreOrder: true,
  hint: "Compare product price with AVG(price).",
  testCases: [
    {
      expectedResult: [
        [1, 'Electronics']
      ]
    }
  ]
},

{
  id: 7,
  title: "Find customers who have never placed an order.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['customers','orders'],
  testCases: [
    {
      expectedResult: [
        [5, 'Eva', 'Paris', 'France']
      ]
    }
  ]
},

{
  id: 8,
  title: "Get employees whose salary is the maximum in their department.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1, 'John', 80000, 1, null, 'India'],
        [2, 'Anna', 90000, 2, null, 'Germany'],
        [3, 'Mark', 70000, 3, null, 'France']
      ]
    }
  ]
},

{
  id: 9,
  title: "Find orders that include products from more than one category.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['orders','order_details','products'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1, 1, 4, '2024-01-01'],
        [2, 2, 5, '2024-01-02'],
        [4, 1, 4, '2024-01-04'],
        [6, 2, 5, '2024-01-06']
      ]
    }
  ]
},

{
  id: 10,
  title: "List customers who ordered products only from a single category.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['customers','orders','order_details','products'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [3, 'Charlie', 'Delhi', 'India'],
        [4, 'David', 'Munich', 'Germany']
      ]
    }
  ]
},
{
  id: 11,
  title: "Find employees who have not handled any orders.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['employees','orders'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1,'John',80000,1,null,'India'],
        [2,'Anna',90000,2,null,'Germany'],
        [3,'Mark',70000,3,null,'France'],
        [6,'Paul',50000,3,3,'France']
      ]
    }
  ]
},

{
  id: 12,
  title: "Get products priced higher than all products in category 1.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['products'],
  testCases: [
    {
      expectedResult: []
    }
  ]
},

{
  id: 13,
  title: "List departments where the average salary is greater than the overall average salary.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['departments','employees'],
  testCases: [
    {
      expectedResult: [ [1, 'Sales'],[2,'IT']]
    }
  ]
},

{
  id: 14,
  title: "Find customers who placed orders on the latest order date.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['customers','orders'],
  testCases: [
    {
      expectedResult: [
        [2,'Bob','Berlin','Germany']
      ]
    }
  ]
},

{
  id: 15,
  title: "Get employees who earn more than their manager.",
  difficulty: "Medium",
  dataset: "subqueries",
  tables: ['employees'],
  testCases: [
    {
      expectedResult: []
    }
  ]
},

{
  id: 16,
  title: "Find products that have been ordered in every order.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['products','order_details','orders'],
  testCases: [
    {
      expectedResult: []
    }
  ]
},

{
  id: 17,
  title: "List customers whose total ordered quantity is above the average total quantity per customer.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['customers','orders','order_details'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1,'Alice','Mumbai','India'],
        [4,'David','Munich','Germany'],
      ]
    }
  ]
},

{
  id: 18,
  title: "Find employees whose salary is higher than the average salary of employees reporting to the same manager.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        
      ]
    }
  ]
},

{
  id: 19,
  title: "List customers who placed orders for products belonging to every category.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['customers','orders','order_details','products','categories'],
  testCases: [
    {
      expectedResult: [[1,'Alice','Mumbai','India']
]
    }
  ]
},

{
  id: 20,
  title: "Find departments where all employees earn more than the company average salary.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['departments','employees'],
  testCases: [
    {
      expectedResult: []
    }
  ]
},

{
  id: 21,
  title: "Get products whose total ordered quantity is greater than the average quantity ordered per product.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['products','order_details'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [3,'Pen',20,2]
      ]
    }
  ]
},

{
  id: 22,
  title: "Find employees who handled orders for all customers from the same country as their department manager.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['employees','orders','customers','departments'],
  testCases: [
    {
      expectedResult: [[4,'Ravi',	60000,1,1,'India'],
[5,'Sven',	65000,	2,	2,'Germany']]
    }
  ]
},

{
  id: 23,
  title: "List customers whose total order count is greater than every other customer from the same city.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['customers','orders'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1,'Alice','Mumbai','India'],
  [2,'Bob','Berlin','Germany'],
  [3,'Charlie','Delhi','India'],
  [4,'David','Munich','Germany'],
  [5,'Eva','Paris','France']
      ]
    }
  ]
},

{
  id: 24,
  title: "Find categories where the most expensive product is cheaper than the cheapest product in category 1.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['categories','products'],
  testCases: [
    {
      expectedResult: [
        [2,'Stationery'],
        [3,'Furniture']
      ]
    }
  ]
},

{
  id: 25,
  title: "Get employees who processed orders on every date that any order was placed.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['employees','orders'],
  testCases: [
    {
      expectedResult: []
    }
  ]
},

{
  id: 26,
  title: "Find customers whose average ordered quantity per order is higher than the overall average quantity per order.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['customers','orders','order_details'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
         [3,'Charlie','Delhi','India'],
  [4,'David','Munich','Germany']
]
    }
  ]
},

{
  id: 27,
  title: "List employees who handle more orders than the average number of orders handled by employees in other departments.",
  difficulty: "Hard",
  dataset: "subqueries",
  tables: ['employees','orders'],
  expectedQuery: "SELECT e.employee_id, e.employee_name FROM employees e LEFT JOIN orders o ON e.employee_id = o.employee_id GROUP BY e.employee_id, e.employee_name, e.department_id HAVING COUNT(o.order_id) > (SELECT AVG(order_count) FROM (SELECT e2.employee_id, COUNT(o2.order_id) AS order_count FROM employees e2 LEFT JOIN orders o2 ON e2.employee_id = o2.employee_id WHERE e2.department_id != e.department_id GROUP BY e2.employee_id));",
  testCases: [
    {
      expectedResult: [
        [4, 'Ravi'],
        [5, 'Sven']
      ]
    }
  ]
}
]
  },
  {
    id: 'joins',
    title: 'Joins',
    description: 'INNER, LEFT, RIGHT, CROSS and SELF joins.',
    totalQuestions: 19,
   problems: [
  {
  id: 1,
  title: "Retrieve order_id, customer_name, and order_date for all orders with their customers.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['orders','customers'],
  ignoreOrder: true,
  hint: "Use INNER JOIN between orders and customers.",
  testCases: [
    {
      expectedResult: [
        [1,'Alice','2024-01-01'],
        [2,'Bob','2024-01-02'],
        [3,'Alice','2024-01-03']
      ]
    }
  ]
},{
  id: 2,
  title: "List employee_name and department_name for each employee.",
  difficulty: "Easy",
  dataset: "joins",
  tables: ['employees','departments'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['John','Sales'],
        ['Anna','IT'],
        ['Mark','HR'],
        ['Ravi','Sales'],
        ['Sven','IT'],
        ['Paul','HR']
      ]
    }
  ]
},

{
  id: 3,
  title: "Show product_name, price, and category_name for all products.",
  difficulty: "Easy",
  dataset: "joins",
  tables: ['products','categories'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Laptop',1200,'Electronics'],
        ['Tablet',800,'Electronics'],
        ['Pen',20,'Stationery'],
        ['Desk',300,'Furniture']
      ]
    }
  ]
},

{
  id: 4,
  title: "Display order_id and employee_name for orders handled by employees.",
  difficulty: "Easy",
  dataset: "joins",
  tables: ['orders','employees'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1,'Ravi'],
        [2,'Sven'],
        [3,'Ravi']
      ]
    }
  ]
},

{
  id: 5,
  title: "Find customer_name and order_id for all customers including those without orders.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['customers','orders'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Alice',1],
        ['Alice',3],
        ['Bob',2],
        ['Charlie',null],
        ['David',null]
      ]
    }
  ]
},

{
  id: 6,
  title: "List department_name and employee_name, including departments without employees.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['departments','employees'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Sales','John'],
        ['Sales','Ravi'],
        ['IT','Anna'],
        ['IT','Sven'],
        ['HR','Mark'],
        ['HR','Paul'],
        ['Finance',null]
      ]
    }
  ]
},

{
  id: 7,
  title: "Retrieve employee_name and their manager_name.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Ravi','John'],
        ['Sven','Anna'],
        ['Paul','Mark']
      ]
    }
  ]
},

{
  id: 8,
  title: "Show order_id, product_name, and quantity for each order.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['orders','order_details','products'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1,'Laptop',2],
        [1,'Pen',5],
        [2,'Tablet',1],
        [3,'Desk',1]
      ]
    }
  ]
},

{
  id: 9,
  title: "Get customer_name, order_id, and employee_name for each order.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['orders','customers','employees'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Alice',1,'Ravi'],
        ['Bob',2,'Sven'],
        ['Alice',3,'Ravi']
      ]
    }
  ]
},

{
  id: 10,
  title: "List all products and their order_id if they have been ordered.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['products','order_details'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Laptop',1],
        ['Pen',1],
        ['Tablet',2],
        ['Desk',3]
      ]
    }
  ]
},

{
  id: 11,
  title: "Show category_name and product_name, including categories without products.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['categories','products'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Electronics','Laptop'],
        ['Electronics','Tablet'],
        ['Stationery','Pen'],
        ['Furniture','Desk'],
        ['Clothing',null]
      ]
    }
  ]
},

{
  id: 12,
  title: "Find employee_name and department_name where department exists.",
  difficulty: "Easy",
  dataset: "joins",
  tables: ['employees','departments'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['John','Sales'],
        ['Anna','IT'],
        ['Mark','HR'],
        ['Ravi','Sales'],
        ['Sven','IT'],
        ['Paul','HR']
      ]
    }
  ]
},

{
  id: 13,
  title: "Retrieve order_id and product_name using CROSS JOIN.",
  difficulty: "Hard",
  dataset: "joins",
  tables: ['orders','products'],
  ignoreOrder: false,
  testCases: [
    {
      expectedResult: [
        [1,'Laptop'],[1,'Tablet'],[1,'Pen'],[1,'Desk'],
        [2,'Laptop'],[2,'Tablet'],[2,'Pen'],[2,'Desk'],
        [3,'Laptop'],[3,'Tablet'],[3,'Pen'],[3,'Desk']
      ]
    }
  ]
},

{
  id: 14,
  title: "List customer_name and order_id using RIGHT JOIN.",
  difficulty: "Hard",
  dataset: "joins",
  tables: ['customers','orders'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Alice',1],
        ['Alice',3],
        ['Bob',2]
      ]
    }
  ]
},

{
  id: 15,
  title: "Display employee_name and order_date for all employees including those without orders.",
  difficulty: "Hard",
  dataset: "joins",
  tables: ['employees','orders'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['John',null],
        ['Anna',null],
        ['Mark',null],
        ['Ravi','2024-01-01'],
        ['Ravi','2024-01-03'],
        ['Sven','2024-01-02'],
        ['Paul',null]
      ]
    }
  ]
},

{
  id: 16,
  title: "Show product_name, category_name, and price for products priced above 0.",
  difficulty: "Easy",
  dataset: "joins",
  tables: ['products','categories'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Laptop','Electronics',1200],
        ['Tablet','Electronics',800],
        ['Pen','Stationery',20],
        ['Desk','Furniture',300]
      ]
    }
  ]
},

{
  id: 17,
  title: "Get employee_name, manager_name, and department_id.",
  difficulty: "Hard",
  dataset: "joins",
  tables: ['employees'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Ravi','John',1],
        ['Sven','Anna',2],
        ['Paul','Mark',3]
      ]
    }
  ]
},

{
  id: 18,
  title: "List order_id, customer_name, and city for all orders.",
  difficulty: "Medium",
  dataset: "joins",
  tables: ['orders','customers'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        [1,'Alice','Mumbai'],
        [2,'Bob','Berlin'],
        [3,'Alice','Mumbai']
      ]
    }
  ]
},

{
  id: 19,
  title: "Retrieve product_name, quantity, and order_date.",
  difficulty: "Hard",
  dataset: "joins",
  tables: ['products','order_details','orders'],
  ignoreOrder: true,
  testCases: [
    {
      expectedResult: [
        ['Laptop',2,'2024-01-01'],
        ['Pen',5,'2024-01-01'],
        ['Tablet',1,'2024-01-02'],
        ['Desk',1,'2024-01-03']
      ]
    }
  ]
}
]
  },
  {
    id: 'indexes',
    title: 'Indexes',
    description: 'Index creation and query analysis.',
    totalQuestions: 30,
    problems: [
  {
  id: 1,
  title: "Create an index on employee_name to speed up employee name searches.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['employees'],
  expectedQuery: "CREATE INDEX idx_employee_name ON employees(employee_name);"
},

{
  id: 2,
  title: "Create an index on order_date to optimize date-based order filtering.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['orders'],
  expectedQuery: "CREATE INDEX idx_order_date ON orders(order_date);"
},

{
  id: 3,
  title: "Create an index on city in the customers table to speed up city-based searches.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['customers'],
  expectedQuery: "CREATE INDEX idx_city ON customers(city);"
},

{
  id: 4,
  title: "Create a unique index on category_name to ensure no duplicate category names.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['categories'],
  expectedQuery: "CREATE UNIQUE INDEX idx_category_name ON categories(category_name);"
},

{
  id: 5,
  title: "Create a unique index on product_name to prevent duplicate product names.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['products'],
  expectedQuery: "CREATE UNIQUE INDEX idx_product_name ON products(product_name);"
},

{
  id: 6,
  title: "Create an index on price to improve product price range queries.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['products'],
  expectedQuery: "CREATE INDEX idx_price ON products(price);"
},

{
  id: 7,
  title: "Create a composite index on customer_id and order_date for frequent customer order searches.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['orders'],
  expectedQuery: "CREATE INDEX idx_customer_date ON orders(customer_id, order_date);"
},

{
  id: 8,
  title: "Create a composite index on department_id and salary to speed up department salary reports.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['employees'],
  expectedQuery: "CREATE INDEX idx_department_salary ON employees(department_id, salary);"
},

{
  id: 9,
  title: "Create a composite index on order_id and product_id to optimize order detail joins.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['order_details'],
  expectedQuery: "CREATE INDEX idx_order_product ON order_details(order_id, product_id);"
},

{
  id: 10,
  title: "Create an index on employee_id in orders to speed up employee order lookups.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['orders'],
  expectedQuery: "CREATE INDEX idx_employee_id ON orders(employee_id);"
},

{
  id: 11,
  title: "Use EXPLAIN QUERY PLAN to analyze a query that selects orders by order_date.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['orders'],
  expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM orders WHERE order_date = '2024-01-01';"
},

{
  id: 12,
  title: "Use EXPLAIN QUERY PLAN to analyze a join between customers and orders by customer_id.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['customers','orders'],
  expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM customers JOIN orders ON customers.customer_id = orders.customer_id;"
},

{
  id: 13,
  title: "Use EXPLAIN QUERY PLAN to analyze a product search filtered by category_id.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['products'],
  expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM products WHERE category_id = 1;"
},

{
  id: 14,
  title: "Create an index on country in customers to improve country-based reports.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['customers'],
  expectedQuery: "CREATE INDEX idx_country ON customers(country);"
},

{
  id: 15,
  title: "Create a unique index on department_name to ensure department names are unique.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['departments'],
  expectedQuery: "CREATE UNIQUE INDEX idx_department_name ON departments(department_name);"
},
{
  id: 16,
  title: "Create a composite index on category_id and price to optimize category price listings.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['products'],
  expectedQuery: "CREATE INDEX idx_category_price ON products(category_id, price);"
},

{
  id: 17,
  title: "Create an index on manager_id in employees to speed up manager-based lookups.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['employees'],
  expectedQuery: "CREATE INDEX idx_manager_id ON employees(manager_id);"
},

{
  id: 18,
  title: "Use EXPLAIN QUERY PLAN to analyze employee queries filtered by department_id.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['employees'],
  expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM employees WHERE department_id = 1;"
},

{
  id: 19,
  title: "Create a composite index on employee_id and order_date to speed up employee order history queries.",
  difficulty: "Hard",
  dataset: "indexes",
  tables: ['orders'],
  expectedQuery: "CREATE INDEX idx_employee_date ON orders(employee_id, order_date);"
},

{
  id: 20,
  title: "Use EXPLAIN QUERY PLAN to analyze a multi-table join between orders, order_details, and products.",
  difficulty: "Hard",
  dataset: "indexes",
  tables: ['orders','order_details','products'],
  expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM orders JOIN order_details ON orders.order_id = order_details.order_id JOIN products ON products.product_id = order_details.product_id;"
},

{
  id: 21,
  title: "Create an index on product_id in order_details to speed up lookups of products in orders.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['order_details'],
  expectedQuery: "CREATE INDEX idx_product_id ON order_details(product_id);"
},

{
  id: 22,
  title: "Create a composite index on customer_id and order_id in orders to speed up specific customer order retrievals.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['orders'],
  expectedQuery: "CREATE INDEX idx_customer_order ON orders(customer_id, order_id);"
},

{
  id: 23,
  title: "Create a unique index on contact_name in customers to ensure no duplicate contacts exist.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['customers'],
  expectedQuery: "CREATE UNIQUE INDEX idx_contact_name ON customers(contact_name);"
},

{
  id: 24,
  title: "Create an index on department_id in employees to speed up department-wise employee queries.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['employees'],
  expectedQuery: "CREATE INDEX idx_department_id ON employees(department_id);"
},

{
  id: 25,
  title: "Create a composite index on category_id and product_name to optimize product searches within categories.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['products'],
  expectedQuery: "CREATE INDEX idx_category_product ON products(category_id, product_name);"
},

{
  id: 26,
  title: "Use EXPLAIN QUERY PLAN to analyze a query selecting orders for a specific employee within a date range.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['orders'],
  expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM orders WHERE employee_id = 4 AND order_date BETWEEN '2024-01-01' AND '2024-12-31';"
},

{
  id: 27,
  title: "Create an index on order_id in order_details to optimize order detail retrieval.",
  difficulty: "Easy",
  dataset: "indexes",
  tables: ['order_details'],
  expectedQuery: "CREATE INDEX idx_order_id ON order_details(order_id);"
},

{
  id: 28,
  title: "Create a unique index on product_id in products to ensure no duplicate product entries.",
  difficulty: "Medium",
  dataset: "indexes",
  tables: ['products'],
  expectedQuery: "CREATE UNIQUE INDEX idx_product_id_unique ON products(product_id);"
},

{
  id: 29,
  title: "Create a composite index on manager_id and salary in employees to optimize queries for manager-based salary reports.",
  difficulty: "Hard",
  dataset: "indexes",
  tables: ['employees'],
  expectedQuery: "CREATE INDEX idx_manager_salary ON employees(manager_id, salary);"
},

{
  id: 30,
  title: "Use EXPLAIN QUERY PLAN to analyze a join query between departments and employees filtered by manager_id.",
  difficulty: "Hard",
  dataset: "indexes",
  tables: ['departments','employees'],
  expectedQuery: "EXPLAIN QUERY PLAN SELECT * FROM departments JOIN employees ON departments.department_id = employees.department_id WHERE employees.manager_id = 1;"
}
]
  },
  {
  id: 'views',
  title: 'Views',
  description: 'Create, update and drop SQL views.',
  totalQuestions: 30,
  problems: [

{
id: 1,
title: "Create a stored procedure that returns all products for a given category_id.",
difficulty: "Easy",
dataset: "stored_procedures",
tables: ['products'],
hint: "Create a procedure with an input parameter for category_id and select all rows from products where category_id matches the input.",
expectedQuery:
`CREATE PROCEDURE get_products_by_category(IN cat_id INT)
BEGIN
  SELECT * FROM products WHERE category_id = cat_id;
END;`
},

{
id: 2,
title: "Create a function that calculates total quantity ordered for a given product_id.",
difficulty: "Easy",
dataset: "stored_procedures",
tables: ['order_details'],
hint: "Create a function that returns SUM(quantity) from order_details filtered by product_id.",
expectedQuery:
`CREATE FUNCTION total_quantity(pid INT)
RETURNS INT
BEGIN
  RETURN (SELECT SUM(quantity) FROM order_details WHERE product_id = pid);
END;`
},

{
id: 3,
title: "Create a stored procedure that returns all customers from a specific country.",
difficulty: "Easy",
dataset: "stored_procedures",
tables: ['customers'],
hint: "Create a procedure with a country parameter and select all customers where country equals the input value.",
expectedQuery:
`CREATE PROCEDURE get_customers_by_country(IN ctry TEXT)
BEGIN
  SELECT * FROM customers WHERE country = ctry;
END;`
},

{
id: 4,
title: "Create a function that returns the price of a product given product_name.",
difficulty: "Easy",
dataset: "stored_procedures",
tables: ['products'],
hint: "Create a function that returns the price column from products by filtering using product_name.",
expectedQuery:
`CREATE FUNCTION get_price(pname TEXT)
RETURNS REAL
BEGIN
  RETURN (SELECT price FROM products WHERE product_name = pname);
END;`
},

{
id: 5,
title: "Create a stored procedure to list employees by department_id.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['employees'],
hint: "Create a procedure with department_id as input and return employees where department_id matches.",
expectedQuery:
`CREATE PROCEDURE get_employees_by_department(IN dep_id INT)
BEGIN
  SELECT * FROM employees WHERE department_id = dep_id;
END;`
},

{
id: 6,
title: "Create a function to calculate total sales for a given order_id.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['order_details','products'],
hint: "Join order_details and products, then calculate SUM(quantity * price) for a specific order_id.",
expectedQuery:
`CREATE FUNCTION total_sales(oid INT)
RETURNS REAL
BEGIN
  RETURN (
    SELECT SUM(od.quantity * p.price)
    FROM order_details od
    JOIN products p ON od.product_id = p.product_id
    WHERE od.order_id = oid
  );
END;`
},

{
id: 7,
title: "Create a stored procedure that lists all orders made by a given customer_id.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['orders'],
hint: "Create a procedure with customer_id input and select all rows from orders for that customer.",
expectedQuery:
`CREATE PROCEDURE get_orders_by_customer(IN cid INT)
BEGIN
  SELECT * FROM orders WHERE customer_id = cid;
END;`
},

{
id: 8,
title: "Create a function that returns number of orders handled by a specific employee_id.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['orders'],
hint: "Create a function that returns COUNT(*) of orders filtered by employee_id.",
expectedQuery:
`CREATE FUNCTION order_count(emp_id INT)
RETURNS INT
BEGIN
  RETURN (SELECT COUNT(*) FROM orders WHERE employee_id = emp_id);
END;`
},

{
id: 9,
title: "Create a stored procedure to display products with their category names.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['products', 'categories'],
hint: "Join products and categories table to display product_name and category_name.",
expectedQuery:
`CREATE PROCEDURE get_products_with_category()
BEGIN
  SELECT p.product_id, p.product_name, p.price, c.category_name
  FROM products p
  JOIN categories c ON p.category_id = c.category_id;
END;`
},

{
id: 10,
title: "Create a function that returns average salary of a department for a given department_id.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['employees'],
hint: "Use AVG(salary) in a function and filter employees using department_id.",
expectedQuery:
`CREATE FUNCTION avg_salary(dep_id INT)
RETURNS REAL
BEGIN
  RETURN (SELECT AVG(salary) FROM employees WHERE department_id = dep_id);
END;`
},

{
id: 11,
title: "Create a stored procedure to insert a new customer record using input parameters.",
difficulty: "Hard",
dataset: "stored_procedures",
tables: ['customers'],
hint: "Use INSERT INTO customers inside a procedure with parameters for id, name, city, country, and contact_name.",
expectedQuery:
`CREATE PROCEDURE add_customer(IN cid INT, IN cname TEXT, IN city_name TEXT, IN country_name TEXT, IN contact_name TEXT)
BEGIN
  INSERT INTO customers VALUES (cid, cname, city_name, country_name, contact_name);
END;`
},

{
id: 12,
title: "Create a function to calculate total revenue generated by a given product_id.",
difficulty: "Hard",
dataset: "stored_procedures",
tables: ['order_details','products'],
hint: "Join order_details and products and calculate SUM(quantity * price) for a specific product_id.",
expectedQuery:
`CREATE FUNCTION total_revenue(pid INT)
RETURNS REAL
BEGIN
  RETURN (
    SELECT SUM(od.quantity * p.price)
    FROM order_details od
    JOIN products p ON od.product_id = p.product_id
    WHERE od.product_id = pid
  );
END;`
},

{
id: 13,
title: "Create a stored procedure to update salary of an employee by employee_id.",
difficulty: "Hard",
dataset: "stored_procedures",
tables: ['employees'],
hint: "Use UPDATE employees SET salary = new_salary WHERE employee_id = emp_id inside a procedure.",
expectedQuery:
`CREATE PROCEDURE update_salary(IN emp_id INT, IN new_salary REAL)
BEGIN
  UPDATE employees SET salary = new_salary WHERE employee_id = emp_id;
END;`
},

{
id: 14,
title: "Create a function that returns manager_name for a given employee_id.",
difficulty: "Hard",
dataset: "stored_procedures",
tables: ['employees'],
hint: "Join employees table with itself using manager_id to fetch the manager's employee_name.",
expectedQuery:
`CREATE FUNCTION get_manager_name(emp_id INT)
RETURNS TEXT
BEGIN
  RETURN (
    SELECT m.employee_name
    FROM employees e
    JOIN employees m ON e.manager_id = m.employee_id
    WHERE e.employee_id = emp_id
  );
END;`
},

{
id: 15,
title: "Create a stored procedure to delete an order by order_id.",
difficulty: "Hard",
dataset: "stored_procedures",
tables: ['orders'],
hint: "Use DELETE FROM orders WHERE order_id = oid inside a stored procedure.",
expectedQuery:
`CREATE PROCEDURE delete_order(IN oid INT)
BEGIN
  DELETE FROM orders WHERE order_id = oid;
END;`
},

{
id: 16,
title: "Create a function that returns total number of products in a given category_id.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['products'],
hint: "Use COUNT(*) on products and filter rows using category_id.",
expectedQuery:
`CREATE FUNCTION product_count(cat_id INT)
RETURNS INT
BEGIN
  RETURN (SELECT COUNT(*) FROM products WHERE category_id = cat_id);
END;`
},

{
id: 17,
title: "Create a stored procedure that lists orders along with customer_name and employee_name.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['orders','customers','employees'],
hint: "Join orders with customers and employees to display order_id, customer_name, and employee_name.",
expectedQuery:
`CREATE PROCEDURE get_order_details()
BEGIN
  SELECT o.order_id, c.customer_name, e.employee_name
  FROM orders o
  JOIN customers c ON o.customer_id = c.customer_id
  JOIN employees e ON o.employee_id = e.employee_id;
END;`
},

{
id: 18,
title: "Create a function that returns most expensive product name in a given category_id.",
difficulty: "Hard",
dataset: "stored_procedures",
tables: ['products'],
hint: "Filter products by category_id, order by price DESC, and return the first product_name.",
expectedQuery:
`CREATE FUNCTION most_expensive_product(cat_id INT)
RETURNS TEXT
BEGIN
  RETURN (
    SELECT product_name
    FROM products
    WHERE category_id = cat_id
    ORDER BY price DESC
    LIMIT 1
  );
END;`
},

{
id: 19,
title: "Create a stored procedure that increases product prices in a category by a given percentage.",
difficulty: "Hard",
dataset: "stored_procedures",
tables: ['products'],
hint: "Update products and increase price using price + (price * percent / 100) for a given category.",
expectedQuery:
`CREATE PROCEDURE increase_price(IN cat_id INT, IN percent REAL)
BEGIN
  UPDATE products
  SET price = price + (price * percent / 100)
  WHERE category_id = cat_id;
END;`
},

{
id: 20,
title: "Create a function that returns total number of orders placed in a given month and year.",
difficulty: "Medium",
dataset: "stored_procedures",
tables: ['orders'],
hint: "Count orders by extracting month and year from order_date and matching them with the input values.",
expectedQuery:
`CREATE FUNCTION monthly_order_count(m INT, y INT)
RETURNS INT
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM orders
    WHERE strftime('%m', order_date) = printf('%02d', m)
      AND strftime('%Y', order_date) = CAST(y AS TEXT)
  );
END;`
}

]
},
  {
  id: 'stored-procedures',
  title: 'Stored Procedures and Functions',
  description: 'Create procedures and user-defined functions.',
  totalQuestions: 20,
  problems: [

{
  id: 1,
  title: "Create a stored procedure that returns all products for a given category_id.",
  difficulty: "Easy",
  dataset: "stored_procedures",
  tables: ['products'],
  hint: "Create a procedure with an input parameter and use SELECT * FROM products filtered by category_id.",
  expectedQuery:
`CREATE PROCEDURE get_products_by_category(IN cat_id INT)
BEGIN
  SELECT * FROM products WHERE category_id = cat_id;
END;`
},

{
  id: 2,
  title: "Create a function that calculates total quantity ordered for a given product_id.",
  difficulty: "Easy",
  dataset: "stored_procedures",
  tables: ['order_details'],
  hint: "Use SUM(quantity) from order_details filtered by product_id and return the value from the function.",
  expectedQuery:
`CREATE FUNCTION total_quantity(pid INT)
RETURNS INT
BEGIN
  RETURN (SELECT SUM(quantity) FROM order_details WHERE product_id = pid);
END;`
},

{
  id: 3,
  title: "Create a stored procedure that returns all customers from a specific country.",
  difficulty: "Easy",
  dataset: "stored_procedures",
  tables: ['customers'],
  hint: "Create a procedure with a country parameter and select all rows where country matches the input.",
  expectedQuery:
`CREATE PROCEDURE get_customers_by_country(IN ctry TEXT)
BEGIN
  SELECT * FROM customers WHERE country = ctry;
END;`
},

{
  id: 4,
  title: "Create a function that returns the price of a product given product_name.",
  difficulty: "Easy",
  dataset: "stored_procedures",
  tables: ['products'],
  hint: "Select the price column from products where product_name equals the input parameter.",
  expectedQuery:
`CREATE FUNCTION get_price(pname TEXT)
RETURNS REAL
BEGIN
  RETURN (SELECT price FROM products WHERE product_name = pname);
END;`
},

{
  id: 5,
  title: "Create a stored procedure to list employees by department_id.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['employees'],
  hint: "Use department_id as input parameter and return employees belonging to that department.",
  expectedQuery:
`CREATE PROCEDURE get_employees_by_department(IN dep_id INT)
BEGIN
  SELECT * FROM employees WHERE department_id = dep_id;
END;`
},

{
  id: 6,
  title: "Create a function to calculate total sales for a given order_id.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['order_details','products'],
  hint: "Join order_details and products, then calculate SUM(quantity * price) for a given order_id.",
  expectedQuery:
`CREATE FUNCTION total_sales(oid INT)
RETURNS REAL
BEGIN
  RETURN (
    SELECT SUM(od.quantity * p.price)
    FROM order_details od
    JOIN products p ON od.product_id = p.product_id
    WHERE od.order_id = oid
  );
END;`
},

{
  id: 7,
  title: "Create a stored procedure that lists all orders made by a given customer_id.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['orders'],
  hint: "Use customer_id as input parameter and select orders belonging to that customer.",
  expectedQuery:
`CREATE PROCEDURE get_orders_by_customer(IN cid INT)
BEGIN
  SELECT * FROM orders WHERE customer_id = cid;
END;`
},

{
  id: 8,
  title: "Create a function that returns number of orders handled by a specific employee_id.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['orders'],
  hint: "Use COUNT(*) on orders where employee_id matches the input parameter.",
  expectedQuery:
`CREATE FUNCTION order_count(emp_id INT)
RETURNS INT
BEGIN
  RETURN (SELECT COUNT(*) FROM orders WHERE employee_id = emp_id);
END;`
},

{
  id: 9,
  title: "Create a stored procedure to display products with their category names.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['products', 'categories'],
  hint: "Join products and categories table to display product_name and category_name.",
  expectedQuery:
`CREATE PROCEDURE get_products_with_category()
BEGIN
  SELECT p.product_id, p.product_name, p.price, c.category_name
  FROM products p
  JOIN categories c ON p.category_id = c.category_id;
END;`
},

{
  id: 10,
  title: "Create a function that returns average salary of a department for a given department_id.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['employees'],
  hint: "Use AVG(salary) on employees filtered by department_id and return the result.",
  expectedQuery:
`CREATE FUNCTION avg_salary(dep_id INT)
RETURNS REAL
BEGIN
  RETURN (SELECT AVG(salary) FROM employees WHERE department_id = dep_id);
END;`
},

{
  id: 11,
  title: "Create a stored procedure to insert a new customer record using input parameters.",
  difficulty: "Hard",
  dataset: "stored_procedures",
  tables: ['customers'],
  hint: "Use INSERT INTO customers inside a procedure with parameters for id, name, city, country, and contact_name.",
  expectedQuery:
`CREATE PROCEDURE add_customer(IN cid INT, IN cname TEXT, IN city_name TEXT, IN country_name TEXT, IN contact_name TEXT)
BEGIN
  INSERT INTO customers VALUES (cid, cname, city_name, country_name, contact_name);
END;`
},

{
  id: 12,
  title: "Create a function to calculate total revenue generated by a given product_id.",
  difficulty: "Hard",
  dataset: "stored_procedures",
  tables: ['order_details','products'],
  hint: "Join order_details and products and calculate SUM(quantity * price) filtered by product_id.",
  expectedQuery:
`CREATE FUNCTION total_revenue(pid INT)
RETURNS REAL
BEGIN
  RETURN (
    SELECT SUM(od.quantity * p.price)
    FROM order_details od
    JOIN products p ON od.product_id = p.product_id
    WHERE od.product_id = pid
  );
END;`
},

{
  id: 13,
  title: "Create a stored procedure to update salary of an employee by employee_id.",
  difficulty: "Hard",
  dataset: "stored_procedures",
  tables: ['employees'],
  hint: "Use UPDATE employees SET salary = new_salary where employee_id matches the input parameter.",
  expectedQuery:
`CREATE PROCEDURE update_salary(IN emp_id INT, IN new_salary REAL)
BEGIN
  UPDATE employees SET salary = new_salary WHERE employee_id = emp_id;
END;`
},

{
  id: 14,
  title: "Create a function that returns manager_name for a given employee_id.",
  difficulty: "Hard",
  dataset: "stored_procedures",
  tables: ['employees'],
  hint: "Join employees with itself using manager_id to get the manager's employee_name.",
  expectedQuery:
`CREATE FUNCTION get_manager_name(emp_id INT)
RETURNS TEXT
BEGIN
  RETURN (
    SELECT m.employee_name
    FROM employees e
    JOIN employees m ON e.manager_id = m.employee_id
    WHERE e.employee_id = emp_id
  );
END;`
},

{
  id: 15,
  title: "Create a stored procedure to delete an order by order_id.",
  difficulty: "Hard",
  dataset: "stored_procedures",
  tables: ['orders'],
  hint: "Use DELETE FROM orders where order_id equals the input parameter.",
  expectedQuery:
`CREATE PROCEDURE delete_order(IN oid INT)
BEGIN
  DELETE FROM orders WHERE order_id = oid;
END;`
},

{
  id: 16,
  title: "Create a function that returns total number of products in a given category_id.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['products'],
  hint: "Use COUNT(*) from products filtered by category_id.",
  expectedQuery:
`CREATE FUNCTION product_count(cat_id INT)
RETURNS INT
BEGIN
  RETURN (SELECT COUNT(*) FROM products WHERE category_id = cat_id);
END;`
},

{
  id: 17,
  title: "Create a stored procedure that lists orders along with customer_name and employee_name.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['orders','customers','employees'],
  hint: "Join orders with customers and employees using their IDs and select order_id, customer_name, and employee_name.",
  expectedQuery:
`CREATE PROCEDURE get_order_details()
BEGIN
  SELECT o.order_id, c.customer_name, e.employee_name
  FROM orders o
  JOIN customers c ON o.customer_id = c.customer_id
  JOIN employees e ON o.employee_id = e.employee_id;
END;`
},

{
  id: 18,
  title: "Create a function that returns most expensive product name in a given category_id.",
  difficulty: "Hard",
  dataset: "stored_procedures",
  tables: ['products'],
  hint: "Filter products by category_id, order by price descending, and return the top product_name.",
  expectedQuery:
`CREATE FUNCTION most_expensive_product(cat_id INT)
RETURNS TEXT
BEGIN
  RETURN (
    SELECT product_name
    FROM products
    WHERE category_id = cat_id
    ORDER BY price DESC
    LIMIT 1
  );
END;`
},

{
  id: 19,
  title: "Create a stored procedure that increases product prices in a category by a given percentage.",
  difficulty: "Hard",
  dataset: "stored_procedures",
  tables: ['products'],
  hint: "Update products and increase price using price + (price * percent / 100) for a given category_id.",
  expectedQuery:
`CREATE PROCEDURE increase_price(IN cat_id INT, IN percent REAL)
BEGIN
  UPDATE products
  SET price = price + (price * percent / 100)
  WHERE category_id = cat_id;
END;`
},

{
  id: 20,
  title: "Create a function that returns total number of orders placed in a given month and year.",
  difficulty: "Medium",
  dataset: "stored_procedures",
  tables: ['orders'],
  hint: "Count orders by extracting month and year from order_date and matching them with input values.",
  expectedQuery:
`CREATE FUNCTION monthly_order_count(m INT, y INT)
RETURNS INT
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM orders
    WHERE strftime('%m', order_date) = printf('%02d', m)
      AND strftime('%Y', order_date) = CAST(y AS TEXT)
  );
END;`
}

]
},
  {
  id: 'transactions',
  title: 'Transactions',
  description: 'SQLite transaction management using BEGIN, COMMIT, ROLLBACK and SAVEPOINT.',
  totalQuestions: 10,
  problems: [

{
id: 1,
title: "Start a new transaction.",
difficulty: "Easy",
dataset: "basic",
tables: [],
hint: "Use the SQL command that begins a transaction block.",
expectedQuery: "BEGIN TRANSACTION;"
},

{
id: 2,
title: "Commit the current transaction.",
difficulty: "Easy",
dataset: "basic",
tables: [],
hint: "Use the command that permanently saves all changes made in the current transaction.",
expectedQuery: "COMMIT;"
},

{
id: 3,
title: "Rollback the current transaction.",
difficulty: "Easy",
dataset: "basic",
tables: [],
hint: "Use the SQL command that cancels all changes made in the current transaction.",
expectedQuery: "ROLLBACK;"
},

{
id: 4,
title: "Start a transaction and insert a new customer.",
difficulty: "Medium",
dataset: "basic",
tables: ['customers'],
hint: "Begin a transaction first, then insert a new row into the customers table.",
expectedQuery: "BEGIN TRANSACTION; INSERT INTO customers VALUES (10,'David','London','UK');"
},

{
id: 5,
title: "Start a transaction and update salary of employee with id 1.",
difficulty: "Medium",
dataset: "basic",
tables: ['employees'],
hint: "Start a transaction and update the salary column in employees where employee_id = 1.",
expectedQuery: "BEGIN TRANSACTION; UPDATE employees SET salary = 70000 WHERE employee_id = 1;"
},

{
id: 6,
title: "Start a transaction and delete product with product_id = 3.",
difficulty: "Medium",
dataset: "basic",
tables: ['products'],
hint: "Begin a transaction and remove the row from products where product_id equals 3.",
expectedQuery: "BEGIN TRANSACTION; DELETE FROM products WHERE product_id = 3;"
},

{
id: 7,
title: "Create a savepoint named sp1 inside a transaction.",
difficulty: "Medium",
dataset: "basic",
tables: [],
hint: "Start a transaction and create a savepoint called sp1 using the SAVEPOINT command.",
expectedQuery: "BEGIN TRANSACTION; SAVEPOINT sp1;"
},

{
id: 8,
title: "Rollback to savepoint sp1.",
difficulty: "Medium",
dataset: "basic",
tables: [],
hint: "Use the SQL command that rolls back the transaction state to a specific savepoint.",
expectedQuery: "ROLLBACK TO sp1;"
},

{
id: 9,
title: "Release savepoint sp1.",
difficulty: "Medium",
dataset: "basic",
tables: [],
hint: "Use the command that removes a savepoint from the current transaction.",
expectedQuery: "RELEASE sp1;"
},

{
id: 10,
title: "Start a transaction, insert a new product and commit it.",
difficulty: "Hard",
dataset: "basic",
tables: ['products'],
hint: "Begin a transaction, insert a new row into products, and then finalize the transaction using COMMIT.",
expectedQuery: "BEGIN TRANSACTION; INSERT INTO products VALUES (20,'Camera',500,1); COMMIT;"
}

]
},
  {
    id: 'security-users',
    title: 'Security and Users',
    description: 'CREATE USER, GRANT, REVOKE, ROLES.',
    totalQuestions: 20,
    problems: [
{
id: 1,
title: "Create user 'analyst' with password 'secure123' allowing access from any host.",
difficulty: 'Easy',
dataset: 'security',
hint: "Use CREATE USER with host '%' to allow access from any host and specify the password using IDENTIFIED BY.",
expectedQuery:
"CREATE USER 'analyst'@'%' IDENTIFIED BY 'secure123';"
},
{
id: 2,
title: "Grant SELECT privilege on database shop_db to user 'analyst'.",
difficulty: 'Easy',
dataset: 'security',
hint: "Use GRANT SELECT on shop_db.* to give read access on all tables in that database.",
expectedQuery:
"GRANT SELECT ON shop_db.* TO 'analyst'@'%';"
},
{
id: 3,
title: "Revoke SELECT privilege on products table from user 'analyst'.",
difficulty: 'Easy',
dataset: 'security',
hint: "Use REVOKE SELECT on shop_db.products from 'analyst'@'%'.",
expectedQuery:
"REVOKE SELECT ON shop_db.products FROM 'analyst'@'%';"
},
{
id: 4,
title: "Create role 'order_manager' and grant INSERT and UPDATE on orders table.",
difficulty: 'Medium',
dataset: 'security',
hint: "First create the role using CREATE ROLE, then grant INSERT and UPDATE privileges on shop_db.orders to that role.",
expectedQuery:
"CREATE ROLE 'order_manager'; GRANT INSERT, UPDATE ON shop_db.orders TO 'order_manager';"
},
{
id: 5,
title: "Assign role 'order_manager' to user 'analyst'.",
difficulty: 'Medium',
dataset: 'security',
hint: "Use GRANT role_name TO user to assign a role to a user.",
expectedQuery:
"GRANT 'order_manager' TO 'analyst'@'%';"
},
{
id: 6,
title: "Create user 'manager' with password 'mgr2026' and force password change on first login.",
difficulty: 'Medium',
dataset: 'security',
hint: "Create the user and add PASSWORD EXPIRE so the password must be changed at first login.",
expectedQuery:
"CREATE USER 'manager'@'%' IDENTIFIED BY 'mgr2026' PASSWORD EXPIRE;"
},
{
id: 7,
title: "Grant DELETE privilege on order_details table to user 'manager'.",
difficulty: 'Medium',
dataset: 'security',
hint: "Use GRANT DELETE on shop_db.order_details to give delete permission.",
expectedQuery:
"GRANT DELETE ON shop_db.order_details TO 'manager'@'%';"
},
{
id: 8,
title: "Revoke UPDATE privilege on employees table from user 'analyst'.",
difficulty: 'Medium',
dataset: 'security',
hint: "Use REVOKE UPDATE on shop_db.employees from 'analyst'@'%'.",
expectedQuery:
"REVOKE UPDATE ON shop_db.employees FROM 'analyst'@'%';"
},
{
id: 9,
title: "Create user 'auditor' with password 'audit2026' and read-only access to all tables in shop_db.",
difficulty: 'Hard',
dataset: 'security',
hint: "Create the user first using IDENTIFIED BY 'audit2026', then grant only SELECT privilege on shop_db.* for read-only access.",
expectedQuery:
"CREATE USER 'auditor'@'%' IDENTIFIED BY 'audit2026'; GRANT SELECT ON shop_db.* TO 'auditor'@'%';"
},
{
id: 10,
title: "Revoke all privileges from user 'analyst' and drop the user.",
difficulty: 'Medium',
dataset: 'security',
hint: "First remove all privileges using REVOKE ALL PRIVILEGES, GRANT OPTION, then remove the user with DROP USER.",
expectedQuery:
"REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'analyst'@'%'; DROP USER 'analyst'@'%';"
},
{
id: 11,
title: "Create role 'hr_role' and grant SELECT and UPDATE on employees and departments.",
difficulty: 'Hard',
dataset: 'security',
hint: "Create the role first, then grant SELECT and UPDATE privileges on both employees and departments tables.",
expectedQuery:
"CREATE ROLE 'hr_role'; GRANT SELECT, UPDATE ON shop_db.employees TO 'hr_role'; GRANT SELECT, UPDATE ON shop_db.departments TO 'hr_role';"
},
{
id: 12,
title: "Grant role 'hr_role' to user 'manager'.",
difficulty: 'Medium',
dataset: 'security',
hint: "Use GRANT role_name TO user to assign hr_role to manager.",
expectedQuery:
"GRANT 'hr_role' TO 'manager'@'%';"
},
{
id: 13,
title: "Revoke role 'hr_role' from user 'manager'.",
difficulty: 'Medium',
dataset: 'security',
hint: "Use REVOKE role_name FROM user to remove the role.",
expectedQuery:
"REVOKE 'hr_role' FROM 'manager'@'%';"
},
{
id: 14,
title: "Grant EXECUTE privilege on stored procedures in shop_db to user 'developer'.",
difficulty: 'Hard',
dataset: 'security',
hint: "Use GRANT EXECUTE ON shop_db.* to allow running stored procedures in that database.",
expectedQuery:
"GRANT EXECUTE ON shop_db.* TO 'developer'@'%';"
},
{
id: 15,
title: "Create user 'temp_user' with password 'temp123' restricted to connect only from localhost.",
difficulty: 'Easy',
dataset: 'security',
hint: "Specify host 'localhost' in CREATE USER and use IDENTIFIED BY 'temp123'.",
expectedQuery:
"CREATE USER 'temp_user'@'localhost' IDENTIFIED BY 'temp123';"
},
{
id: 16,
title: "Grant SELECT and INSERT on orders table to 'temp_user'.",
difficulty: 'Medium',
dataset: 'security',
hint: "Use GRANT SELECT, INSERT on shop_db.orders to 'temp_user'@'localhost'.",
expectedQuery:
"GRANT SELECT, INSERT ON shop_db.orders TO 'temp_user'@'localhost';"
},
{
id: 17,
title: "Revoke DELETE privilege on orders table from 'temp_user'.",
difficulty: 'Medium',
dataset: 'security',
hint: "Use REVOKE DELETE on shop_db.orders from 'temp_user'@'localhost'.",
expectedQuery:
"REVOKE DELETE ON shop_db.orders FROM 'temp_user'@'localhost';"
},
{
id: 18,
title: "Create role 'sales_role' and grant SELECT on orders and order_details.",
difficulty: 'Medium',
dataset: 'security',
hint: "Create the role first, then grant SELECT privilege on both orders and order_details tables.",
expectedQuery:
"CREATE ROLE 'sales_role'; GRANT SELECT ON shop_db.orders TO 'sales_role'; GRANT SELECT ON shop_db.order_details TO 'sales_role';"
},
{
id: 19,
title: "Grant role 'sales_role' to users 'analyst' and 'temp_user'.",
difficulty: 'Medium',
dataset: 'security',
hint: "Use GRANT role_name TO multiple users separated by commas.",
expectedQuery:
"GRANT 'sales_role' TO 'analyst'@'%', 'temp_user'@'localhost';"
},
{
id: 20,
title: "Revoke all privileges from 'temp_user' and drop the user safely.",
difficulty: 'Medium',
dataset: 'security',
hint: "First revoke all privileges using REVOKE ALL PRIVILEGES, GRANT OPTION, then remove the user with DROP USER.",
expectedQuery:
"REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'temp_user'@'localhost'; DROP USER 'temp_user'@'localhost';"
}
]
  },
  {
  id: 'performance-optimization',
  title: 'Performance Optimization',
  description: 'Query tuning using indexes, filtering, and query plans.',
  totalQuestions: 10,
  problems: [

{
id: 1,
title: "Find all products priced greater than 500.",
difficulty: "Easy",
dataset: "basic",
tables: ['products'],
hint: "Select product information from the products table where the price is greater than 500.",
testCases: [
{ expectedResult: [['Laptop',1200]] }
]
},

{
id: 2,
title: "List employee names whose salary is greater than 50000.",
difficulty: "Easy",
dataset: "basic",
tables: ['employees'],
hint: "Retrieve employee_name from employees where salary is greater than 50000.",
testCases: [
{ expectedResult: [['Bob Wilson']] }
]
},

{
id: 3,
title: "Retrieve orders placed by customer_id = 1.",
difficulty: "Easy",
dataset: "basic",
tables: ['orders'],
hint: "Select orders from the orders table where customer_id equals 1.",
testCases: [
{ expectedResult: [[1,1]] }
]
},

{
id: 4,
title: "Count total number of orders.",
difficulty: "Easy",
dataset: "basic",
tables: ['orders'],
hint: "Use the COUNT(*) function to count rows in the orders table.",
testCases: [
{ expectedResult: [[4]] }
]
},

{
id: 5,
title: "Find the average price of products.",
difficulty: "Medium",
dataset: "basic",
tables: ['products'],
hint: "Use the AVG() aggregate function on the price column in the products table.",
testCases: [
{ expectedResult: [[412.5]] }
]
},

{
id: 6,
title: "Find the maximum salary among employees.",
difficulty: "Medium",
dataset: "basic",
tables: ['employees'],
hint: "Use the MAX() function on the salary column from the employees table.",
testCases: [
{ expectedResult: [[55000]] }
]
},

{
id: 7,
title: "Retrieve product names sorted by price descending.",
difficulty: "Medium",
dataset: "basic",
tables: ['products'],
hint: "Select product_name and sort the results using ORDER BY price DESC.",
ignoreOrder:false,
testCases: [
{ expectedResult: [['Laptop'],['Monitor'],['Keyboard'],['Mouse']] }
]
},

{
id: 8,
title: "Find total quantity ordered for each product_id.",
difficulty: "Medium",
dataset: "basic",
tables: ['order_details'],
hint: "Group rows by product_id and calculate SUM(quantity) for each group.",
ignoreOrder:true,
testCases: [
{ expectedResult: [[1,4],[2,2],[3,1],[4,1]] }
]
},

{
id: 9,
title: "Retrieve employees working in department 1.",
difficulty: "Medium",
dataset: "basic",
tables: ['employees'],
hint: "Select employee_name from employees where department_id equals 1.",
testCases: [
{ expectedResult: [['John Smith'],['Bob Wilson']] }
]
},

{
id: 10,
title: "Find the total number of customers.",
difficulty: "Easy",
dataset: "basic",
tables: ['customers'],
hint: "Use COUNT(*) to count the number of rows in the customers table.",
testCases: [
{ expectedResult: [[4]] }
]
}

]
},
  {
  id: 'advanced-sql',
  title: 'Advanced SQL Topics',
  description: 'Advanced SQL queries using aggregation, subqueries, and window functions.',
  totalQuestions: 10,
  problems: [

{
id: 1,
title: "Find the highest priced product.",
difficulty: "Easy",
dataset: "basic",
tables: ['products'],
hint: "Select product details where the price equals the maximum price from the products table.",
testCases: [
{ expectedResult: [['Laptop',1200]] }
]
},

{
id: 2,
title: "Retrieve employees with salary above average salary.",
difficulty: "Medium",
dataset: "basic",
tables: ['employees'],
hint: "Use a subquery to calculate AVG(salary) and select employees whose salary is greater than that value.",
testCases: [
{ expectedResult: [
      ['John Smith',50000],
      ['Bob Wilson',55000]
] }
]
},

{
id: 3,
title: "Find customers who have placed at least one order.",
difficulty: "Medium",
dataset: "basic",
tables: ['customers','orders'],
hint: "Join customers and orders using customer_id to return customers who appear in the orders table.",
ignoreOrder:true,
testCases: [
{ expectedResult: [['John'],['Maria'],['Alice'],['Bob']] }
]
},

{
id: 4,
title: "Find the total quantity ordered per order.",
difficulty: "Medium",
dataset: "basic",
tables: ['order_details'],
hint: "Group rows by order_id and calculate SUM(quantity) for each order.",
ignoreOrder:true,
testCases: [
{ expectedResult: [[1,3],[2,1],[3,3],[4,1]] }
]
},

{
id: 5,
title: "Find the product with the lowest price.",
difficulty: "Easy",
dataset: "basic",
tables: ['products'],
hint: "Select product details where price equals the minimum price from the products table.",
testCases: [
{ expectedResult: [['Mouse',25]] }
]
},

{
id: 6,
title: "List employees ordered by salary descending.",
difficulty: "Easy",
dataset: "basic",
tables: ['employees'],
hint: "Select employee_name and sort results using ORDER BY salary DESC.",
ignoreOrder:false,
testCases: [
{ expectedResult: [
  ['Bob Wilson'],
  ['John Smith'],
  ['Jane Doe'],
  ['Alice Johnson']
] }
]
},

{
id: 7,
title: "Find total number of products in each category_id.",
difficulty: "Medium",
dataset: "basic",
tables: ['products'],
hint: "Group rows by category_id and use COUNT(*) to calculate number of products in each category.",
ignoreOrder:true,
testCases: [
{ expectedResult: [[1,2],[2,2]] }
]
},

{
id: 8,
title: "Find the employee with the lowest salary.",
difficulty: "Easy",
dataset: "basic",
tables: ['employees'],
hint: "Select employee details where salary equals the minimum salary from the employees table.",
testCases: [
{ expectedResult: [['Alice Johnson',40000]] }
]
},

{
id: 9,
title: "Find the total salary expense of all employees.",
difficulty: "Medium",
dataset: "basic",
tables: ['employees'],
hint: "Use the SUM() function on the salary column to calculate total salary expense.",
testCases: [
{ expectedResult: [[190000]] }
]
},

{
id: 10,
title: "Retrieve all product names with price greater than the average price.",
difficulty: "Hard",
dataset: "basic",
tables: ['products'],
hint: "Use a subquery with AVG(price) and select product_name where price is greater than that average.",
ignoreOrder:true,
testCases: [
{ expectedResult: [['Laptop']] }
]
}

]
}
]
