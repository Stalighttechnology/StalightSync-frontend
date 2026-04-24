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
// 2. Problem Details
// =============================================

const getProblemDetails = (title: string): ProblemDetails => {
  const lowerTitle = title.toLowerCase();

  // Easy Problems
  if (lowerTitle.includes('print numbers from 1 to n using recursion')) {
    return {
      explanation: 'Write a program to print numbers from 1 to N using recursion. Create a recursive function that prints the current number and then calls itself with the next number until it reaches N.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print numbers from 1 to N.',
      sampleInput: '5',
      sampleOutput: '1\n2\n3\n4\n5'
    };
  }

  if (lowerTitle.includes('print numbers from n to 1 using recursion')) {
    return {
      explanation: 'Write a program to print numbers from N to 1 using recursion. Create a recursive function that prints the current number and then calls itself with the previous number until it reaches 1.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print numbers from N to 1.',
      sampleInput: '5',
      sampleOutput: '5\n4\n3\n2\n1'
    };
  }

  if (lowerTitle.includes('find the sum of first n natural numbers using recursion')) {
    return {
      explanation: 'Write a program to find the sum of first N natural numbers using recursion. The sum of first N natural numbers can be calculated as N + sum of first (N-1) numbers.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print the sum of first N natural numbers.',
      sampleInput: '5',
      sampleOutput: '15'
    };
  }

  if (lowerTitle.includes('print all even numbers from 1 to n using recursion')) {
    return {
      explanation: 'Write a program to print all even numbers from 1 to N using recursion. Traverse through numbers 1 to N and print only even numbers using a recursive approach.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print all even numbers from 1 to N.',
      sampleInput: '10',
      sampleOutput: '2\n4\n6\n8\n10'
    };
  }

  if (lowerTitle.includes('print all odd numbers from 1 to n using recursion')) {
    return {
      explanation: 'Write a program to print all odd numbers from 1 to N using recursion. Traverse through numbers 1 to N and print only odd numbers using a recursive approach.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print all odd numbers from 1 to N.',
      sampleInput: '10',
      sampleOutput: '1\n3\n5\n7\n9'
    };
  }

  if (lowerTitle.includes('calculate factorial using recursion')) {
    return {
      explanation: 'Write a program to calculate factorial of a number using recursion. Factorial of N is N * factorial(N-1), with base case factorial(0) = 1.',
      inputFormat: 'First line: N (a non-negative integer).',
      outputFormat: 'Print the factorial of N.',
      sampleInput: '5',
      sampleOutput: '120'
    };
  }

  if (lowerTitle.includes('calculate factorial using iteration')) {
    return {
      explanation: 'Write a program to calculate factorial of a number using iteration. Use a loop to multiply numbers from 1 to N.',
      inputFormat: 'First line: N (a non-negative integer).',
      outputFormat: 'Print the factorial of N.',
      sampleInput: '5',
      sampleOutput: '120'
    };
  }

  if (lowerTitle.includes('calculate fibonacci series using recursion')) {
    return {
      explanation: 'Write a program to print the first N terms of Fibonacci series using recursion. Each term is the sum of the two preceding terms, starting from 0 and 1.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print the first N terms of Fibonacci series, space-separated.',
      sampleInput: '5',
      sampleOutput: '0 1 1 2 3'
    };
  }

  if (lowerTitle.includes('calculate the fibonacci series using iteration')) {
    return {
      explanation: 'Write a program to print the first N terms of Fibonacci series using iteration. Initialize first two terms and use a loop to calculate subsequent terms.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print the first N terms of Fibonacci series, space-separated.',
      sampleInput: '5',
      sampleOutput: '0 1 1 2 3'
    };
  }

  if (lowerTitle.includes('count recursive calls in factorial')) {
    return {
     explanation: 'Write a program to calculate factorial using recursion and count how many recursive calls are made.',
     inputFormat: 'First line: N (a non-negative integer).',
     outputFormat: 'Print the factorial and the number of recursive calls.',
     sampleInput: '5',
     sampleOutput: 'Factorial: 120\nCalls: 5'
    };
  }

  if (lowerTitle.includes('calculate the factorial of a number with input validation')) {
    return {
      explanation: 'Write a program to calculate factorial with proper input validation. Handle negative numbers and other edge cases appropriately.',
      inputFormat: 'First line: N (an integer).',
      outputFormat: 'Print the factorial or an error message for invalid input.',
      sampleInput: '5',
      sampleOutput: '120'
    };
  }

  if (lowerTitle.includes('calculate factorial for multiple test cases')) {
    return {
      explanation: 'Write a program to calculate factorial for multiple test cases. Read the number of test cases, then for each test case read N and print its factorial.',
      inputFormat: 'First line: T (number of test cases). Next T lines: N (non-negative integers).',
      outputFormat: 'For each test case, print the factorial of N.',
      sampleInput: '3\n5\n0\n3',
      sampleOutput: '120\n1\n6'
    };
  }

  if (lowerTitle.includes('calculate factorial of a large number using recursion')) {
    return {
      explanation: 'Write a program to calculate factorial of a large number (up to 20) using recursion. Use appropriate data types to handle large numbers.',
      inputFormat: 'First line: N (a non-negative integer ≤ 20).',
      outputFormat: 'Print the factorial of N.',
      sampleInput: '20',
      sampleOutput: '2432902008176640000'
    };
  }

  if (lowerTitle.includes('find nth fibonacci number using recursion')) {
    return {
      explanation: 'Write a program to find the Nth Fibonacci number using recursion. The Nth Fibonacci number is the sum of (N-1)th and (N-2)th Fibonacci numbers.',
      inputFormat: 'First line: N (a non-negative integer).',
      outputFormat: 'Print the Nth Fibonacci number.',
      sampleInput: '6',
      sampleOutput: '8'
    };
  }

  if (lowerTitle.includes('print fibonacci series using recursion')) {
    return {
      explanation: 'Write a program to print Fibonacci series up to N terms using recursion. Generate the series by recursively calculating each term based on previous terms.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print the first N terms of Fibonacci series, space-separated.',
      sampleInput: '5',
      sampleOutput: '0 1 1 2 3'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('check whether a number is palindrome using recursion')) {
    return {
      explanation: 'Write a program to check if a number is a palindrome using recursion. Compare the first and last digits, then recursively check the remaining number.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print "Palindrome" or "Not Palindrome".',
      sampleInput: '12321',
      sampleOutput: 'Palindrome'
    };
  }

  if (lowerTitle.includes('reverse a number without using loops')) {
    return {
      explanation: 'Write a program to reverse a number using recursion without any loops. Extract the last digit in each recursive call and build the reversed number.',
      inputFormat: 'First line: N (a positive integer).',
      outputFormat: 'Print the reversed number.',
      sampleInput: '12345',
      sampleOutput: '54321'
    };
  }

  if (lowerTitle.includes('calculate power of a number using recursion')) {
    return {
      explanation: 'Write a program to calculate the power of a number (x^n) using recursion. Multiply x by the result of x^(n-1) recursively until n becomes 0.',
      inputFormat: 'First line: x n (base and exponent, both integers).',
      outputFormat: 'Print the result of x^n.',
      sampleInput: '2 5',
      sampleOutput: '32'
    };
  }

  if (lowerTitle.includes('calculate power using fast exponentiation')) {
    return {
      explanation: 'Write a program to calculate power using fast exponentiation with recursion. Use the property x^n = (x^(n/2))^2 when n is even to reduce the number of multiplications.',
      inputFormat: 'First line: x n (base and exponent, both integers).',
      outputFormat: 'Print the result of x^n.',
      sampleInput: '2 10',
      sampleOutput: '1024'
    };
  }

  if (lowerTitle.includes('calculate power for negative exponent using recursion')) {
    return {
      explanation: 'Write a program to calculate power for negative exponents using recursion. For negative exponents, take the reciprocal of the positive exponent result.',
      inputFormat: 'First line: x n (base and exponent, both integers, n can be negative).',
      outputFormat: 'Print the result of x^n (as a fraction if needed).',
      sampleInput: '2 -3',
      sampleOutput: '0.125'
    };
  }

  if (lowerTitle.includes('print a string using recursion')) {
    return {
      explanation: 'Write a program to print a string character by character using recursion. Print the first character, then recursively print the remaining substring.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print each character of the string on a new line.',
      sampleInput: 'Hello',
      sampleOutput: 'H\ne\nl\nl\no'
    };
  }

  if (lowerTitle.includes('reverse a string using recursion')) {
    return {
      explanation: 'Write a program to reverse a string using recursion. Take the last character and concatenate it with the reverse of the remaining string.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print the reversed string.',
      sampleInput: 'Hello',
      sampleOutput: 'olleH'
    };
  }

  if (lowerTitle.includes('check if a string is palindrome using recursion')) {
    return {
      explanation: 'Write a program to check if a string is a palindrome using recursion. Compare the first and last characters, then recursively check the substring without these characters.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print "Palindrome" or "Not Palindrome".',
      sampleInput: 'madam',
      sampleOutput: 'Palindrome'
    };
  }

  if (lowerTitle.includes('count vowels in a string using recursion')) {
    return {
      explanation: 'Write a program to count the number of vowels in a string using recursion. Check if the first character is a vowel, then recursively count vowels in the remaining string.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print the count of vowels in the string.',
      sampleInput: 'Hello World',
      sampleOutput: '3'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('remove a specific character from a string using recursion')) {
    return {
      explanation: 'Write a program to remove all occurrences of a specific character from a string using recursion. If the first character matches, skip it; otherwise include it and process the remaining string.',
      inputFormat: 'First line: a string. Second line: character to remove.',
      outputFormat: 'Print the string with the specified character removed.',
      sampleInput: 'hello world\no',
      sampleOutput: 'hell wrld'
    };
  }

  if (lowerTitle.includes('generate all permutations of a string')) {
    return {
      explanation: 'Write a program to generate all permutations of a string using recursion. For each character, place it at the first position and recursively generate permutations of the remaining characters.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print all permutations of the string, each on a new line.',
      sampleInput: 'abc',
      sampleOutput: 'abc\nacb\nbac\nbca\ncab\ncba'
    };
  }

  if (lowerTitle.includes('generate all subsets of a string')) {
    return {
      explanation: 'Write a program to generate all subsets of a string using recursion. For each character, decide whether to include it or not and recursively generate subsets of the remaining characters..',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print all subsets of the string, each on a new line. Print "EMPTY" for the empty subset.',
      sampleInput: 'abc',
      sampleOutput: 'EMPTY\na\nb\nc\nab\nac\nbc\nabc'
    };
  }

  if (lowerTitle.includes('solve n-queens problem')) {
    return {
      explanation: 'Write a program to solve the N-Queens problem using recursion and backtracking. Place queens one by one in different columns and use recursion to place queens in remaining rows.',
      inputFormat: 'First line: N (size of the board).',
      outputFormat: 'Print all possible solutions, with each solution represented as a list of queen positions.',
      sampleInput: '4',
      sampleOutput: '[1, 3, 0, 2]\n[2, 0, 3, 1]'
    };
  }

  if (lowerTitle.includes('generate all combinations of balanced parentheses')) {
    return {
      explanation: 'Write a program to generate all combinations of balanced parentheses for a given n using recursion. Add an opening parenthesis if possible, or a closing parenthesis if it maintains balance.',
      inputFormat: 'First line: n (number of pairs of parentheses).',
      outputFormat: 'Print all combinations of well-formed parentheses.',
      sampleInput: '3',
      sampleOutput: '((()))\n(()())\n(())()\n()(())\n()()()'
    };
  }

  if (lowerTitle.includes('solve maze paths using backtracking')) {
   return {
     explanation: 'Write a program to find all possible paths in a maze from start to end using recursion and backtracking. Explore all possible directions from the current position and backtrack when a path does not lead to the solution.',
     inputFormat: 'First line: rows columns. Next rows lines: maze representation (0 = path, 1 = wall). Last line: start_row start_col end_row end_col.',
     outputFormat: 'Print all possible paths from start to end. Each path should be printed on a new line with directions separated by commas.',
     sampleInput: '3 3\n0 0 0\n0 1 0\n0 0 0\n0 0 2 2',
     sampleOutput: 'Right, Right, Down, Down\nRight, Down, Right, Down\nDown, Right, Right, Down\nDown, Right, Down, Right'
    };
  }

  if (lowerTitle.includes('print recursion tree for factorial')) {
    return {
      explanation: 'Write a program to visualize the recursion tree for factorial calculation. Print the function calls and their return values to show how the recursion unfolds.',
      inputFormat: 'First line: N (a non-negative integer).',
      outputFormat: 'Print a visual representation of the recursion tree.',
      sampleInput: '4',
      sampleOutput: 'factorial(4)\n    factorial(3)\n        factorial(2)\n            factorial(1)\n            returns 1\n        returns 2\n    factorial(2)\n        factorial(1)\n        returns 1\n    returns 2\nreturns 24'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this recursion problem by writing efficient code that passes all test cases.',
    inputFormat: 'See sample input for format.',
    outputFormat: 'See sample output for format.',
    sampleInput: 'Sample input',
    sampleOutput: 'Sample output'
  };
};

// =============================================
// 3. Test Cases - 3-4 for each problem
// =============================================

const getTestCasesForProblem = (title: string): TestCase[] => {
  const lowerTitle = title.toLowerCase();

  // Easy Problems
  if (lowerTitle.includes('print numbers from 1 to n using recursion')) {
    return [
      { input: '5', expectedOutput: '1\n2\n3\n4\n5', description: 'Print numbers from 1 to 5' },
      { input: '3', expectedOutput: '1\n2\n3', description: 'Print numbers from 1 to 3' },
      { input: '1', expectedOutput: '1', description: 'Single number' },
      { input: '10', expectedOutput: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10', description: 'Print numbers from 1 to 10' }
    ];
  }

  if (lowerTitle.includes('print numbers from n to 1 using recursion')) {
    return [
      { input: '5', expectedOutput: '5\n4\n3\n2\n1', description: 'Print numbers from 5 to 1' },
      { input: '3', expectedOutput: '3\n2\n1', description: 'Print numbers from 3 to 1' },
      { input: '1', expectedOutput: '1', description: 'Single number' },
      { input: '7', expectedOutput: '7\n6\n5\n4\n3\n2\n1', description: 'Print numbers from 7 to 1' }
    ];
  }

  if (lowerTitle.includes('find the sum of first n natural numbers using recursion')) {
    return [
      { input: '5', expectedOutput: '15', description: 'Sum of first 5 natural numbers' },
      { input: '3', expectedOutput: '6', description: 'Sum of first 3 natural numbers' },
      { input: '1', expectedOutput: '1', description: 'Sum of first 1 natural number' },
      { input: '10', expectedOutput: '55', description: 'Sum of first 10 natural numbers' }
    ];
  }

  if (lowerTitle.includes('print all even numbers from 1 to n using recursion')) {
    return [
      { input: '10', expectedOutput: '2\n4\n6\n8\n10', description: 'Even numbers from 1 to 10' },
      { input: '5', expectedOutput: '2\n4', description: 'Even numbers from 1 to 5' },
      { input: '1', expectedOutput: '', description: 'No even numbers from 1 to 1' },
      { input: '12', expectedOutput: '2\n4\n6\n8\n10\n12', description: 'Even numbers from 1 to 12' }
    ];
  }

  if (lowerTitle.includes('print all odd numbers from 1 to n using recursion')) {
    return [
      { input: '10', expectedOutput: '1\n3\n5\n7\n9', description: 'Odd numbers from 1 to 10' },
      { input: '5', expectedOutput: '1\n3\n5', description: 'Odd numbers from 1 to 5' },
      { input: '1', expectedOutput: '1', description: 'Single odd number' },
      { input: '11', expectedOutput: '1\n3\n5\n7\n9\n11', description: 'Odd numbers from 1 to 11' }
    ];
  }

  if (lowerTitle.includes('calculate factorial using recursion')) {
    return [
      { input: '5', expectedOutput: '120', description: 'Factorial of 5' },
      { input: '0', expectedOutput: '1', description: 'Factorial of 0' },
      { input: '1', expectedOutput: '1', description: 'Factorial of 1' },
      { input: '7', expectedOutput: '5040', description: 'Factorial of 7' }
    ];
  }

  if (lowerTitle.includes('calculate factorial using iteration')) {
    return [
      { input: '5', expectedOutput: '120', description: 'Factorial of 5' },
      { input: '0', expectedOutput: '1', description: 'Factorial of 0' },
      { input: '1', expectedOutput: '1', description: 'Factorial of 1' },
      { input: '8', expectedOutput: '40320', description: 'Factorial of 8' }
    ];
  }

  if (lowerTitle.includes('calculate fibonacci series using recursion')) {
    return [
      { input: '5', expectedOutput: '0 1 1 2 3', description: 'First 5 Fibonacci numbers' },
      { input: '7', expectedOutput: '0 1 1 2 3 5 8', description: 'First 7 Fibonacci numbers' },
      { input: '1', expectedOutput: '0', description: 'First 1 Fibonacci number' },
      { input: '10', expectedOutput: '0 1 1 2 3 5 8 13 21 34', description: 'First 10 Fibonacci numbers' }
    ];
  }

  if (lowerTitle.includes('calculate the fibonacci series using iteration')) {
    return [
      { input: '5', expectedOutput: '0 1 1 2 3', description: 'First 5 Fibonacci numbers' },
      { input: '7', expectedOutput: '0 1 1 2 3 5 8', description: 'First 7 Fibonacci numbers' },
      { input: '1', expectedOutput: '0', description: 'First 1 Fibonacci number' },
      { input: '8', expectedOutput: '0 1 1 2 3 5 8 13', description: 'First 8 Fibonacci numbers' }
    ];
  }

  if (lowerTitle.includes('count recursive calls in factorial')) {
   return [
     { input: '5', expectedOutput: 'Factorial: 120\nCalls: 5', description: 'Basic factorial' },
     { input: '1', expectedOutput: 'Factorial: 1\nCalls: 1', description: 'Single call' },
     { input: '0', expectedOutput: 'Factorial: 1\nCalls: 1', description: 'Zero factorial' },
     { input: '4', expectedOutput: 'Factorial: 24\nCalls: 4', description: 'Smaller factorial' }
    ];
  }

  if (lowerTitle.includes('calculate the factorial of a number with input validation')) {
    return [
      { input: '5', expectedOutput: '120', description: 'Valid input' },
      { input: '-3', expectedOutput: 'Error: Negative number', description: 'Negative input' },
      { input: '0', expectedOutput: '1', description: 'Factorial of 0' },
      { input: '10', expectedOutput: '3628800', description: 'Factorial of 10' }
    ];
  }

  if (lowerTitle.includes('calculate factorial for multiple test cases')) {
    return [
      { input: '3\n5\n0\n3', expectedOutput: '120\n1\n6', description: 'Multiple test cases' },
      { input: '2\n7\n2', expectedOutput: '5040\n2', description: 'Two test cases' },
      { input: '4\n1\n5\n3\n8', expectedOutput: '1\n120\n6\n40320', description: 'Four test cases' }
    ];
  }

  if (lowerTitle.includes('calculate factorial of a large number using recursion')) {
    return [
      { input: '20', expectedOutput: '2432902008176640000', description: 'Factorial of 20' },
      { input: '10', expectedOutput: '3628800', description: 'Factorial of 10' },
      { input: '15', expectedOutput: '1307674368000', description: 'Factorial of 15' }
    ];
  }

  if (lowerTitle.includes('find nth fibonacci number using recursion')) {
    return [
      { input: '6', expectedOutput: '8', description: '6th Fibonacci number' },
      { input: '10', expectedOutput: '55', description: '10th Fibonacci number' },
      { input: '1', expectedOutput: '1', description: '1st Fibonacci number' },
      { input: '0', expectedOutput: '0', description: '0th Fibonacci number' }
    ];
  }

  if (lowerTitle.includes('print fibonacci series using recursion')) {
    return [
      { input: '5', expectedOutput: '0 1 1 2 3', description: 'First 5 Fibonacci numbers' },
      { input: '7', expectedOutput: '0 1 1 2 3 5 8', description: 'First 7 Fibonacci numbers' },
      { input: '1', expectedOutput: '0', description: 'First 1 Fibonacci number' },
      { input: '10', expectedOutput: '0 1 1 2 3 5 8 13 21 34', description: 'First 10 Fibonacci numbers' }
    ];
  }

  // Medium Problems
  if (lowerTitle.includes('check whether a number is palindrome using recursion')) {
    return [
      { input: '12321', expectedOutput: 'Palindrome', description: 'Palindrome number' },
      { input: '12345', expectedOutput: 'Not Palindrome', description: 'Non-palindrome number' },
      { input: '121', expectedOutput: 'Palindrome', description: 'Three-digit palindrome' },
      { input: '123', expectedOutput: 'Not Palindrome', description: 'Non-palindrome three-digit number' }
    ];
  }

  if (lowerTitle.includes('reverse a number without using loops')) {
    return [
      { input: '12345', expectedOutput: '54321', description: 'Reverse of 12345' },
      { input: '100', expectedOutput: '1', description: 'Reverse of 100' },
      { input: '5', expectedOutput: '5', description: 'Single digit number' },
      { input: '10000', expectedOutput: '1', description: 'Reverse of 10000' }
    ];
  }

  if (lowerTitle.includes('calculate power of a number using recursion')) {
    return [
      { input: '2 5', expectedOutput: '32', description: '2^5' },
      { input: '3 4', expectedOutput: '81', description: '3^4' },
      { input: '5 0', expectedOutput: '1', description: 'Any number to power 0' },
      { input: '10 3', expectedOutput: '1000', description: '10^3' }
    ];
  }

  if (lowerTitle.includes('calculate power using fast exponentiation')) {
    return [
      { input: '2 10', expectedOutput: '1024', description: '2^10 using fast exponentiation' },
      { input: '3 5', expectedOutput: '243', description: '3^5 using fast exponentiation' },
      { input: '5 3', expectedOutput: '125', description: '5^3 using fast exponentiation' },
      { input: '7 2', expectedOutput: '49', description: '7^2 using fast exponentiation' }
    ];
  }

  if (lowerTitle.includes('calculate power for negative exponent using recursion')) {
    return [
      { input: '2 -3', expectedOutput: '0.125', description: '2^-3' },
      { input: '5 -2', expectedOutput: '0.04', description: '5^-2' },
      { input: '10 -1', expectedOutput: '0.1', description: '10^-1' },
      { input: '3 -4', expectedOutput: '0.012345679012345678', description: '3^-4' }
    ];
  }

  if (lowerTitle.includes('print a string using recursion')) {
    return [
      { input: 'Hello', expectedOutput: 'H\ne\nl\nl\no', description: 'Print each character of "Hello"' },
      { input: 'ABC', expectedOutput: 'A\nB\nC', description: 'Print each character of "ABC"' },
      { input: 'A', expectedOutput: 'A', description: 'Single character' },
      { input: 'Recursion', expectedOutput: 'R\ne\nc\nu\nr\ns\ni\no\nn', description: 'Print each character of "Recursion"' }
    ];
  }

  if (lowerTitle.includes('reverse a string using recursion')) {
    return [
      { input: 'Hello', expectedOutput: 'olleH', description: 'Reverse of "Hello"' },
      { input: 'ABC', expectedOutput: 'CBA', description: 'Reverse of "ABC"' },
      { input: 'A', expectedOutput: 'A', description: 'Single character' },
      { input: 'Recursion', expectedOutput: 'noisruceR', description: 'Reverse of "Recursion"' }
    ];
  }

  if (lowerTitle.includes('check if a string is palindrome using recursion')) {
    return [
      { input: 'madam', expectedOutput: 'Palindrome', description: 'Palindrome string' },
      { input: 'hello', expectedOutput: 'Not Palindrome', description: 'Non-palindrome string' },
      { input: 'a', expectedOutput: 'Palindrome', description: 'Single character' },
      { input: 'racecar', expectedOutput: 'Palindrome', description: 'Palindrome with odd length' }
    ];
  }

  if (lowerTitle.includes('count vowels in a string using recursion')) {
    return [
      { input: 'Hello World', expectedOutput: '3', description: 'Vowels in "Hello World"' },
      { input: 'AEIOUaeiou', expectedOutput: '10', description: 'All vowels' },
      { input: 'xyz', expectedOutput: '0', description: 'No vowels' },
      { input: 'Programming', expectedOutput: '3', description: 'Vowels in "Programming"' }
    ];
  }

  // Hard Problems
  if (lowerTitle.includes('remove a specific character from a string using recursion')) {
    return [
      { input: 'hello world\no', expectedOutput: 'hell wrld', description: 'Remove all "o" characters' },
      { input: 'abcdef\na', expectedOutput: 'bcdef', description: 'Remove all "a" characters' },
      { input: 'mississippi\ni', expectedOutput: 'msssspp', description: 'Remove all "i" characters' },
      { input: 'recursion\nr', expectedOutput: 'ecusion', description: 'Remove all "r" characters' }
    ];
  }

  if (lowerTitle.includes('generate all permutations of a string')) {
    return [
      { input: 'abc', expectedOutput: 'abc\nacb\nbac\nbca\ncab\ncba', description: 'All permutations of "abc"' },
      { input: 'ab', expectedOutput: 'ab\nba', description: 'All permutations of "ab"' },
      { input: 'a', expectedOutput: 'a', description: 'Single character' }
    ];
  }

  if (lowerTitle.includes('generate all subsets of a string')) {
   return [
     { input: 'abc', expectedOutput: 'EMPTY\na\nb\nc\nab\nac\nbc\nabc', description: 'All subsets of "abc"' },
     { input: 'ab', expectedOutput: 'EMPTY\na\nb\nab', description: 'All subsets of "ab"' },
     { input: 'a', expectedOutput: 'EMPTY\na', description: 'All subsets of "a"' }
    ];
  }

  if (lowerTitle.includes('solve n-queens problem')) {
    return [
      { input: '4', expectedOutput: '[1, 3, 0, 2]\n[2, 0, 3, 1]', description: 'Solutions for 4-queens problem' },
      { input: '1', expectedOutput: '[0]', description: 'Solution for 1-queen problem' }
    ];
  }

  if (lowerTitle.includes('generate all combinations of balanced parentheses')) {
    return [
      { input: '3', expectedOutput: '((()))\n(()())\n(())()\n()(())\n()()()', description: 'All combinations of 3 pairs of parentheses' },
      { input: '2', expectedOutput: '(())\n()()', description: 'All combinations of 2 pairs of parentheses' },
      { input: '1', expectedOutput: '()', description: 'Single pair of parentheses' }
    ];
  }

 if (lowerTitle.includes('solve maze paths using backtracking')) {
   return [
     {
       input: '2 2\n0 0\n0 0\n0 0 1 1',
       expectedOutput: 'Right, Down\nDown, Right',
       description: 'Paths in 2x2 maze'
      },
     {
       input: '3 3\n0 0 0\n0 1 0\n0 0 0\n0 0 2 2',
       expectedOutput: 'Right, Right, Down, Down\nDown, Down, Right, Right',       
       description: 'Paths in 3x3 maze'
      }
    ];
  }

  if (lowerTitle.includes('print recursion tree for factorial')) {
    return [
      { input: '3', expectedOutput: 'factorial(3)\n    factorial(2)\n        factorial(1)\n        returns 1\n    returns 2\nreturns 6', description: 'Recursion tree for factorial(3)' },
      { input: '4', expectedOutput: 'factorial(4)\n    factorial(3)\n        factorial(2)\n            factorial(1)\n            returns 1\n        returns 2\n    factorial(2)\n        factorial(1)\n        returns 1\n    returns 2\nreturns 24', description: 'Recursion tree for factorial(4)' }
    ];
  }

  // Default test cases
  return [
    { input: '5', expectedOutput: '120', description: 'Sample factorial' },
    { input: '10', expectedOutput: '0 1 1 2 3 5 8 13 21 34', description: 'Sample Fibonacci series' }
  ];
};

// =============================================
// 4. Code Hints - Guiding rather than complete solutions
// =============================================

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase();
  const comment = language === 'python' ? '#' : '//';

  if (language === 'python') {
    // Easy Problems
    if (lowerTitle.includes('print numbers from 1 to n using recursion')) {
      return `${comment} Call the function with n-1 first, then print n.`;
    }

    if (lowerTitle.includes('print numbers from n to 1 using recursion')) {
      return `${comment} Print n first, then call the function with n-1.`;
    }

    if (lowerTitle.includes('find the sum of first n natural numbers using recursion')) {
      return `${comment} Return n + sum of first (n-1) numbers.`;
    }

    if (lowerTitle.includes('print all even numbers from 1 to n using recursion')) {
      return `${comment} Call function with n-1 first, then print n if it's even.`;
    }

    if (lowerTitle.includes('print all odd numbers from 1 to n using recursion')) {
      return `${comment} Call function with n-1 first, then print n if it's odd.`;
    }

    if (lowerTitle.includes('calculate factorial using recursion')) {
      return `${comment} Return n * factorial(n-1) with base case factorial(0) = 1.`;
    }

    if (lowerTitle.includes('calculate factorial using iteration')) {
      return `${comment} Use a loop to multiply numbers from 1 to n.`;
    }

    if (lowerTitle.includes('calculate fibonacci series using recursion')) {
      return `${comment} Each term is the sum of the two preceding terms.`;
    }

    if (lowerTitle.includes('calculate the fibonacci series using iteration')) {
      return `${comment} Use a loop to generate terms where each is the sum of previous two.`;
    }

    if (lowerTitle.includes('count recursive calls in factorial')) {
      return `${comment} Use a global or reference variable to count how many times the recursive function is called while computing factorial.`;
    }

    if (lowerTitle.includes('calculate the factorial of a number with input validation')) {
      return `${comment} Check for negative input before calculating factorial.`;
    }

    if (lowerTitle.includes('calculate factorial for multiple test cases')) {
      return `${comment} Read number of test cases, then process each case in a loop.`;
    }

    if (lowerTitle.includes('calculate factorial of a large number using recursion')) {
      return `${comment} Python handles big integers automatically for factorial calculations.`;
    }

    if (lowerTitle.includes('find nth fibonacci number using recursion')) {
      return `${comment} Base cases are 0 and 1, otherwise return fib(n-1) + fib(n-2).`;
    }

    if (lowerTitle.includes('print fibonacci series using recursion')) {
      return `${comment} Track current and next values while building the series.`;
    }

    // Medium Problems
    if (lowerTitle.includes('check whether a number is palindrome using recursion')) {
      return `${comment} Compare first and last digits, then check remaining number.`;
    }

    if (lowerTitle.includes('reverse a number without using loops')) {
      return `${comment} Extract last digit and build reversed number through recursion.`;
    }

    if (lowerTitle.includes('calculate power of a number using recursion')) {
      return `${comment} Return base * power(base, exponent-1) with base case power(_,0) = 1.`;
    }

    if (lowerTitle.includes('calculate power using fast exponentiation')) {
      return `${comment} For even exponents, return power(base, exponent/2) squared.`;
    }

    if (lowerTitle.includes('calculate power for negative exponent using recursion')) {
      return `${comment} For negative exponents, return 1/power(base, -exponent).`;
    }

    if (lowerTitle.includes('print a string using recursion')) {
      return `${comment} Print first character, then process remaining substring.`;
    }

    if (lowerTitle.includes('reverse a string using recursion')) {
      return `${comment} Return last character + reverse of remaining string.`;
    }

    if (lowerTitle.includes('check if a string is palindrome using recursion')) {
      return `${comment} Compare first and last characters, then check middle substring.`;
    }

    if (lowerTitle.includes('count vowels in a string using recursion')) {
      return `${comment} Check if first character is vowel, then count in remaining string.`;
    }

    // Hard Problems
    if (lowerTitle.includes('remove a specific character from a string using recursion')) {
      return `${comment} Skip matching characters while building result from remaining characters.`;
    }

    if (lowerTitle.includes('generate all permutations of a string')) {
      return `${comment} Fix each character and permute remaining characters recursively.`;
    }

    if (lowerTitle.includes('generate all subsets of a string')) {
      return `${comment} For each character, choose to include or exclude it in subsets.`;
    }

    if (lowerTitle.includes('solve n-queens problem')) {
      return `${comment} Place queens row by row, checking for column and diagonal conflicts.`;
    }

    if (lowerTitle.includes('generate all combinations of balanced parentheses')) {
      return `${comment} Add '(' when possible or ')' when balanced.`;
    }

    if (lowerTitle.includes('solve maze paths using backtracking')) {
      return `${comment} Explore all directions while marking visited positions to avoid cycles.`;
    }

    if (lowerTitle.includes('print recursion tree for factorial')) {
      return `${comment} Show each function call and return value with proper indentation.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems
    if (lowerTitle.includes('print numbers from 1 to n using recursion')) {
      return `${comment} Call the function with n-1 first, then console.log(n).`;
    }

    if (lowerTitle.includes('print numbers from n to 1 using recursion')) {
      return `${comment} console.log(n) first, then call the function with n-1.`;
    }

    if (lowerTitle.includes('find the sum of first n natural numbers using recursion')) {
      return `${comment} Return n + sum of first (n-1) numbers.`;
    }

    if (lowerTitle.includes('print all even numbers from 1 to n using recursion')) {
      return `${comment} Call function with n-1 first, then log n if it's even.`;
    }

    if (lowerTitle.includes('print all odd numbers from 1 to n using recursion')) {
      return `${comment} Call function with n-1 first, then log n if it's odd.`;
    }

    if (lowerTitle.includes('calculate factorial using recursion')) {
      return `${comment} Return n * factorial(n-1) with base case factorial(0) = 1.`;
    }

    if (lowerTitle.includes('calculate factorial using iteration')) {
      return `${comment} Use a for loop to multiply numbers from 1 to n.`;
    }

    if (lowerTitle.includes('calculate fibonacci series using recursion')) {
      return `${comment} Each term is the sum of the two preceding terms.`;
    }

    if (lowerTitle.includes('calculate the fibonacci series using iteration')) {
      return `${comment} Use a loop to generate terms where each is the sum of previous two.`;
    }

    if (lowerTitle.includes('compare time complexity of recursive and iterative factorial')) {
      return `${comment} Use process.hrtime() to measure execution time of both approaches.`;
    }

    if (lowerTitle.includes('calculate the factorial of a number with input validation')) {
      return `${comment} Check for negative input before calculating factorial.`;
    }

    if (lowerTitle.includes('calculate factorial for multiple test cases')) {
      return `${comment} Read number of test cases, then process each case in a loop.`;
    }

    if (lowerTitle.includes('calculate factorial of a large number using recursion')) {
      return `${comment} Use BigInt for handling large integer results.`;
    }

    if (lowerTitle.includes('find nth fibonacci number using recursion')) {
      return `${comment} Base cases are 0 and 1, otherwise return fib(n-1) + fib(n-2).`;
    }

    if (lowerTitle.includes('print fibonacci series using recursion')) {
      return `${comment} Track current and next values while building the series.`;
    }

    // Medium Problems
    if (lowerTitle.includes('check whether a number is palindrome using recursion')) {
      return `${comment} Compare first and last digits, then check remaining number.`;
    }

    if (lowerTitle.includes('reverse a number without using loops')) {
      return `${comment} Extract last digit and build reversed number through recursion.`;
    }

    if (lowerTitle.includes('calculate power of a number using recursion')) {
      return `${comment} Return base * power(base, exponent-1) with base case power(_,0) = 1.`;
    }

    if (lowerTitle.includes('calculate power using fast exponentiation')) {
      return `${comment} For even exponents, return power(base, exponent/2) squared.`;
    }

    if (lowerTitle.includes('calculate power for negative exponent using recursion')) {
      return `${comment} For negative exponents, return 1/power(base, -exponent).`;
    }

    if (lowerTitle.includes('print a string using recursion')) {
      return `${comment} Print first character, then process remaining substring.`;
    }

    if (lowerTitle.includes('reverse a string using recursion')) {
      return `${comment} Return last character + reverse of remaining string.`;
    }

    if (lowerTitle.includes('check if a string is palindrome using recursion')) {
      return `${comment} Compare first and last characters, then check middle substring.`;
    }

    if (lowerTitle.includes('count vowels in a string using recursion')) {
      return `${comment} Check if first character is vowel, then count in remaining string.`;
    }

    // Hard Problems
    if (lowerTitle.includes('remove a specific character from a string using recursion')) {
      return `${comment} Skip matching characters while building result from remaining characters.`;
    }

    if (lowerTitle.includes('generate all permutations of a string')) {
      return `${comment} Fix each character and permute remaining characters recursively.`;
    }

    if (lowerTitle.includes('generate all subsets of a string')) {
      return `${comment} For each character, choose to include or exclude it in subsets.`;
    }

    if (lowerTitle.includes('solve n-queens problem')) {
      return `${comment} Place queens row by row, checking for column and diagonal conflicts.`;
    }

    if (lowerTitle.includes('generate all combinations of balanced parentheses')) {
      return `${comment} Add '(' when possible or ')' when balanced.`;
    }

    if (lowerTitle.includes('solve maze paths using backtracking')) {
       return `${comment} Use recursion and backtracking. From the current cell explore Right, Down, Left, and Up directions while marking visited cells to avoid cycles.`;
      }

    if (lowerTitle.includes('print recursion tree for factorial')) {
      return `${comment} Show each function call and return value with proper indentation.`;
    }
  }

  // Default fallback
  return `${comment} Break the problem into smaller subproblems and solve recursively.`;
};



// =============================================
// Exports
// =============================================

export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};
