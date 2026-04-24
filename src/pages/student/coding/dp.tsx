// =============================================
// Dynamic Programming Problems: Problem Details, Test Cases, and Code Hints
// =============================================

interface TestCase {
  input: string;
  expectedOutput: string;
  description: string;
}

interface ProblemDetails {
  explanation: string;
  inputFormat: string;
  outputFormat: string;
  sampleInput: string;
  sampleOutput: string;
}

// =============================================
// 1. Problem Details
// =============================================

const getProblemDetails = (title: string): ProblemDetails => {
  const lowerTitle = title.toLowerCase();

  // Easy Problems
  if (lowerTitle.includes('demonstrate dynamic programming concept')) {
    return {
      explanation: 'Write a program to demonstrate the basic concept of dynamic programming by showing how to store and reuse computed results for Fibonacci numbers.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 20)',
      outputFormat: 'Print the nth Fibonacci number',
      sampleInput: '5',
      sampleOutput: '5'
    };
  }

  if (lowerTitle.includes('identify overlapping subproblems')) {
    return {
      explanation: 'Write a program to count how many times each Fibonacci number is computed in a recursive approach.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 20)',
      outputFormat: 'Print the count of function calls for Fibonacci(n)',
      sampleInput: '5',
      sampleOutput: '15'
    };
  }

  if (lowerTitle.includes('solve a problem using dynamic programming approach')) {
    return {
      explanation: 'Write a program to solve Fibonacci using both recursive and DP approaches and compare their performance.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the nth Fibonacci number from both approaches',
      sampleInput: '10',
      sampleOutput: '55\n55'
    };
  }

  if (lowerTitle.includes('convert a recursive solution into dp')) {
    return {
      explanation: 'Convert a recursive Fibonacci solution to use memoization (dynamic programming).',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the nth Fibonacci number',
      sampleInput: '7',
      sampleOutput: '13'
    };
  }

  if (lowerTitle.includes('show overlapping subproblems using fibonacci')) {
    return {
      explanation: 'Demonstrate how Fibonacci computation has overlapping subproblems by showing repeated calculations.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 10)',
      outputFormat: 'Print the count of repeated calculations for each Fibonacci number',
      sampleInput: '5',
      sampleOutput: 'fib(0): 3\nfib(1): 5\nfib(2): 2\nfib(3): 1\nfib(4): 1'
    };
  }

  if (lowerTitle.includes('count repeated subproblems in recursion')) {
    return {
      explanation: 'Count how many times each Fibonacci subproblem is recomputed in a naive recursive approach.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 15)',
      outputFormat: 'Print the count of repeated computations for each Fibonacci number up to n',
      sampleInput: '5',
      sampleOutput: 'fib(0): 3\nfib(1): 5\nfib(2): 2\nfib(3): 1\nfib(4): 1'
    };
  }

  if (lowerTitle.includes('optimize recursive solution using dp')) {
    return {
       "explanation": "Optimize a naive recursive Fibonacci solution using dynamic programming (DP) to reduce redundant computations. Compare the number of function calls between the recursive and DP approaches, and output the nth Fibonacci number along with the computations saved by using DP.",
       "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
       "outputFormat": "Print two space-separated values: the nth Fibonacci number and the number of computations saved by using DP",
       "sampleInput": "10",
       "sampleOutput": "55 109"
      };
  }

  // Medium Problems
  if (lowerTitle.includes('implement fibonacci using memoization')) {
    return {
      explanation: 'Implement Fibonacci sequence computation using memoization (top-down DP).',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the nth Fibonacci number',
      sampleInput: '8',
      sampleOutput: '21'
    };
  }

  if (lowerTitle.includes('implement factorial using memoization')) {
    return {
      explanation: 'Implement factorial computation using memoization.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 12)',
      outputFormat: 'Print the factorial of n',
      sampleInput: '5',
      sampleOutput: '120'
    };
  }

  if (lowerTitle.includes('store and reuse previously computed results')) {
    return {
      explanation: 'Store and reuse previously computed Fibonacci results using memoization for multiple test cases.',
      inputFormat: 'First line: k (number of test cases). Next k lines: integers n (0 ≤ n ≤ 30)',
      outputFormat: 'For each test case, print the nth Fibonacci number',
      sampleInput: '3\n5\n7\n10',
      sampleOutput: '5\n13\n55'
    };
  }

  if (lowerTitle.includes('solve a problem using top-down dp approach')) {
    return {
      explanation: 'Solve Fibonacci problem using top-down dynamic programming approach (memoization).',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the nth Fibonacci number',
      sampleInput: '6',
      sampleOutput: '8'
    };
  }

  if (lowerTitle.includes('implement fibonacci using tabulation')) {
    return {
      explanation: 'Implement Fibonacci sequence computation using tabulation (bottom-up DP).',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the nth Fibonacci number',
      sampleInput: '9',
      sampleOutput: '34'
    };
  }

  if (lowerTitle.includes('solve a problem using bottom-up dp')) {
    return {
      explanation: 'Solve Fibonacci problem using bottom-up dynamic programming approach (tabulation).',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the nth Fibonacci number',
      sampleInput: '7',
      sampleOutput: '13'
    };
  }

  if (lowerTitle.includes('convert memoization solution into tabulation')) {
    return {
      explanation: 'Convert a memoization-based Fibonacci solution into a tabulation-based solution.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the nth Fibonacci number from both approaches',
      sampleInput: '8',
      sampleOutput: '21\n21'
    };
  }

  if (lowerTitle.includes('optimize space in tabulation approach')) {
    return {
      explanation: 'Optimize space in the tabulation approach for Fibonacci sequence computation.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 100)',
      outputFormat: 'Print the nth Fibonacci number',
      sampleInput: '10',
      sampleOutput: '55'
    };
  }

  if (lowerTitle.includes('find nth fibonacci number using dp')) {
    return {
      explanation: 'Find the nth Fibonacci number using both memoization and tabulation approaches.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the nth Fibonacci number from both approaches',
      sampleInput: '9',
      sampleOutput: '34\n34'
    };
  }

  if (lowerTitle.includes('print fibonacci series using dp')) {
    return {
      explanation: 'Print the Fibonacci series up to n terms using dynamic programming.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the first n Fibonacci numbers separated by spaces',
      sampleInput: '7',
      sampleOutput: '0 1 1 2 3 5 8'
    };
  }

  if (lowerTitle.includes('calculate fibonacci in o(n) time')) {
    return {
      explanation: 'Calculate the nth Fibonacci number in O(n) time using dynamic programming.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 100)',
      outputFormat: 'Print the nth Fibonacci number',
      sampleInput: '10',
      sampleOutput: '55'
    };
  }

  if (lowerTitle.includes('find number of ways to climb stairs')) {
    return {
      explanation: 'Find the number of ways to climb n stairs where you can take 1 or 2 steps at a time.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the number of ways to climb the stairs',
      sampleInput: '4',
      sampleOutput: '5'
    };
  }

  if (lowerTitle.includes('find number of ways with 1 or 2 steps')) {
    return {
      explanation: 'Find the number of ways to climb n stairs with 1 or 2 steps using dynamic programming.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the number of ways to climb the stairs',
      sampleInput: '5',
      sampleOutput: '8'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('find number of ways with variable steps')) {
    return {
      explanation: 'Find the number of ways to climb n stairs where you can take 1, 2, or 3 steps at a time.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 30)',
      outputFormat: 'Print the number of ways to climb the stairs',
      sampleInput: '4',
      sampleOutput: '7'
    };
  }

  if (lowerTitle.includes('optimize space for climbing stairs problem')) {
    return {
      explanation: 'Optimize space for the stair climbing problem using dynamic programming.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 50)',
      outputFormat: 'Print the number of ways to climb the stairs',
      sampleInput: '5',
      sampleOutput: '13'
    };
  }

  if (lowerTitle.includes('solve 0/1 knapsack problem')) {
    return {
      explanation: 'Solve the 0/1 Knapsack problem using dynamic programming.',
      inputFormat: 'First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.',
      outputFormat: 'Print the maximum value that can be obtained',
      sampleInput: '3 50\n10 60\n20 100\n30 120',
      sampleOutput: '220'
    };
  }

  if (lowerTitle.includes('implement knapsack using memoization')) {
    return {
      explanation: 'Implement the 0/1 Knapsack problem using memoization.',
      inputFormat: 'First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.',
      outputFormat: 'Print the maximum value that can be obtained',
      sampleInput: '3 50\n10 60\n20 100\n30 120',
      sampleOutput: '220'
    };
  }

  if (lowerTitle.includes('implement knapsack using tabulation')) {
    return {
      explanation: 'Implement the 0/1 Knapsack problem using tabulation.',
      inputFormat: 'First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.',
      outputFormat: 'Print the maximum value that can be obtained',
      sampleInput: '3 50\n10 60\n20 100\n30 120',
      sampleOutput: '220'
    };
  }

  if (lowerTitle.includes('find maximum value for given weight')) {
    return {
      explanation: 'Find the maximum value that can be obtained for a given weight in the 0/1 Knapsack problem.',
      inputFormat: 'First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.',
      outputFormat: 'Print the maximum value that can be obtained',
      sampleInput: '4 7\n1 10\n3 40\n4 50\n5 70',
      sampleOutput: '90'
    };
  }

  if (lowerTitle.includes('print selected items in knapsack')) {
    return {
      explanation: 'Print the selected items in the 0/1 Knapsack problem solution.',
      inputFormat: 'First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.',
      outputFormat: 'Print the maximum value and the indices of selected items (1-based)',
      sampleInput: '3 50\n10 60\n20 100\n30 120',
      sampleOutput: '220\n2 3'
    };
  }

  if (lowerTitle.includes('check if subset with given sum exists')) {
    return {
      explanation: 'Check if a subset with a given sum exists in an array using dynamic programming.',
      inputFormat: 'First line: n (size of array) and sum. Second line: n space-separated integers.',
      outputFormat: 'Print "Yes" if such a subset exists, otherwise print "No"',
      sampleInput: '5 9\n3 34 4 12 5',
      sampleOutput: 'Yes'
    };
  }

  if (lowerTitle.includes('count subsets with given sum')) {
    return {
      explanation: 'Count the number of subsets with a given sum in an array using dynamic programming.',
      inputFormat: 'First line: n (size of array) and sum. Second line: n space-separated integers.',
      outputFormat: 'Print the count of subsets with the given sum',
      sampleInput: '5 9\n3 34 4 12 5',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('print all subsets with given sum')) {
    return {
      explanation: 'Print all subsets with a given sum in an array using dynamic programming.',
      inputFormat: 'First line: n (size of array) and sum. Second line: n space-separated integers.',
      outputFormat: 'Print all subsets with the given sum, one per line, with elements separated by spaces',
      sampleInput: '5 9\n3 34 4 12 5',
      sampleOutput: '4 5\n12 3 4'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this dynamic programming problem by writing efficient code that passes all test cases.',
    inputFormat: 'See sample input for format.',
    outputFormat: 'See sample output for format.',
    sampleInput: 'Sample input',
    sampleOutput: 'Sample output'
  };
};

// =============================================
// 2. Test Cases - Simplified for Monaco Editor
// =============================================

const getTestCasesForProblem = (title: string): TestCase[] => {
  const lowerTitle = title.toLowerCase();

  // Easy Problems
  if (lowerTitle.includes('demonstrate dynamic programming concept')) {
    return [
      { input: '5', expectedOutput: '5', description: 'Basic Fibonacci' },
      { input: '0', expectedOutput: '0', description: 'Base case 0' },
      { input: '1', expectedOutput: '1', description: 'Base case 1' }
    ];
  }

  if (lowerTitle.includes('identify overlapping subproblems')) {
    return [
      { input: '5', expectedOutput: '15', description: 'Total function calls for fib(5)' },
      { input: '6', expectedOutput: '25', description: 'Total function calls for fib(6)' }
    ];
  }

  if (lowerTitle.includes('solve a problem using dynamic programming approach')) {
    return [
      { input: '10', expectedOutput: '55\n55', description: 'Both approaches for fib(10)' },
      { input: '5', expectedOutput: '5\n5', description: 'Both approaches for fib(5)' }
    ];
  }

  if (lowerTitle.includes('convert a recursive solution into dp')) {
    return [
      { input: '7', expectedOutput: '13', description: 'Fibonacci(7)' },
      { input: '10', expectedOutput: '55', description: 'Fibonacci(10)' }
    ];
  }

  if (lowerTitle.includes('show overlapping subproblems using fibonacci')) {
    return [
      { input: '5', expectedOutput: 'fib(0): 3\nfib(1): 5\nfib(2): 2\nfib(3): 1\nfib(4): 1', description: 'Repeated computations for fib(5)' },
      { input: '3', expectedOutput: 'fib(0): 1\nfib(1): 2\nfib(2): 1', description: 'Repeated computations for fib(3)' }
    ];
  }

  if (lowerTitle.includes('count repeated subproblems in recursion')) {
    return [
      { input: '5', expectedOutput: 'fib(0): 3\nfib(1): 5\nfib(2): 2\nfib(3): 1\nfib(4): 1', description: 'Repeated computations for fib(5)' },
      { input: '3', expectedOutput: 'fib(0): 1\nfib(1): 2\nfib(2): 1', description: 'Repeated computations for fib(3)' }
    ];
  }

  if (lowerTitle.includes('optimize recursive solution using dp')) {
    return [
      { input: '10', expectedOutput: '55\n109', description: 'Fibonacci(10) with computations saved' },
      { input: '5', expectedOutput: '5\n7', description: 'Fibonacci(5) with computations saved' }
    ];
  }

  // Medium Problems
  if (lowerTitle.includes('implement fibonacci using memoization')) {
    return [
      { input: '8', expectedOutput: '21', description: 'Fibonacci(8)' },
      { input: '0', expectedOutput: '0', description: 'Base case 0' },
      { input: '1', expectedOutput: '1', description: 'Base case 1' }
    ];
  }

  if (lowerTitle.includes('implement factorial using memoization')) {
    return [
      { input: '5', expectedOutput: '120', description: 'Factorial of 5' },
      { input: '0', expectedOutput: '1', description: 'Factorial of 0' },
      { input: '7', expectedOutput: '5040', description: 'Factorial of 7' }
    ];
  }

  if (lowerTitle.includes('store and reuse previously computed results')) {
    return [
      { input: '3\n5\n7\n10', expectedOutput: '5\n13\n55', description: 'Multiple Fibonacci computations' },
      { input: '2\n0\n1', expectedOutput: '0\n1', description: 'Base cases' }
    ];
  }

  if (lowerTitle.includes('solve a problem using top-down dp approach')) {
    return [
      { input: '6', expectedOutput: '8', description: 'Fibonacci(6)' },
      { input: '10', expectedOutput: '55', description: 'Fibonacci(10)' }
    ];
  }

  if (lowerTitle.includes('implement fibonacci using tabulation')) {
    return [
      { input: '9', expectedOutput: '34', description: 'Fibonacci(9)' },
      { input: '0', expectedOutput: '0', description: 'Base case 0' },
      { input: '1', expectedOutput: '1', description: 'Base case 1' }
    ];
  }

  if (lowerTitle.includes('solve a problem using bottom-up dp')) {
    return [
      { input: '7', expectedOutput: '13', description: 'Fibonacci(7)' },
      { input: '10', expectedOutput: '55', description: 'Fibonacci(10)' }
    ];
  }

  if (lowerTitle.includes('convert memoization solution into tabulation')) {
    return [
      { input: '8', expectedOutput: '21\n21', description: 'Both approaches for fib(8)' },
      { input: '5', expectedOutput: '5\n5', description: 'Both approaches for fib(5)' }
    ];
  }

  if (lowerTitle.includes('optimize space in tabulation approach')) {
    return [
      { input: '10', expectedOutput: '55', description: 'Fibonacci(10) with space optimization' },
      { input: '20', expectedOutput: '6765', description: 'Fibonacci(20) with space optimization' }
    ];
  }

  if (lowerTitle.includes('find nth fibonacci number using dp')) {
    return [
      { input: '9', expectedOutput: '34\n34', description: 'Both approaches for fib(9)' },
      { input: '5', expectedOutput: '5\n5', description: 'Both approaches for fib(5)' }
    ];
  }

  if (lowerTitle.includes('print fibonacci series using dp')) {
    return [
      { input: '7', expectedOutput: '0 1 1 2 3 5 8', description: 'First 7 Fibonacci numbers' },
      { input: '5', expectedOutput: '0 1 1 2 3', description: 'First 5 Fibonacci numbers' }
    ];
  }

  if (lowerTitle.includes('calculate fibonacci in o(n) time')) {
    return [
      { input: '10', expectedOutput: '55', description: 'Fibonacci(10) in O(n) time' },
      { input: '20', expectedOutput: '6765', description: 'Fibonacci(20) in O(n) time' }
    ];
  }

  if (lowerTitle.includes('find number of ways to climb stairs')) {
    return [
      { input: '4', expectedOutput: '5', description: 'Ways to climb 4 stairs' },
      { input: '2', expectedOutput: '2', description: 'Ways to climb 2 stairs' }
    ];
  }

  if (lowerTitle.includes('find number of ways with 1 or 2 steps')) {
    return [
      { input: '5', expectedOutput: '8', description: 'Ways to climb 5 stairs with 1 or 2 steps' },
      { input: '3', expectedOutput: '3', description: 'Ways to climb 3 stairs with 1 or 2 steps' }
    ];
  }

  // Hard Problems
  if (lowerTitle.includes('find number of ways with variable steps')) {
    return [
      { input: '4', expectedOutput: '7', description: 'Ways to climb 4 stairs with 1, 2, or 3 steps' },
      { input: '3', expectedOutput: '4', description: 'Ways to climb 3 stairs with 1, 2, or 3 steps' }
    ];
  }

  if (lowerTitle.includes('optimize space for climbing stairs problem')) {
    return [
      { input: '5', expectedOutput: '13', description: 'Ways to climb 5 stairs with space optimization' },
      { input: '10', expectedOutput: '274', description: 'Ways to climb 10 stairs with space optimization' }
    ];
  }

  if (lowerTitle.includes('solve 0/1 knapsack problem')) {
    return [
      { input: '3 50\n10 60\n20 100\n30 120', expectedOutput: '220', description: 'Basic knapsack problem' },
      { input: '2 3\n4 5\n5 6', expectedOutput: '6', description: 'Smaller knapsack problem' }
    ];
  }

  if (lowerTitle.includes('implement knapsack using memoization')) {
    return [
      { input: '3 50\n10 60\n20 100\n30 120', expectedOutput: '220', description: 'Knapsack with memoization' },
      { input: '2 3\n4 5\n5 6', expectedOutput: '6', description: 'Smaller knapsack with memoization' }
    ];
  }

  if (lowerTitle.includes('implement knapsack using tabulation')) {
    return [
      { input: '3 50\n10 60\n20 100\n30 120', expectedOutput: '220', description: 'Knapsack with tabulation' },
      { input: '2 3\n4 5\n5 6', expectedOutput: '6', description: 'Smaller knapsack with tabulation' }
    ];
  }

  if (lowerTitle.includes('find maximum value for given weight')) {
    return [
      { input: '4 7\n1 10\n3 40\n4 50\n5 70', expectedOutput: '90', description: 'Maximum value for weight 7' },
      { input: '3 50\n10 60\n20 100\n30 120', expectedOutput: '220', description: 'Maximum value for weight 50' }
    ];
  }

  if (lowerTitle.includes('print selected items in knapsack')) {
    return [
      { input: '3 50\n10 60\n20 100\n30 120', expectedOutput: '220\n2 3', description: 'Selected items for maximum value' },
      { input: '2 3\n4 5\n5 6', expectedOutput: '6\n2', description: 'Selected items for smaller case' }
    ];
  }

  if (lowerTitle.includes('check if subset with given sum exists')) {
    return [
      { input: '5 9\n3 34 4 12 5', expectedOutput: 'Yes', description: 'Subset exists' },
      { input: '3 30\n1 2 3', expectedOutput: 'No', description: 'No subset sums to 30' }
    ];
  }

  if (lowerTitle.includes('count subsets with given sum')) {
    return [
      { input: '5 9\n3 34 4 12 5', expectedOutput: '2', description: 'Two subsets sum to 9' },
      { input: '3 7\n2 3 5', expectedOutput: '1', description: 'One subset sums to 7' }
    ];
  }

  if (lowerTitle.includes('print all subsets with given sum')) {
    return [
      { input: '5 9\n3 34 4 12 5', expectedOutput: '4 5\n12 3 4', description: 'All subsets that sum to 9' },
      { input: '3 7\n2 3 5', expectedOutput: '2 5', description: 'One subset sums to 7' }
    ];
  }

  // Default test cases
  return [
    { input: '5', expectedOutput: '5', description: 'Sample input 1' },
    { input: '10', expectedOutput: '55', description: 'Sample input 2' }
  ];
};

// =============================================
// 3. Default Code Hints - Simplified for Monaco Editor
// =============================================

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase();
  const comment = language === 'python' ? '#' : '//';

  if (language === 'python') {
    // Easy Problems
    if (lowerTitle.includes('demonstrate dynamic programming concept')) {
      return `${comment} Use a loop to calculate the nth Fibonacci number iteratively, storing only the last two values for O(1) space.`;
    }

    if (lowerTitle.includes('identify overlapping subproblems')) {
      return `${comment} Use a dictionary to count how many times each Fibonacci number is computed in a recursive approach.`;
    }

    if (lowerTitle.includes('solve a problem using dynamic programming approach')) {
      return `${comment} Compare recursive and memoized Fibonacci: the recursive version recalculates values, while the memoized version stores results.`;
    }

    if (lowerTitle.includes('convert a recursive solution into dp')) {
      return `${comment} Convert the recursive Fibonacci function to use memoization by storing computed values in a dictionary.`;
    }

    if (lowerTitle.includes('show overlapping subproblems using fibonacci')) {
      return `${comment} Track how many times each Fibonacci number is computed in a recursive call to demonstrate overlapping subproblems.`;
    }

    if (lowerTitle.includes('count repeated subproblems in recursion')) {
      return `${comment} Use a dictionary to count repeated calls to the same Fibonacci number in a recursive solution.`;
    }

    if (lowerTitle.includes('optimize recursive solution using dp')) {
      return `${comment} Compare the number of calls in recursive vs. memoized Fibonacci to show the efficiency of DP.`;
    }

    // Medium Problems
    if (lowerTitle.includes('implement fibonacci using memoization')) {
      return `${comment} Use a dictionary to store computed Fibonacci numbers and avoid redundant calculations.`;
    }

    if (lowerTitle.includes('implement factorial using memoization')) {
      return `${comment} Use a dictionary to store computed factorial values and avoid redundant calculations.`;
    }

    if (lowerTitle.includes('store and reuse previously computed results')) {
      return `${comment} Use memoization to store Fibonacci results and answer multiple queries efficiently.`;
    }

    if (lowerTitle.includes('solve a problem using top-down dp approach')) {
      return `${comment} Use memoization (top-down DP) to store Fibonacci results and avoid redundant calculations.`;
    }

    if (lowerTitle.includes('implement fibonacci using tabulation')) {
      return `${comment} Use an array to store Fibonacci numbers from 0 to n (bottom-up DP).`;
    }

    if (lowerTitle.includes('solve a problem using bottom-up dp')) {
      return `${comment} Use an array to store Fibonacci numbers from 0 to n (bottom-up DP).`;
    }

    if (lowerTitle.includes('convert memoization solution into tabulation')) {
      return `${comment} Show both memoization (top-down) and tabulation (bottom-up) approaches for Fibonacci.`;
    }

    if (lowerTitle.includes('optimize space in tabulation approach')) {
      return `${comment} Use only two variables to store the last two Fibonacci numbers for O(1) space.`;
    }

    if (lowerTitle.includes('find nth fibonacci number using dp')) {
      return `${comment} Use both memoization and tabulation to find the nth Fibonacci number.`;
    }

    if (lowerTitle.includes('print fibonacci series using dp')) {
      return `${comment} Use tabulation to store all Fibonacci numbers up to n and print the series.`;
    }

    if (lowerTitle.includes('calculate fibonacci in o(n) time')) {
      return `${comment} Use two variables to compute the nth Fibonacci number in O(n) time and O(1) space.`;
    }

    if (lowerTitle.includes('find number of ways to climb stairs')) {
      return `${comment} Use DP to count the number of ways to climb n stairs, taking 1 or 2 steps at a time.`;
    }

    if (lowerTitle.includes('find number of ways with 1 or 2 steps')) {
      return `${comment} Use DP to count the number of ways to climb n stairs, taking 1 or 2 steps at a time.`;
    }

    // Hard Problems
    if (lowerTitle.includes('find number of ways with variable steps')) {
      return `${comment} Use DP to count the number of ways to climb n stairs, taking 1, 2, or 3 steps at a time.`;
    }

    if (lowerTitle.includes('optimize space for climbing stairs problem')) {
      return `${comment} Use three variables to store the last three values for O(1) space.`;
    }

    if (lowerTitle.includes('solve 0/1 knapsack problem')) {
      return `${comment} Use a 2D DP table to store the maximum value achievable for each weight and item.`;
    }

    if (lowerTitle.includes('implement knapsack using memoization')) {
      return `${comment} Use memoization to store the maximum value for each subproblem in the knapsack problem.`;
    }

    if (lowerTitle.includes('implement knapsack using tabulation')) {
      return `${comment} Use a 2D DP table to store the maximum value for each weight and item in the knapsack problem.`;
    }

    if (lowerTitle.includes('find maximum value for given weight')) {
      return `${comment} Use a 2D DP table to find the maximum value achievable for a given knapsack weight.`;
    }

    if (lowerTitle.includes('print selected items in knapsack')) {
      return `${comment} Use DP to find the maximum value, then backtrack to print the selected items.`;
    }

    if (lowerTitle.includes('check if subset with given sum exists')) {
      return `${comment} Use a 2D DP table to check if a subset of the array sums to the target.`;
    }

    if (lowerTitle.includes('count subsets with given sum')) {
      return `${comment} Use a 2D DP table to count the number of subsets that sum to the target.`;
    }

    if (lowerTitle.includes('print all subsets with given sum')) {
      return `${comment} Use DP to track all subsets that sum to the target, then print them.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems
    if (lowerTitle.includes('demonstrate dynamic programming concept')) {
      return `${comment} Use a loop to calculate the nth Fibonacci number iteratively, storing only the last two values for O(1) space.`;
    }

    if (lowerTitle.includes('identify overlapping subproblems')) {
      return `${comment} Use an object to count how many times each Fibonacci number is computed in a recursive approach.`;
    }

    if (lowerTitle.includes('solve a problem using dynamic programming approach')) {
      return `${comment} Compare recursive and memoized Fibonacci: the recursive version recalculates values, while the memoized version stores results.`;
    }

    if (lowerTitle.includes('convert a recursive solution into dp')) {
      return `${comment} Convert the recursive Fibonacci function to use memoization by storing computed values in an object.`;
    }

    if (lowerTitle.includes('show overlapping subproblems using fibonacci')) {
      return `${comment} Track how many times each Fibonacci number is computed in a recursive call to demonstrate overlapping subproblems.`;
    }

    if (lowerTitle.includes('count repeated subproblems in recursion')) {
      return `${comment} Use an object to count repeated calls to the same Fibonacci number in a recursive solution.`;
    }

    if (lowerTitle.includes('optimize recursive solution using dp')) {
      return `${comment} Compare the number of calls in recursive vs. memoized Fibonacci to show the efficiency of DP.`;
    }

    // Medium Problems
    if (lowerTitle.includes('implement fibonacci using memoization')) {
      return `${comment} Use an object to store computed Fibonacci numbers and avoid redundant calculations.`;
    }

    if (lowerTitle.includes('implement factorial using memoization')) {
      return `${comment} Use an object to store computed factorial values and avoid redundant calculations.`;
    }

    if (lowerTitle.includes('store and reuse previously computed results')) {
      return `${comment} Use memoization to store Fibonacci results and answer multiple queries efficiently.`;
    }

    if (lowerTitle.includes('solve a problem using top-down dp approach')) {
      return `${comment} Use memoization (top-down DP) to store Fibonacci results and avoid redundant calculations.`;
    }

    if (lowerTitle.includes('implement fibonacci using tabulation')) {
      return `${comment} Use an array to store Fibonacci numbers from 0 to n (bottom-up DP).`;
    }

    if (lowerTitle.includes('solve a problem using bottom-up dp')) {
      return `${comment} Use an array to store Fibonacci numbers from 0 to n (bottom-up DP).`;
    }

    if (lowerTitle.includes('convert memoization solution into tabulation')) {
      return `${comment} Show both memoization (top-down) and tabulation (bottom-up) approaches for Fibonacci.`;
    }

    if (lowerTitle.includes('optimize space in tabulation approach')) {
      return `${comment} Use only two variables to store the last two Fibonacci numbers for O(1) space.`;
    }

    if (lowerTitle.includes('find nth fibonacci number using dp')) {
      return `${comment} Use both memoization and tabulation to find the nth Fibonacci number.`;
    }

    if (lowerTitle.includes('print fibonacci series using dp')) {
      return `${comment} Use tabulation to store all Fibonacci numbers up to n and print the series.`;
    }

    if (lowerTitle.includes('calculate fibonacci in o(n) time')) {
      return `${comment} Use two variables to compute the nth Fibonacci number in O(n) time and O(1) space.`;
    }

    if (lowerTitle.includes('find number of ways to climb stairs')) {
      return `${comment} Use DP to count the number of ways to climb n stairs, taking 1 or 2 steps at a time.`;
    }

    if (lowerTitle.includes('find number of ways with 1 or 2 steps')) {
      return `${comment} Use DP to count the number of ways to climb n stairs, taking 1 or 2 steps at a time.`;
    }

    // Hard Problems
    if (lowerTitle.includes('find number of ways with variable steps')) {
      return `${comment} Use DP to count the number of ways to climb n stairs, taking 1, 2, or 3 steps at a time.`;
    }

    if (lowerTitle.includes('optimize space for climbing stairs problem')) {
      return `${comment} Use three variables to store the last three values for O(1) space.`;
    }

    if (lowerTitle.includes('solve 0/1 knapsack problem')) {
      return `${comment} Use a 2D DP table to store the maximum value achievable for each weight and item.`;
    }

    if (lowerTitle.includes('implement knapsack using memoization')) {
      return `${comment} Use memoization to store the maximum value for each subproblem in the knapsack problem.`;
    }

    if (lowerTitle.includes('implement knapsack using tabulation')) {
      return `${comment} Use a 2D DP table to store the maximum value for each weight and item in the knapsack problem.`;
    }

    if (lowerTitle.includes('find maximum value for given weight')) {
      return `${comment} Use a 2D DP table to find the maximum value achievable for a given knapsack weight.`;
    }

    if (lowerTitle.includes('print selected items in knapsack')) {
      return `${comment} Use DP to find the maximum value, then backtrack to print the selected items.`;
    }

    if (lowerTitle.includes('check if subset with given sum exists')) {
      return `${comment} Use a 2D DP table to check if a subset of the array sums to the target.`;
    }

    if (lowerTitle.includes('count subsets with given sum')) {
      return `${comment} Use a 2D DP table to count the number of subsets that sum to the target.`;
    }

    if (lowerTitle.includes('print all subsets with given sum')) {
      return `${comment} Use DP to track all subsets that sum to the target, then print them.`;
    }
  }

  return `${comment} Write your ${language} code here`;
};


// =============================================
// Exports
// =============================================

export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};
