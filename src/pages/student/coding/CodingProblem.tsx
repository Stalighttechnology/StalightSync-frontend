'use client'

import React, { useState, useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import SubmissionSuccessPopup from '@/features/dashboard/components/SubmissionSuccessPopup'
import { authenticatedFetch, createProblemSubmission, executeCode, fetchProblemSubmissions, type SupportedExecutionLanguage } from '@/lib/api'
import { problemsData } from '@/lib/problems-data'

// Import topic handlers
import * as conditionalLoops from './conditionalandloops'
import * as arrays from './array'
import * as strings from './strings'
import * as dp from './dp'
import * as graphs from './graphs'
import * as trees from './tree'
import * as recursion from './recursion'
import * as searching from './searching'
import * as sorting from './sorting'
import * as linkedLists from './linkedlist'
import * as stack from './stack'
import * as queue from './quese'
import * as hashing from './hashing' 
import * as heap from './heap'  

// Topic handler map - extend this as you add more topic files
const topicHandlers: Record<string, any> = {
  'conditional-statements-loops': conditionalLoops,
  'arrays': arrays,
  'string': strings,
  'dynamic-programming': dp,
  'graphs': graphs,
  'trees': trees,
  'recursion': recursion,
  'searching': searching,
  'sorting': sorting,
  'linked-list': linkedLists,
  'stack': stack,
  'queue': queue,
  'hashing': hashing,
  'heap': heap

  // Add more topics here as you create their files:
};

interface TestCase {
  input: string
  expectedOutput: string
  description: string
}

interface Problem {
  id: number
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  solved: boolean
}

function normalizeTokens(output: string): string[] {
  return output
    .replace(/\r/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .sort()
}

function judge(userOutput: string, expectedOutput: string): boolean {
  const userTokens = normalizeTokens(userOutput)
  const expectedTokens = normalizeTokens(expectedOutput)

  if (userTokens.length !== expectedTokens.length) return false

  for (let i = 0; i < userTokens.length; i++) {
    if (userTokens[i] !== expectedTokens[i]) return false
  }

  return true
}

const getTestCasesForProblem = (_title: string): TestCase[] => {
  return []
}

const getProblemDetails = (title: string) => {
  const lowerTitle = title.toLowerCase()

  // Recursion
  if (lowerTitle.includes('calculate factorial using recursion')) {
    return {
      explanation: 'Write a program that reads n and calculates factorial using recursion.',
      inputFormat: 'A single integer n.',
      outputFormat: 'Print the factorial.',
      sampleInput: '5',
      sampleOutput: '120'
    }
  }

  if (lowerTitle.includes('generate fibonacci series using recursion')) {
    return {
      explanation: 'Write a program that reads n and prints first n Fibonacci numbers using recursion.',
      inputFormat: 'A single integer n.',
      outputFormat: 'Print Fibonacci numbers separated by spaces.',
      sampleInput: '5',
      sampleOutput: '0 1 1 2 3'
    }
  }


  if (lowerTitle.includes('check if a string is palindrome')) {
    return [
      { input: 'radar', expectedOutput: 'Palindrome', description: 'Palindrome' },
      { input: 'hello', expectedOutput: 'Not Palindrome', description: 'Not palindrome' }
    ];
  }

  if (lowerTitle.includes('count vowels and consonants in a string')) {
    return [
      { input: 'hello', expectedOutput: 'Vowels: 2, Consonants: 3', description: 'Hello' },
      { input: 'world', expectedOutput: 'Vowels: 1, Consonants: 4', description: 'World' },
      { input: 'aeiou', expectedOutput: 'Vowels: 5, Consonants: 0', description: 'All vowels' },
      { input: 'hello', expectedOutput: 'h:1 e:1 l:2 o:1', description: 'Hello frequencies' },
      { input: 'aabbcc', expectedOutput: 'a:2 b:2 c:2', description: 'Repeated chars' },
      { input: 'abc', expectedOutput: 'a:1 b:1 c:1', description: 'Unique chars' },
      { input: 'aaa', expectedOutput: 'a:3', description: 'Same char repeated' }
    ]
  }

  if (lowerTitle.includes('remove all whitespaces from a string')) {
    return [
      { input: 'hello world', expectedOutput: 'helloworld', description: 'Remove spaces' },
      { input: 'a b c', expectedOutput: 'abc', description: 'Multiple spaces' },
      { input: 'no spaces', expectedOutput: 'nospaces', description: 'No spaces' },
      { input: '  leading', expectedOutput: 'leading', description: 'Leading spaces' }
    ]
  }

  if (lowerTitle.includes('toggle case of each character in a string')) {
    return [
      { input: 'Hello', expectedOutput: 'hELLO', description: 'Toggle Hello' },
      { input: 'WORLD', expectedOutput: 'world', description: 'Upper to lower' },
      { input: 'python', expectedOutput: 'PYTHON', description: 'Lower to upper' },
      { input: 'AbCd', expectedOutput: 'aBcD', description: 'Mixed case' }
    ]
  }

  if (lowerTitle.includes('find the first non-repeating character in a string')) {
    return [
      { input: 'swiss', expectedOutput: 'w', description: 'First non-repeating' },
      { input: 'aabbcc', expectedOutput: 'No non-repeating character', description: 'All repeating' },
      { input: 'abc', expectedOutput: 'a', description: 'All unique' },
      { input: 'aabbc', expectedOutput: 'c', description: 'Last char unique' }
    ]
  }

  if (lowerTitle.includes('check if two strings are anagrams')) {
    return [
      { input: 'listen silent', expectedOutput: 'Anagram', description: 'Anagram pair' },
      { input: 'hello world', expectedOutput: 'Not Anagram', description: 'Not anagram' },
      { input: 'abc cba', expectedOutput: 'Anagram', description: 'Reverse anagram' },
      { input: 'test tset', expectedOutput: 'Anagram', description: 'Test anagram' }
    ]
  }

  if (lowerTitle.includes('find the longest common prefix in an array of strings')) {
    return [
      { input: '3\nflower\nflow\nflight', expectedOutput: 'fl', description: 'Common prefix fl' },
      { input: '2\nabc\nabd', expectedOutput: 'ab', description: 'Common prefix ab' },
      { input: '2\nabc\nxyz', expectedOutput: '', description: 'No common prefix' },
      { input: '1\nhello', expectedOutput: 'hello', description: 'Single string' }
    ]
  }

  if (lowerTitle.includes('implement string compression')) {
    return [
      { input: 'aaabbbcc', expectedOutput: 'a3b3c2', description: 'Compress repeated chars' },
      { input: 'abc', expectedOutput: 'a1b1c1', description: 'No repeats' },
      { input: 'aaa', expectedOutput: 'a3', description: 'All same' },
      { input: 'aabb', expectedOutput: 'a2b2', description: 'Two pairs' }
    ]
  }

  if (lowerTitle.includes('check if a string contains only digits')) {
    return [
      { input: '12345', expectedOutput: 'Digits only', description: 'Only digits' },
      { input: '123abc', expectedOutput: 'Contains non-digits', description: 'Mixed' },
      { input: 'abc', expectedOutput: 'Contains non-digits', description: 'Only letters' },
      { input: '123 456', expectedOutput: 'Contains non-digits', description: 'Digits with space' }
    ]
  }

  if (lowerTitle.includes('convert string to uppercase')) {
    return [
      { input: 'hello', expectedOutput: 'HELLO', description: 'Lower to upper' },
      { input: 'WORLD', expectedOutput: 'WORLD', description: 'Already upper' },
      { input: 'Hello', expectedOutput: 'HELLO', description: 'Mixed to upper' },
      { input: '123', expectedOutput: '123', description: 'Numbers unchanged' }
    ]
  }

  if (lowerTitle.includes('convert string to lowercase')) {
    return [
      { input: 'HELLO', expectedOutput: 'hello', description: 'Upper to lower' },
      { input: 'world', expectedOutput: 'world', description: 'Already lower' },
      { input: 'Hello', expectedOutput: 'hello', description: 'Mixed to lower' },
      { input: '123', expectedOutput: '123', description: 'Numbers unchanged' }
    ]
  }

  if (lowerTitle.includes('find the substring in a string')) {
    return [
      { input: 'hello world\nworld', expectedOutput: '6', description: 'Find world' },
      { input: 'abcabc\nabc', expectedOutput: '0', description: 'Find at start' },
      { input: 'hello\nxyz', expectedOutput: '-1', description: 'Not found' },
      { input: 'test\ntest', expectedOutput: '0', description: 'Find whole string' }
    ]
  }

  if (lowerTitle.includes('replace a substring in a string')) {
    return [
      { input: 'hello world\nworld\nuniverse', expectedOutput: 'hello universe', description: 'Replace world' },
      { input: 'abcabc\nabc\nxyz', expectedOutput: 'xyzxyz', description: 'Replace abc' },
      { input: 'hello\nxyz\nabc', expectedOutput: 'hello', description: 'No match' },
      { input: 'aaa\na\nb', expectedOutput: 'bbb', description: 'Replace single char' }
    ]
  }

  if (lowerTitle.includes('count the number of words in a string')) {
    return [
      { input: 'hello world from python', expectedOutput: '4', description: 'Four words' },
      { input: 'hello', expectedOutput: '1', description: 'One word' },
      { input: 'a b c d e', expectedOutput: '5', description: 'Five words' },
      { input: '', expectedOutput: '0', description: 'Empty string' }
    ]
  }

  if (lowerTitle.includes('remove duplicate characters from a string')) {
    return [
      { input: 'hello', expectedOutput: 'helo', description: 'Remove duplicates' },
      { input: 'aabbcc', expectedOutput: 'abc', description: 'All duplicates' },
      { input: 'abc', expectedOutput: 'abc', description: 'No duplicates' },
      { input: 'aaa', expectedOutput: 'a', description: 'All same' }
    ]
  }

  if (lowerTitle.includes('check if a string is a valid email address')) {
    return [
      { input: 'user@example.com', expectedOutput: 'Valid', description: 'Valid email' },
      { input: 'invalid-email', expectedOutput: 'Invalid', description: 'Invalid email' },
      { input: 'test@domain.org', expectedOutput: 'Valid', description: 'Another valid' },
      { input: 'no-at-sign.com', expectedOutput: 'Invalid', description: 'Missing @' }
    ]
  }

  if (lowerTitle.includes('implement string permutation')) {
    return [
      { input: 'abc', expectedOutput: 'abc acb bac bca cab cba', description: 'Permutations of abc' },
      { input: 'ab', expectedOutput: 'ab ba', description: 'Permutations of ab' },
      { input: 'a', expectedOutput: 'a', description: 'Single char' },
      { input: 'xy', expectedOutput: 'xy yx', description: 'Permutations of xy' }
    ]
  }

  if (lowerTitle.includes('find all permutations of a string')) {
    return [
      { input: 'abc', expectedOutput: 'abc acb bac bca cab cba', description: 'All permutations' },
      { input: 'ab', expectedOutput: 'ab ba', description: 'Two permutations' },
      { input: 'a', expectedOutput: 'a', description: 'One permutation' },
      { input: 'xy', expectedOutput: 'xy yx', description: 'XY permutations' }
    ]
  }

  if (lowerTitle.includes('implement rabin-karp algorithm for string matching')) {
    return [
      { input: 'ababcababc\nabc', expectedOutput: '0 5 8', description: 'Multiple occurrences' },
      { input: 'hello\nll', expectedOutput: '2', description: 'Single occurrence' },
      { input: 'abc\nxyz', expectedOutput: '', description: 'No occurrence' },
      { input: 'aaa\naa', expectedOutput: '0 1', description: 'Overlapping' }
    ]
  }

  if (lowerTitle.includes('implement kmp algorithm for string matching')) {
    return [
      { input: 'ababcababc\nabc', expectedOutput: '0 5 8', description: 'KMP multiple matches' },
      { input: 'hello\nll', expectedOutput: '2', description: 'KMP single match' },
      { input: 'abc\nxyz', expectedOutput: '', description: 'KMP no match' },
      { input: 'aaa\naa', expectedOutput: '0 1', description: 'KMP overlapping' }
    ]
  }

  if (lowerTitle.includes('find the longest palindromic substring')) {
    return [
      { input: 'babad', expectedOutput: 'bab', description: 'Longest palindrome' },
      { input: 'cbbd', expectedOutput: 'bb', description: 'Even length' },
      { input: 'a', expectedOutput: 'a', description: 'Single char' },
      { input: 'ac', expectedOutput: 'a', description: 'No palindrome' }
    ]
  }

  if (lowerTitle.includes('implement string to integer conversion')) {
    return [
      { input: '123', expectedOutput: '123', description: 'Positive number' },
      { input: '-456', expectedOutput: '-456', description: 'Negative number' },
      { input: '0', expectedOutput: '0', description: 'Zero' },
      { input: '  789  ', expectedOutput: '789', description: 'With spaces' }
    ]
  }

  if (lowerTitle.includes('implement integer to string conversion')) {
    return [
      { input: '123', expectedOutput: '123', description: 'Positive' },
      { input: '-456', expectedOutput: '-456', description: 'Negative' },
      { input: '0', expectedOutput: '0', description: 'Zero' },
      { input: '789', expectedOutput: '789', description: 'Another number' }
    ]
  }

  if (lowerTitle.includes('find the edit distance between two strings')) {
    return [
      { input: 'kitten sitting', expectedOutput: '3', description: 'Edit distance 3' },
      { input: 'abc abc', expectedOutput: '0', description: 'Same strings' },
      { input: 'a b', expectedOutput: '1', description: 'Single change' },
      { input: 'abc xyz', expectedOutput: '3', description: 'All different' }
    ]
  }

  // Arrays
  // Arrays
  if (lowerTitle.includes('check whether a number is divisible by 5 and 11')) {
    return [
      { input: '55', expectedOutput: 'Divisible', description: 'Divisible by both' },
      { input: '5', expectedOutput: 'Not Divisible', description: 'Only divisible by 5' },
      { input: '11', expectedOutput: 'Not Divisible', description: 'Only divisible by 11' },
      { input: '22', expectedOutput: 'Not Divisible', description: 'Not divisible by either' }
    ]
  }

  // Problem 7: Calculate grade based on marks
  if (lowerTitle.includes('calculate grade based on marks')) {
    return [
      { input: '95', expectedOutput: 'A', description: 'Grade A' },
      { input: '85', expectedOutput: 'B', description: 'Grade B' },
      { input: '75', expectedOutput: 'C', description: 'Grade C' },
      { input: '65', expectedOutput: 'D', description: 'Grade D' },
      { input: '45', expectedOutput: 'F', description: 'Grade F' }
    ]
  }

  // Problem 8: Calculate electricity bill based on units consumed
  if (lowerTitle.includes('calculate electricity bill')) {
    return [
      { input: '50', expectedOutput: '30.00', description: '50 units' },
      { input: '100', expectedOutput: '82.50', description: '100 units' },
      { input: '200', expectedOutput: '220.00', description: '200 units' },
      { input: '300', expectedOutput: '390.00', description: '300 units' }
    ]
  }

  // Problem 9: Find roots of a quadratic equation
  if (lowerTitle.includes('find roots of a quadratic equation')) {
    return [
      { input: '1 -3 2', expectedOutput: 'Roots are real and different: 2.00, 1.00', description: 'Real and different roots' },
      { input: '1 -2 1', expectedOutput: 'Roots are real and same: 1.00', description: 'Real and same roots' },
      { input: '1 2 3', expectedOutput: 'Roots are complex: -1.00 ± 1.41i', description: 'Complex roots' }
    ]
  }

  // Problem 10: Create a simple calculator using switch
  if (lowerTitle.includes('simple calculator using switch')) {
    return [
      { input: '5\n3\n+', expectedOutput: '8.0', description: 'Addition' },
      { input: '10\n4\n-', expectedOutput: '6.0', description: 'Subtraction' },
      { input: '3\n4\n*', expectedOutput: '12.0', description: 'Multiplication' },
      { input: '8\n2\n/', expectedOutput: '4.0', description: 'Division' }
    ]
  }

  // Problem 11: Display day of the week using switch
  if (lowerTitle.includes('display day of the week using switch')) {
    return [
      { input: '1', expectedOutput: 'Monday', description: 'Day 1' },
      { input: '5', expectedOutput: 'Friday', description: 'Day 5' },
      { input: '7', expectedOutput: 'Sunday', description: 'Day 7' },
      { input: '8', expectedOutput: 'Invalid day', description: 'Invalid day' }
    ]
  }

  // Problem 12: Display month name using switch
  if (lowerTitle.includes('display month name using switch')) {
    return [
      { input: '1', expectedOutput: 'January', description: 'Month 1' },
      { input: '6', expectedOutput: 'June', description: 'Month 6' },
      { input: '12', expectedOutput: 'December', description: 'Month 12' },
      { input: '13', expectedOutput: 'Invalid month', description: 'Invalid month' }
    ]
  }

  // Problem 13: Implement menu-driven program using switch
  if (lowerTitle.includes('menu-driven program using switch')) {
    return [
      { input: '1\n5\n3', expectedOutput: 'Result: 8.0', description: 'Addition operation' },
      { input: '2\n10\n4', expectedOutput: 'Result: 6.0', description: 'Subtraction operation' },
      { input: '5', expectedOutput: 'Exiting...', description: 'Exit option' }
    ]
  }

  // Problem 14: Print numbers from 1 to N
  if (lowerTitle.includes('print numbers from 1 to n')) {
    return [
      { input: '5', expectedOutput: '1 2 3 4 5', description: 'N = 5' },
      { input: '3', expectedOutput: '1 2 3', description: 'N = 3' },
      { input: '1', expectedOutput: '1', description: 'N = 1' }
    ]
  }

  // Problem 15: Print even numbers between 1 and N
  if (lowerTitle.includes('print even numbers between 1 and n')) {
    return [
      { input: '10', expectedOutput: '2 4 6 8 10', description: 'N = 10' },
      { input: '5', expectedOutput: '2 4', description: 'N = 5' },
      { input: '1', expectedOutput: '', description: 'N = 1 (no even numbers)' }
    ]
  }

  // Problem 16: Print multiplication table of a number
  if (lowerTitle.includes('print multiplication table')) {
    return [
      { input: '5', expectedOutput: '5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25\n5 x 6 = 30\n5 x 7 = 35\n5 x 8 = 40\n5 x 9 = 45\n5 x 10 = 50', description: 'Table of 5' },
      { input: '2', expectedOutput: '2 x 1 = 2\n2 x 2 = 4\n2 x 3 = 6\n2 x 4 = 8\n2 x 5 = 10\n2 x 6 = 12\n2 x 7 = 14\n2 x 8 = 16\n2 x 9 = 18\n2 x 10 = 20', description: 'Table of 2' }
    ]
  }

  // Problem 17: Calculate factorial of a number using for loop
  if (lowerTitle.includes('calculate factorial using for loop')) {
    return [
      { input: '5', expectedOutput: '120', description: 'Factorial of 5' },
      { input: '0', expectedOutput: '1', description: 'Factorial of 0' },
      { input: '1', expectedOutput: '1', description: 'Factorial of 1' },
      { input: '3', expectedOutput: '6', description: 'Factorial of 3' }
    ]
  }

  // Problem 18: Calculate sum of first N natural numbers
  if (lowerTitle.includes('calculate sum of first n natural numbers')) {
    return [
      { input: '5', expectedOutput: '15', description: 'Sum of first 5 numbers' },
      { input: '10', expectedOutput: '55', description: 'Sum of first 10 numbers' },
      { input: '1', expectedOutput: '1', description: 'Sum of first 1 number' }
    ]
  }

  // Problem 19: Reverse a number using while loop
  if (lowerTitle.includes('reverse a number using while loop')) {
    return [
      { input: '123', expectedOutput: '321', description: 'Reverse 123' },
      { input: '100', expectedOutput: '1', description: 'Reverse 100' },
      { input: '5', expectedOutput: '5', description: 'Reverse single digit' }
    ]
  }

  // Problem 20: Check whether a number is palindrome
  if (lowerTitle.includes('check whether a number is palindrome')) {
    return [
      { input: '121', expectedOutput: 'Palindrome', description: 'Palindrome number' },
      { input: '123', expectedOutput: 'Not Palindrome', description: 'Not palindrome' },
      { input: '1', expectedOutput: 'Palindrome', description: 'Single digit' }
    ]
  }

  // Problem 21: Check whether a number is Armstrong number
  if (lowerTitle.includes('check whether a number is armstrong number')) {
    return [
      { input: '153', expectedOutput: 'Armstrong Number', description: 'Armstrong number' },
      { input: '123', expectedOutput: 'Not Armstrong Number', description: 'Not Armstrong number' },
      { input: '1', expectedOutput: 'Armstrong Number', description: 'Single digit Armstrong' }
    ]
  }

  // Problem 22: Count digits in a number
  if (lowerTitle.includes('count digits in a number')) {
    return [
      { input: '123', expectedOutput: '3', description: '3 digits' },
      { input: '1000', expectedOutput: '4', description: '4 digits' },
      { input: '0', expectedOutput: '1', description: 'Zero has 1 digit' }
    ]
  }

  // Problem 23: Find sum of digits of a number
  if (lowerTitle.includes('find sum of digits of a number')) {
    return [
      { input: '123', expectedOutput: '6', description: 'Sum of 1+2+3' },
      { input: '100', expectedOutput: '1', description: 'Sum of 1+0+0' },
      { input: '5', expectedOutput: '5', description: 'Single digit' }
    ]
  }

  // Problem 24: Demonstrate do-while loop
  if (lowerTitle.includes('demonstrate do-while loop')) {
    return [
      { input: '', expectedOutput: 'Demonstrating do-while loop equivalent:\nIteration 1\nIteration 2\nIteration 3\nIteration 4\nIteration 5\nLoop completed', description: 'Do-while demonstration' }
    ]
  }

  // Problem 25: Display menu until user chooses exit
  if (lowerTitle.includes('display menu until user chooses exit')) {
    return [
      { input: '1\n3', expectedOutput: '\nMenu:\n1. Option 1\n2. Option 2\n3. Exit\nYou selected Option 1\n\nMenu:\n1. Option 1\n2. Option 2\n3. Exit\nExiting...', description: 'Menu with exit' }
    ]
  }

  // Problem 26: Validate user input using do-while loop
  if (lowerTitle.includes('validate user input using do-while loop')) {
    return [
      { input: '5', expectedOutput: 'You entered: 5\nInput validation completed', description: 'Valid input' },
      { input: '-3\n7', expectedOutput: 'Please enter a positive number.\nYou entered: 7\nInput validation completed', description: 'Invalid then valid input' }
    ]
  }

  // Problem 27: Check if a number is prime
  if (lowerTitle.includes('check if a number is prime')) {
    return [
      { input: '7', expectedOutput: 'Prime', description: 'Prime number' },
      { input: '4', expectedOutput: 'Not Prime', description: 'Not prime number' },
      { input: '1', expectedOutput: 'Not Prime', description: '1 is not prime' },
      { input: '2', expectedOutput: 'Prime', description: '2 is prime' }
    ]
  }

  // Problem 28: Generate Fibonacci series
  if (lowerTitle.includes('generate fibonacci series')) {
    return [
      { input: '5', expectedOutput: '0 1 1 2 3', description: 'First 5 fibonacci numbers' },
      { input: '8', expectedOutput: '0 1 1 2 3 5 8 13', description: 'First 8 fibonacci numbers' },
      { input: '1', expectedOutput: '0', description: 'First 1 fibonacci number' }
    ]
  }

  // Problem 29: Find GCD of two numbers
  if (lowerTitle.includes('find gcd of two numbers')) {
    return [
      { input: '12 18', expectedOutput: '6', description: 'GCD of 12 and 18' },
      { input: '7 5', expectedOutput: '1', description: 'GCD of 7 and 5' },
      { input: '100 75', expectedOutput: '25', description: 'GCD of 100 and 75' }
    ]
  }

  // Problem 30: Convert temperature from Celsius to Fahrenheit
  if (lowerTitle.includes('convert temperature from celsius to fahrenheit')) {
    return [
      { input: '0', expectedOutput: '32.00', description: '0°C to Fahrenheit' },
      { input: '100', expectedOutput: '212.00', description: '100°C to Fahrenheit' },
      { input: '25', expectedOutput: '77.00', description: '25°C to Fahrenheit' }
    ]
  }

  // Default test cases for other problems
  return [
    { input: '1', expectedOutput: '1', description: 'Sample input 1' },
    { input: '2', expectedOutput: '2', description: 'Sample input 2' },
    { input: '3', expectedOutput: '3', description: 'Sample input 3' },
    { input: '4', expectedOutput: '4', description: 'Sample input 4' }
  ]
}

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase()

  if (language === 'python') {
    if (lowerTitle.includes('swap two numbers')) {
      return `a, b = map(int, input().split())
temp = a
a = b
b = temp
print(a, b)`
    }

    if (lowerTitle.includes('check whether a number is positive or negative')) {
      return `num = int(input())
if num > 0:
    print("Positive")
elif num < 0:
    print("Negative")
else:
    print("Zero")`
    }

    if (lowerTitle.includes('check whether a number is even or odd')) {
      return `num = int(input())
if num % 2 == 0:
    print("Even")
else:
    print("Odd")`
    }

    if (lowerTitle.includes('factorial')) {
      return `def factorial(n):
    if n == 0 or n == 1:
        return 1
    return n * factorial(n - 1)

n = int(input())
print(factorial(n))`
    }

    if (lowerTitle.includes('fibonacci')) {
      return `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

n = int(input())
for i in range(n):
    print(fibonacci(i), end=' ')`
    }

    if (lowerTitle.includes('calculate power using recursion')) {
      return `def power(base, exp):
    if exp == 0:
        return 1
    return base * power(base, exp - 1)

base, exp = map(int, input().split())
print(power(base, exp))`
    }

    if (lowerTitle.includes('reverse a string using recursion')) {
      return `def reverse_string(s):
    if len(s) <= 1:
        return s
    return reverse_string(s[1:]) + s[0]

str = input()
print(reverse_string(str))`
    }

    if (lowerTitle.includes('check palindrome using recursion')) {
      return `def is_palindrome(s, start, end):
    if start >= end:
        return True
    if s[start] != s[end]:
        return False
    return is_palindrome(s, start + 1, end - 1)

str = input()
if is_palindrome(str, 0, len(str) - 1):
    print("Palindrome")
else:
    print("Not Palindrome")`
    }

    if (lowerTitle.includes('find gcd using recursion')) {
      return `def gcd(a, b):
    if b == 0:
        return a
    return gcd(b, a % b)

a, b = map(int, input().split())
print(gcd(a, b))`
    }

    if (lowerTitle.includes('solve tower of hanoi')) {
      return `def tower_of_hanoi(n, source, auxiliary, target):
    if n == 1:
        print(f"Move disk 1 from {source} to {target}")
        return
    tower_of_hanoi(n-1, source, target, auxiliary)
    print(f"Move disk {n} from {source} to {target}")
    tower_of_hanoi(n-1, auxiliary, source, target)

n = int(input())
tower_of_hanoi(n, 'A', 'B', 'C')`
    }

    if (lowerTitle.includes('print all permutations of a string')) {
      return `def permutations(s, l, r):
    if l == r:
        print(''.join(s), end=' ')
    else:
        for i in range(l, r + 1):
            s[l], s[i] = s[i], s[l]
            permutations(s, l + 1, r)
            s[l], s[i] = s[i], s[l]  # backtrack

str = input()
s = list(str)
permutations(s, 0, len(s) - 1)`
    }

    if (lowerTitle.includes('implement binary search using recursion')) {
      return `def binary_search(arr, low, high, x):
    if high >= low:
        mid = (high + low) // 2
        if arr[mid] == x:
            return mid
        elif arr[mid] > x:
            return binary_search(arr, low, mid - 1, x)
        else:
            return binary_search(arr, mid + 1, high, x)
    else:
        return -1

n = int(input())
arr = list(map(int, input().split()))
x = int(input())
result = binary_search(arr, 0, n-1, x)
print(result)`
    }

    if (lowerTitle.includes('calculate sum of digits using recursion')) {
      return `def sum_of_digits(n):
    if n == 0:
        return 0
    return n % 10 + sum_of_digits(n // 10)

n = int(input())
print(sum_of_digits(n))`
    }

    if (lowerTitle.includes('find maximum element in array using recursion')) {
      return `def find_max(arr, n):
    if n == 1:
        return arr[0]
    return max(arr[n-1], find_max(arr, n-1))

n = int(input())
arr = list(map(int, input().split()))
print(find_max(arr, n))`
    }

    if (lowerTitle.includes('implement merge sort')) {
      return `def merge_sort(arr):
    if len(arr) > 1:
        mid = len(arr) // 2
        left = arr[:mid]
        right = arr[mid:]
        
        merge_sort(left)
        merge_sort(right)
        
        i = j = k = 0
        
        while i < len(left) and j < len(right):
            if left[i] < right[j]:
                arr[k] = left[i]
                i += 1
            else:
                arr[k] = right[j]
                j += 1
            k += 1
        
        while i < len(left):
            arr[k] = left[i]
            i += 1
            k += 1
        
        while j < len(right):
            arr[k] = right[j]
            j += 1
            k += 1

n = int(input())
arr = list(map(int, input().split()))
merge_sort(arr)
print(' '.join(map(str, arr)))`
    }

    if (lowerTitle.includes('implement quick sort')) {
      return `def partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1

def quick_sort(arr, low, high):
    if low < high:
        pi = partition(arr, low, high)
        quick_sort(arr, low, pi - 1)
        quick_sort(arr, pi + 1, high)

n = int(input())
arr = list(map(int, input().split()))
quick_sort(arr, 0, n - 1)
print(' '.join(map(str, arr)))`
    }

    if (lowerTitle.includes('solve n-queens problem')) {
      return `def is_safe(board, row, col, n):
    for i in range(col):
        if board[row][i] == 1:
            return False
    for i, j in zip(range(row, -1, -1), range(col, -1, -1)):
        if board[i][j] == 1:
            return False
    for i, j in zip(range(row, n, 1), range(col, -1, -1)):
        if board[i][j] == 1:
            return False
    return True

def solve_n_queens(board, col, n):
    if col >= n:
        return True
    for i in range(n):
        if is_safe(board, i, col, n):
            board[i][col] = 1
            if solve_n_queens(board, col + 1, n):
                return True
            board[i][col] = 0
    return False

n = int(input())
board = [[0 for _ in range(n)] for _ in range(n)]
if solve_n_queens(board, 0, n):
    for row in board:
        print(' '.join(map(str, row)))
else:
    print("No solution")`
    }

    if (lowerTitle.includes('find all subsets of a set')) {
      return `def find_subsets(nums, index, current, result):
    result.append(current[:])
    for i in range(index, len(nums)):
        current.append(nums[i])
        find_subsets(nums, i + 1, current, result)
        current.pop()

n = int(input())
nums = list(map(int, input().split()))
result = []
find_subsets(nums, 0, [], result)
for subset in result:
    print(subset)`
    }

    if (lowerTitle.includes('implement flood fill algorithm')) {
      return `def flood_fill(matrix, x, y, prev_color, new_color, rows, cols):
    if x < 0 or x >= rows or y < 0 or y >= cols or matrix[x][y] != prev_color:
        return
    matrix[x][y] = new_color
    flood_fill(matrix, x+1, y, prev_color, new_color, rows, cols)
    flood_fill(matrix, x-1, y, prev_color, new_color, rows, cols)
    flood_fill(matrix, x, y+1, prev_color, new_color, rows, cols)
    flood_fill(matrix, x, y-1, prev_color, new_color, rows, cols)

rows, cols = map(int, input().split())
matrix = []
for _ in range(rows):
    matrix.append(list(map(int, input().split())))
start_x, start_y, new_color = map(int, input().split())
prev_color = matrix[start_x][start_y]
flood_fill(matrix, start_x, start_y, prev_color, new_color, rows, cols)
for row in matrix:
    print(' '.join(map(str, row)))`
    }

    if (lowerTitle.includes('calculate binomial coefficient')) {
      return `def binomial_coeff(n, k):
    if k == 0 or k == n:
        return 1
    return binomial_coeff(n-1, k-1) + binomial_coeff(n-1, k)

n, k = map(int, input().split())
print(binomial_coeff(n, k))`
    }

    if (lowerTitle.includes('find all paths in a maze')) {
      return `def count_paths(maze, x, y, n):
    if x == n-1 and y == n-1:
        return 1
    if x >= n or y >= n or maze[x][y] == 0:
        return 0
    return count_paths(maze, x+1, y, n) + count_paths(maze, x, y+1, n)

n = int(input())
maze = []
for _ in range(n):
    maze.append(list(map(int, input().split())))
print(count_paths(maze, 0, 0, n))`
    }

    if (lowerTitle.includes('implement recursive tree traversal')) {
      return `class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

def inorder(root):
    if root:
        inorder(root.left)
        print(root.val, end=' ')
        inorder(root.right)

# Build tree from preorder input
def build_tree(preorder, inorder_start, inorder_end):
    if inorder_start > inorder_end:
        return None
    node = Node(preorder[0])
    preorder.pop(0)
    # For simplicity, assuming inorder is sorted preorder
    mid = inorder_start
    node.left = build_tree(preorder, inorder_start, mid-1)
    node.right = build_tree(preorder, mid+1, inorder_end)
    return node

n = int(input())
preorder = list(map(int, input().split()))
root = build_tree(preorder, 0, n-1)
inorder(root)`
    }

    if (lowerTitle.includes('calculate determinant of matrix using recursion')) {
      return `def determinant(matrix, n):
    if n == 1:
        return matrix[0][0]
    if n == 2:
        return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]
    
    det = 0
    for i in range(n):
        sub_matrix = [row[:i] + row[i+1:] for row in matrix[1:]]
        det += ((-1) ** i) * matrix[0][i] * determinant(sub_matrix, n-1)
    return det

n = int(input())
matrix = []
for _ in range(n):
    matrix.append(list(map(int, input().split())))
print(determinant(matrix, n))`
    }

    if (lowerTitle.includes('implement recursive knapsack')) {
      return `def knapsack(wt, val, w, n):
    if n == 0 or w == 0:
        return 0
    if wt[n-1] > w:
        return knapsack(wt, val, w, n-1)
    else:
        return max(val[n-1] + knapsack(wt, val, w - wt[n-1], n-1),
                   knapsack(wt, val, w, n-1))

n, w = map(int, input().split())
wt = list(map(int, input().split()))
val = list(map(int, input().split()))
print(knapsack(wt, val, w, n))`
    }

    if (lowerTitle.includes('find longest common subsequence')) {
      return `def lcs(s1, s2, m, n):
    if m == 0 or n == 0:
        return 0
    if s1[m-1] == s2[n-1]:
        return 1 + lcs(s1, s2, m-1, n-1)
    else:
        return max(lcs(s1, s2, m, n-1), lcs(s1, s2, m-1, n))

s1, s2 = input().split()
print(lcs(s1, s2, len(s1), len(s2)))`
    }

    if (lowerTitle.includes('implement recursive graph traversal')) {
      return `def dfs(graph, visited, node):
    visited[node] = True
    print(node, end=' ')
    for neighbor in graph[node]:
        if not visited[neighbor]:
            dfs(graph, visited, neighbor)

vertices, edges = map(int, input().split())
graph = [[] for _ in range(vertices)]
for _ in range(edges):
    u, v = map(int, input().split())
    graph[u].append(v)
    graph[v].append(u)

start = int(input())
visited = [False] * vertices
dfs(graph, visited, start)`
    }

    if (lowerTitle.includes('solve rat in maze problem')) {
      return `def solve_maze(maze, x, y, sol, n):
    if x == n-1 and y == n-1:
        sol[x][y] = 1
        return True
    
    if is_safe(maze, x, y, n):
        sol[x][y] = 1
        if solve_maze(maze, x+1, y, sol, n):
            return True
        if solve_maze(maze, x, y+1, sol, n):
            return True
        sol[x][y] = 0
        return False
    return False

def is_safe(maze, x, y, n):
    return x >= 0 and x < n and y >= 0 and y < n and maze[x][y] == 1

n = int(input())
maze = []
for _ in range(n):
    maze.append(list(map(int, input().split())))

sol = [[0 for _ in range(n)] for _ in range(n)]
if solve_maze(maze, 0, 0, sol, n):
    for row in sol:
        print(' '.join(map(str, row)))
else:
    print("No solution")`
    }

    if (lowerTitle.includes('implement recursive exponentiation')) {
      return `def fast_power(base, exp):
    if exp == 0:
        return 1
    if exp % 2 == 0:
        half = fast_power(base, exp // 2)
        return half * half
    else:
        return base * fast_power(base, exp - 1)

base, exp = map(int, input().split())
print(fast_power(base, exp))`
    }

    if (lowerTitle.includes('find all combinations of size k')) {
      return `def combinations(nums, k, start, current, result):
    if len(current) == k:
        result.append(current[:])
        return
    for i in range(start, len(nums)):
        current.append(nums[i])
        combinations(nums, k, i + 1, current, result)
        current.pop()

n, k = map(int, input().split())
nums = list(map(int, input().split()))
result = []
combinations(nums, k, 0, [], result)
for combo in result:
    print(combo)`
    }

    if (lowerTitle.includes('implement recursive string matching')) {
      return `def string_match(text, pattern, i, j):
    if j == len(pattern):
        return i - j
    if i == len(text):
        return -1
    if text[i] == pattern[j]:
        return string_match(text, pattern, i + 1, j + 1)
    return string_match(text, pattern, i + 1, 0)

text = input()
pattern = input()
result = string_match(text, pattern, 0, 0)
print(result)`
    }

    if (lowerTitle.includes('solve word break problem')) {
      return `def word_break(s, word_dict, start):
    if start == len(s):
        return True
    for end in range(start + 1, len(s) + 1):
        if s[start:end] in word_dict and word_break(s, word_dict, end):
            return True
    return False

words = input().split()
target = input()
word_dict = set(words)
if word_break(target, word_dict, 0):
    print("Yes")
else:
    print("No")`
    }

    if (lowerTitle.includes('implement recursive palindrome partitioning')) {
      return `def partition(s, start, current, result):
    if start == len(s):
        result.append(current[:])
        return
    for end in range(start + 1, len(s) + 1):
        substring = s[start:end]
        if substring == substring[::-1]:
            current.append(substring)
            partition(s, end, current, result)
            current.pop()

s = input()
result = []
partition(s, 0, [], result)
for partition in result:
    print(' '.join(partition))`
    }

    if (lowerTitle.includes('find the length of a string')) {
      return `str = input()
print(len(str))`
    }

    if (lowerTitle.includes('find largest of two numbers')) {
      return `# Read two numbers from input
a, b = map(int, input().split())

# Compare the numbers and find the largest
if a > b:
    largest = a
else:
    largest = b

# Print the largest number
print(largest)`
    }

    if (lowerTitle.includes('check whether a character is vowel or consonant')) {
      return `# Read a character from input
char = input().strip().lower()

# Check if the character is a vowel
if char in 'aeiou':
    print("Vowel")
else:
    print("Consonant")`
    }

    if (lowerTitle.includes('check whether a number is divisible by 5 and 11')) {
      return `# Read a number from input
num = int(input())

# Check if the number is divisible by both 5 and 11
if num % 5 == 0 and num % 11 == 0:
    print("Divisible")
else:
    print("Not Divisible")`
    }

    if (lowerTitle.includes('calculate grade based on marks')) {
      return `# Read marks from input
marks = int(input())

# Determine grade based on marks
if marks >= 90:
    grade = "A"
elif marks >= 80:
    grade = "B"
elif marks >= 70:
    grade = "C"
elif marks >= 60:
    grade = "D"
else:
    grade = "F"

# Print the grade
print(grade)`
    }

    if (lowerTitle.includes('calculate electricity bill')) {
      return `# Read units consumed from input
units = int(input())

# Calculate bill based on units
if units <= 50:
    bill = units * 0.50
elif units <= 150:
    bill = 50 * 0.50 + (units - 50) * 0.75
elif units <= 250:
    bill = 50 * 0.50 + 100 * 0.75 + (units - 150) * 1.20
else:
    bill = 50 * 0.50 + 100 * 0.75 + 100 * 1.20 + (units - 250) * 1.50

# Add 20% surcharge
bill = bill * 1.20

# Print the bill amount
print(f"{bill:.2f}")`
    }

    if (lowerTitle.includes('find roots of a quadratic equation')) {
      return `import math

# Read coefficients a, b, c from input
a, b, c = map(float, input().split())

# Calculate discriminant
discriminant = b**2 - 4*a*c

# Check if roots are real
if discriminant > 0:
    root1 = (-b + math.sqrt(discriminant)) / (2*a)
    root2 = (-b - math.sqrt(discriminant)) / (2*a)
    print(f"Roots are real and different: {root1:.2f}, {root2:.2f}")
elif discriminant == 0:
    root = -b / (2*a)
    print(f"Roots are real and same: {root:.2f}")
else:
    real_part = -b / (2*a)
    imaginary_part = math.sqrt(-discriminant) / (2*a)
    print(f"Roots are complex: {real_part:.2f} ± {imaginary_part:.2f}i")`
    }

    if (lowerTitle.includes('simple calculator using switch')) {
      return `# Read two numbers and operator from input
a = float(input())
b = float(input())
operator = input().strip()

# Perform calculation based on operator
if operator == '+':
    result = a + b
elif operator == '-':
    result = a - b
elif operator == '*':
    result = a * b
elif operator == '/':
    if b != 0:
        result = a / b
    else:
        result = "Division by zero"
else:
    result = "Invalid operator"

# Print the result
print(result)`
    }

    if (lowerTitle.includes('display day of the week using switch')) {
      return `# Read day number from input
day = int(input())

# Display day name based on number
if day == 1:
    print("Monday")
elif day == 2:
    print("Tuesday")
elif day == 3:
    print("Wednesday")
elif day == 4:
    print("Thursday")
elif day == 5:
    print("Friday")
elif day == 6:
    print("Saturday")
elif day == 7:
    print("Sunday")
else:
    print("Invalid day")`
    }

    if (lowerTitle.includes('display month name using switch')) {
      return `# Read month number from input
month = int(input())

# Display month name based on number
if month == 1:
    print("January")
elif month == 2:
    print("February")
elif month == 3:
    print("March")
elif month == 4:
    print("April")
elif month == 5:
    print("May")
elif month == 6:
    print("June")
elif month == 7:
    print("July")
elif month == 8:
    print("August")
elif month == 9:
    print("September")
elif month == 10:
    print("October")
elif month == 11:
    print("November")
elif month == 12:
    print("December")
else:
    print("Invalid month")`
    }

    if (lowerTitle.includes('menu-driven program using switch')) {
      return `# Display menu
print("Menu:")
print("1. Add")
print("2. Subtract")
print("3. Multiply")
print("4. Divide")
print("5. Exit")

# Read choice from input
choice = int(input())

if choice == 5:
    print("Exiting...")
else:
    # Read two numbers
    a = float(input())
    b = float(input())
    
    # Perform operation based on choice
    if choice == 1:
        result = a + b
        print(f"Result: {result}")
    elif choice == 2:
        result = a - b
        print(f"Result: {result}")
    elif choice == 3:
        result = a * b
        print(f"Result: {result}")
    elif choice == 4:
        if b != 0:
            result = a / b
            print(f"Result: {result}")
        else:
            print("Division by zero")
    else:
        print("Invalid choice")`
    }

    if (lowerTitle.includes('print numbers from 1 to n')) {
      return `# Read N from input
N = int(input())

# Print numbers from 1 to N
for i in range(1, N + 1):
    print(i, end=' ')
print()  # New line at the end`
    }

    if (lowerTitle.includes('print even numbers between 1 and n')) {
      return `# Read N from input
N = int(input())

# Print even numbers from 1 to N
for i in range(2, N + 1, 2):
    print(i, end=' ')
print()  # New line at the end`
    }

    if (lowerTitle.includes('print multiplication table')) {
      return `# Read number from input
num = int(input())

# Print multiplication table
for i in range(1, 11):
    print(f"{num} x {i} = {num * i}")`
    }

    if (lowerTitle.includes('calculate factorial using for loop')) {
      return `# Read number from input
n = int(input())

# Calculate factorial using for loop
factorial = 1
for i in range(1, n + 1):
    factorial *= i

# Print the result
print(factorial)`
    }

    if (lowerTitle.includes('calculate sum of first n natural numbers')) {
      return `# Read N from input
N = int(input())

# Calculate sum using formula
sum_n = N * (N + 1) // 2

# Print the result
print(sum_n)`
    }

    if (lowerTitle.includes('reverse a number using while loop')) {
      return `# Read number from input
num = int(input())

# Reverse the number using while loop
reversed_num = 0
while num > 0:
    digit = num % 10
    reversed_num = reversed_num * 10 + digit
    num = num // 10

# Print the reversed number
print(reversed_num)`
    }

    if (lowerTitle.includes('check whether a number is palindrome')) {
      return `# Read number from input
num = int(input())
original_num = num

# Reverse the number
reversed_num = 0
while num > 0:
    digit = num % 10
    reversed_num = reversed_num * 10 + digit
    num = num // 10

# Check if palindrome
if original_num == reversed_num:
    print("Palindrome")
else:
    print("Not Palindrome")`
    }

    if (lowerTitle.includes('check whether a number is armstrong number')) {
      return `# Read number from input
num = int(input())
original_num = num

# Count number of digits
num_str = str(num)
num_digits = len(num_str)

# Calculate sum of digits raised to power of num_digits
sum_digits = 0
temp = num
while temp > 0:
    digit = temp % 10
    sum_digits += digit ** num_digits
    temp = temp // 10

# Check if Armstrong number
if num == sum_digits:
    print("Armstrong Number")
else:
    print("Not Armstrong Number")`
    }

    if (lowerTitle.includes('count digits in a number')) {
      return `# Read number from input
num = int(input())

# Count digits
count = 0
if num == 0:
    count = 1
else:
    while num > 0:
        count += 1
        num = num // 10

# Print the count
print(count)`
    }

    if (lowerTitle.includes('find sum of digits of a number')) {
      return `# Read number from input
num = int(input())

# Calculate sum of digits
sum_digits = 0
while num > 0:
    digit = num % 10
    sum_digits += digit
    num = num // 10

# Print the sum
print(sum_digits)`
    }

    if (lowerTitle.includes('demonstrate do-while loop')) {
      return `# Demonstrate do-while loop equivalent in Python
print("Demonstrating do-while loop equivalent:")

i = 1
while True:  # This is like do-while
    print(f"Iteration {i}")
    i += 1
    if i > 5:  # Condition checked at the end
        break

print("Loop completed")`
    }

    if (lowerTitle.includes('display menu until user chooses exit')) {
      return `# Display menu in a loop until user chooses exit
while True:
    print("\\nMenu:")
    print("1. Option 1")
    print("2. Option 2")
    print("3. Exit")
    
    choice = int(input("Enter your choice: "))
    
    if choice == 1:
        print("You selected Option 1")
    elif choice == 2:
        print("You selected Option 2")
    elif choice == 3:
        print("Exiting...")
        break
    else:
        print("Invalid choice. Please try again.")`
    }

    if (lowerTitle.includes('validate user input using do-while loop')) {
      return `# Validate user input using do-while loop equivalent
while True:  # This acts like do-while
    num = int(input("Enter a positive number: "))
    if num > 0:
        print(f"You entered: {num}")
        break
    else:
        print("Please enter a positive number.")

print("Input validation completed")`
    }

    if (lowerTitle.includes('check if a number is prime')) {
      return `# Read number from input
num = int(input())

# Check if prime
if num <= 1:
    is_prime = False
elif num <= 3:
    is_prime = True
elif num % 2 == 0 or num % 3 == 0:
    is_prime = False
else:
    is_prime = True
    i = 5
    while i * i <= num:
        if num % i == 0 or num % (i + 2) == 0:
            is_prime = False
            break
        i += 6

# Print result
if is_prime:
    print("Prime")
else:
    print("Not Prime")`
    }

    if (lowerTitle.includes('generate fibonacci series')) {
      return `# Read number of terms from input
n = int(input())

# Generate Fibonacci series
if n <= 0:
    print("Please enter a positive integer")
elif n == 1:
    print("0")
else:
    # Initialize first two terms
    a, b = 0, 1
    print(a, end=' ')
    print(b, end=' ')
    
    # Generate remaining terms
    for i in range(2, n):
        c = a + b
        print(c, end=' ')
        a, b = b, c
    
    print()  # New line at the end`
    }

    if (lowerTitle.includes('find gcd of two numbers')) {
      return `# Read two numbers from input
a, b = map(int, input().split())

# Find GCD using Euclidean algorithm
while b != 0:
    a, b = b, a % b

# Print the GCD
print(a)`
    }

    if (lowerTitle.includes('convert temperature from celsius to fahrenheit')) {
      return `# Read temperature in Celsius from input
celsius = float(input())

# Convert to Fahrenheit
fahrenheit = (celsius * 9/5) + 32

# Print the result
print(f"{fahrenheit:.2f}")`
    }

    if (lowerTitle.includes('find the largest element in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Find the largest element
max_element = max(arr)

# Print the result
print(max_element)`
    }

    if (lowerTitle.includes('find the second largest element in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Find the second largest element
arr.sort()
second_largest = arr[-2]

# Print the result
print(second_largest)`
    }

    if (lowerTitle.includes('find the sum of all elements in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Calculate the sum of all elements
total_sum = sum(arr)

# Print the result
print(total_sum)`
    }

    if (lowerTitle.includes('count even and odd numbers in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Count even and odd numbers
even_count = sum(1 for x in arr if x % 2 == 0)
odd_count = n - even_count

# Print the result
print(f"Even: {even_count}, Odd: {odd_count}")`
    }

    if (lowerTitle.includes('copy all elements from one array to another')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Copy all elements to another array
copied_arr = arr.copy()

# Print the copied array
print(' '.join(map(str, copied_arr)))`
    }

    if (lowerTitle.includes('insert an element at a specific position in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Read the element to insert and position
element = int(input())
position = int(input())

# Insert element at specific position
arr.insert(position, element)

# Print the modified array
print(' '.join(map(str, arr)))`
    }

    if (lowerTitle.includes('delete an element from an array at a specific position')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Read the position to delete
position = int(input())

# Delete element at specific position
del arr[position]

# Print the modified array
print(' '.join(map(str, arr)))`
    }

    if (lowerTitle.includes('reverse an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Reverse the array
arr.reverse()

# Print the reversed array
print(' '.join(map(str, arr)))`
    }

    if (lowerTitle.includes('search an element in an array using linear search')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Read the element to search
target = int(input())

# Linear search
index = -1
for i in range(n):
    if arr[i] == target:
        index = i
        break

# Print the result
print(index)`
    }

    if (lowerTitle.includes('sort an array in ascending order')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Sort the array in ascending order
arr.sort()

# Print the sorted array
print(' '.join(map(str, arr)))`
    }

    if (lowerTitle.includes('merge two sorted arrays')) {
      return `# Read first array
n1 = int(input())
arr1 = list(map(int, input().split()))

# Read second array
n2 = int(input())
arr2 = list(map(int, input().split()))

# Merge the two sorted arrays
merged = []
i = j = 0

while i < n1 and j < n2:
    if arr1[i] <= arr2[j]:
        merged.append(arr1[i])
        i += 1
    else:
        merged.append(arr2[j])
        j += 1

# Add remaining elements
merged.extend(arr1[i:])
merged.extend(arr2[j:])

# Print the merged array
print(' '.join(map(str, merged)))`
    }

    if (lowerTitle.includes('find the frequency of each element in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Find frequency of each element
freq = {}
for num in arr:
    freq[num] = freq.get(num, 0) + 1

# Print frequencies
result = []
for num in sorted(freq.keys()):
    result.append(f"{num}:{freq[num]}")
print(' '.join(result))`
    }

    if (lowerTitle.includes('find duplicate elements in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Find duplicate elements
seen = set()
duplicates = set()

for num in arr:
    if num in seen:
        duplicates.add(num)
    else:
        seen.add(num)

# Print result
if duplicates:
    print(' '.join(map(str, sorted(duplicates))))
else:
    print("No duplicates")`
    }

    if (lowerTitle.includes('remove duplicates from an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Remove duplicates while preserving order
seen = set()
result = []

for num in arr:
    if num not in seen:
        seen.add(num)
        result.append(num)

# Print the result
print(' '.join(map(str, result)))`
    }

    if (lowerTitle.includes('find the intersection of two arrays')) {
      return `# Read first array
n1 = int(input())
arr1 = list(map(int, input().split()))

# Read second array
n2 = int(input())
arr2 = list(map(int, input().split()))

# Find intersection
set1 = set(arr1)
intersection = [x for x in arr2 if x in set1]

# Remove duplicates from intersection
intersection = list(set(intersection))

# Print result
if intersection:
    print(' '.join(map(str, sorted(intersection))))
else:
    print("No intersection")`
    }

    if (lowerTitle.includes('find the union of two arrays')) {
      return `# Read first array
n1 = int(input())
arr1 = list(map(int, input().split()))

# Read second array
n2 = int(input())
arr2 = list(map(int, input().split()))

# Find union
union = list(set(arr1 + arr2))

# Print result
print(' '.join(map(str, sorted(union))))`
    }

    if (lowerTitle.includes('rotate an array by k positions')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Read k (positions to rotate)
k = int(input())

# Rotate array by k positions
k = k % n  # Handle k > n
rotated = arr[-k:] + arr[:-k]

# Print the rotated array
print(' '.join(map(str, rotated)))`
    }

    if (lowerTitle.includes('find the maximum subarray sum')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Kadane's algorithm for maximum subarray sum
max_current = max_global = arr[0]

for i in range(1, n):
    max_current = max(arr[i], max_current + arr[i])
    if max_current > max_global:
        max_global = max_current

# Print the result
print(max_global)`
    }

    if (lowerTitle.includes('implement binary search in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Read the element to search
target = int(input())

# Binary search (assuming array is sorted)
arr.sort()
left, right = 0, n - 1
index = -1

while left <= right:
    mid = (left + right) // 2
    if arr[mid] == target:
        index = mid
        break
    elif arr[mid] < target:
        left = mid + 1
    else:
        right = mid - 1

# Print the result
print(index)`
    }

    if (lowerTitle.includes('find the median of an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Sort the array
arr.sort()

# Find median
if n % 2 == 1:
    median = arr[n // 2]
else:
    median = (arr[n // 2 - 1] + arr[n // 2]) / 2

# Print the result
print(median)`
    }

    if (lowerTitle.includes('find the mode of an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Find frequency of each element
freq = {}
for num in arr:
    freq[num] = freq.get(num, 0) + 1

# Find mode (most frequent element)
max_freq = max(freq.values())
modes = [num for num, count in freq.items() if count == max_freq]

# Print result
if len(modes) == 1:
    print(modes[0])
else:
    print("No unique mode")`
    }

    if (lowerTitle.includes('check if an array is sorted')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Check if array is sorted in ascending order
is_sorted = True
for i in range(1, n):
    if arr[i] < arr[i-1]:
        is_sorted = False
        break

# Print result
if is_sorted:
    print("Sorted")
else:
    print("Not Sorted")`
    }

    if (lowerTitle.includes('find the kth largest element in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Read k
k = int(input())

# Sort the array in descending order
arr.sort(reverse=True)

# Find kth largest element (0-indexed)
kth_largest = arr[k-1]

# Print the result
print(kth_largest)`
    }

    if (lowerTitle.includes('rearrange positive and negative numbers alternately')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Separate positive and negative numbers
positive = [x for x in arr if x >= 0]
negative = [x for x in arr if x < 0]

# Rearrange alternately
result = []
i = j = 0

while i < len(positive) and j < len(negative):
    result.append(negative[j])
    result.append(positive[i])
    i += 1
    j += 1

# Add remaining elements
result.extend(negative[j:])
result.extend(positive[i:])

# Print the result
print(' '.join(map(str, result)))`
    }

    if (lowerTitle.includes('find the minimum element in a rotated sorted array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Find minimum element in rotated sorted array
left, right = 0, n - 1
min_element = arr[0]

while left <= right:
    if arr[left] <= arr[right]:
        min_element = min(min_element, arr[left])
        break
    
    mid = (left + right) // 2
    min_element = min(min_element, arr[mid])
    
    if arr[mid] >= arr[left]:
        left = mid + 1
    else:
        right = mid - 1

# Print the result
print(min_element)`
    }

    if (lowerTitle.includes('move all zeros to the end of an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Move all zeros to the end
non_zero = [x for x in arr if x != 0]
zeros = [0] * (n - len(non_zero))

# Combine non-zero elements and zeros
result = non_zero + zeros

# Print the result
print(' '.join(map(str, result)))`
    }

    if (lowerTitle.includes('find the majority element in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Find majority element using Boyer-Moore algorithm
candidate = None
count = 0

for num in arr:
    if count == 0:
        candidate = num
        count = 1
    elif num == candidate:
        count += 1
    else:
        count -= 1

# Verify if candidate is majority
count = arr.count(candidate)
if count > n // 2:
    print(candidate)
else:
    print("No majority element")`
    }

    if (lowerTitle.includes('find the longest consecutive sequence in an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Convert to set for O(1) lookups
num_set = set(arr)
max_length = 0

for num in num_set:
    # Only start counting if this is the start of a sequence
    if num - 1 not in num_set:
        current_num = num
        current_length = 1
        
        # Count consecutive numbers
        while current_num + 1 in num_set:
            current_num += 1
            current_length += 1
        
        max_length = max(max_length, current_length)

# Print the result
print(max_length)`
    }

    if (lowerTitle.includes('implement array rotation using reversal algorithm')) {
      return `# Function to reverse array from start to end
def reverse(arr, start, end):
    while start < end:
        arr[start], arr[end] = arr[end], arr[start]
        start += 1
        end -= 1

# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Read k (positions to rotate)
k = int(input())

# Handle k > n
k = k % n

# Reverse entire array
reverse(arr, 0, n-1)

# Reverse first k elements
reverse(arr, 0, k-1)

# Reverse remaining elements
reverse(arr, k, n-1)

# Print the rotated array
print(' '.join(map(str, arr)))`
    }

    if (lowerTitle.includes('find the equilibrium index of an array')) {
      return `# Read the size of array and array elements
n = int(input())
arr = list(map(int, input().split()))

# Find equilibrium index
total_sum = sum(arr)
left_sum = 0

for i in range(n):
    # Check if left sum equals right sum
    if left_sum == total_sum - left_sum - arr[i]:
        print(i)
        break
    left_sum += arr[i]
else:
    print(-1)`
    }

    if (lowerTitle.includes('copy one string to another')) {
      return `str1 = input()
str2 = str1
print(str2)`
    }

    if (lowerTitle.includes('concatenate two strings')) {
      return `str1, str2 = input().split()
result = str1 + str2
print(result)`
    }

    if (lowerTitle.includes('compare two strings')) {
      return `str1, str2 = input().split()
if str1 < str2:
    print(-1)
elif str1 > str2:
    print(1)
else:
    print(0)`
    }

    if (lowerTitle.includes('reverse a string')) {
      return `str = input()
print(str[::-1])`
    }

    if (lowerTitle.includes('check if a string is palindrome')) {
      return `str = input()
if str == str[::-1]:
    print("Palindrome")
else:
    print("Not Palindrome")`
    }

    if (lowerTitle.includes('count vowels and consonants in a string')) {
      return `str = input().lower()
vowels = consonants = 0
for char in str:
    if char.isalpha():
        if char in 'aeiou':
            vowels += 1
        else:
            consonants += 1
print(f"Vowels: {vowels}, Consonants: {consonants}")`
    }

    if (lowerTitle.includes('find the frequency of characters in a string')) {
      return `str = input()
freq = {}
for char in str:
    freq[char] = freq.get(char, 0) + 1
for char, count in freq.items():
    print(f"{char}:{count}", end=' ')
print()`
    }

    if (lowerTitle.includes('remove all whitespaces from a string')) {
      return `str = input()
result = ''.join(str.split())
print(result)`
    }

    if (lowerTitle.includes('toggle case of each character in a string')) {
      return `str = input()
result = ''
for char in str:
    if char.isupper():
        result += char.lower()
    elif char.islower():
        result += char.upper()
    else:
        result += char
print(result)`
    }

    if (lowerTitle.includes('find the first non-repeating character in a string')) {
      return `str = input()
freq = {}
for char in str:
    freq[char] = freq.get(char, 0) + 1
for char in str:
    if freq[char] == 1:
        print(char)
        break
else:
    print("No non-repeating character")`
    }

    if (lowerTitle.includes('check if two strings are anagrams')) {
      return `str1, str2 = input().split()
if sorted(str1) == sorted(str2):
    print("Anagram")
else:
    print("Not Anagram")`
    }

    if (lowerTitle.includes('find the longest common prefix in an array of strings')) {
      return `n = int(input())
strings = [input() for _ in range(n)]
if not strings:
    print("")
else:
    prefix = strings[0]
    for s in strings[1:]:
        while s.find(prefix) != 0:
            prefix = prefix[:-1]
            if not prefix:
                break
    print(prefix)`
    }

    if (lowerTitle.includes('implement string compression')) {
      return `str = input()
compressed = []
count = 1
for i in range(1, len(str)):
    if str[i] == str[i-1]:
        count += 1
    else:
        compressed.append(str[i-1] + str(count))
        count = 1
compressed.append(str[-1] + str(count))
result = ''.join(compressed)
print(result)`
    }

    if (lowerTitle.includes('check if a string contains only digits')) {
      return `str = input()
if str.isdigit():
    print("Digits only")
else:
    print("Contains non-digits")`
    }

    if (lowerTitle.includes('convert string to uppercase')) {
      return `str = input()
print(str.upper())`
    }

    if (lowerTitle.includes('convert string to lowercase')) {
      return `str = input()
print(str.lower())`
    }

    if (lowerTitle.includes('find the substring in a string')) {
      return `text = input()
pattern = input()
index = text.find(pattern)
print(index)`
    }

    if (lowerTitle.includes('replace a substring in a string')) {
      return `text = input()
old_sub = input()
new_sub = input()
result = text.replace(old_sub, new_sub)
print(result)`
    }

    if (lowerTitle.includes('count the number of words in a string')) {
      return `str = input()
words = str.split()
print(len(words))`
    }

    if (lowerTitle.includes('remove duplicate characters from a string')) {
      return `str = input()
result = ''.join(dict.fromkeys(str))
print(result)`
    }

    if (lowerTitle.includes('check if a string is a valid email address')) {
      return `email = input()
if '@' in email and '.' in email:
    print("Valid")
else:
    print("Invalid")`
    }

    if (lowerTitle.includes('implement string permutation')) {
      return `import itertools
str = input()
perms = [''.join(p) for p in itertools.permutations(str)]
print(' '.join(perms))`
    }

    if (lowerTitle.includes('find all permutations of a string')) {
      return `import itertools
str = input()
perms = [''.join(p) for p in itertools.permutations(str)]
print(' '.join(perms))`
    }

    if (lowerTitle.includes('implement rabin-karp algorithm for string matching')) {
      return `def rabin_karp(text, pattern):
    n, m = len(text), len(pattern)
    if m > n:
        return []
    
    # Calculate hash for pattern
    pattern_hash = sum(ord(pattern[i]) * (256 ** (m-1-i)) for i in range(m))
    
    # Calculate hash for first window
    text_hash = sum(ord(text[i]) * (256 ** (m-1-i)) for i in range(m))
    
    results = []
    if text_hash == pattern_hash:
        results.append(0)
    
    # Slide the window
    for i in range(1, n-m+1):
        text_hash = (text_hash - ord(text[i-1]) * (256 ** (m-1))) * 256 + ord(text[i+m-1])
        if text_hash == pattern_hash:
            results.append(i)
    
    return results

text = input()
pattern = input()
indices = rabin_karp(text, pattern)
print(' '.join(map(str, indices)))`
    }

    if (lowerTitle.includes('implement kmp algorithm for string matching')) {
      return `def compute_lps(pattern):
    m = len(pattern)
    lps = [0] * m
    length = 0
    i = 1
    while i < m:
        if pattern[i] == pattern[length]:
            length += 1
            lps[i] = length
            i += 1
        else:
            if length != 0:
                length = lps[length-1]
            else:
                lps[i] = 0
                i += 1
    return lps

def kmp_search(text, pattern):
    n, m = len(text), len(pattern)
    lps = compute_lps(pattern)
    results = []
    i = j = 0
    while i < n:
        if pattern[j] == text[i]:
            i += 1
            j += 1
        if j == m:
            results.append(i - j)
            j = lps[j-1]
        elif i < n and pattern[j] != text[i]:
            if j != 0:
                j = lps[j-1]
            else:
                i += 1
    return results

text = input()
pattern = input()
indices = kmp_search(text, pattern)
print(' '.join(map(str, indices)))`
    }

    if (lowerTitle.includes('find the longest palindromic substring')) {
      return `def longest_palindrome(s):
    n = len(s)
    if n < 2:
        return s
    
    start = max_len = 0
    
    def expand_around_center(left, right):
        nonlocal start, max_len
        while left >= 0 and right < n and s[left] == s[right]:
            left -= 1
            right += 1
        current_len = right - left - 1
        if current_len > max_len:
            max_len = current_len
            start = left + 1
    
    for i in range(n):
        expand_around_center(i, i)  # Odd length
        expand_around_center(i, i+1)  # Even length
    
    return s[start:start+max_len]

str = input()
print(longest_palindrome(str))`
    }

    if (lowerTitle.includes('implement string to integer conversion')) {
      return `def atoi(s):
    s = s.strip()
    if not s:
        return 0
    
    sign = 1
    if s[0] == '-':
        sign = -1
        s = s[1:]
    elif s[0] == '+':
        s = s[1:]
    
    result = 0
    for char in s:
        if not char.isdigit():
            break
        result = result * 10 + int(char)
    
    return sign * result

str = input()
print(atoi(str))`
    }

    if (lowerTitle.includes('implement integer to string conversion')) {
      return `def itoa(num):
    if num == 0:
        return '0'
    
    sign = ''
    if num < 0:
        sign = '-'
        num = -num
    
    result = ''
    while num > 0:
        result = str(num % 10) + result
        num //= 10
    
    return sign + result

num = int(input())
print(itoa(num))`
    }

    if (lowerTitle.includes('find the edit distance between two strings')) {
      return `def edit_distance(s1, s2):
    m, n = len(s1), len(s2)
    dp = [[0] * (n+1) for _ in range(m+1)]
    
    for i in range(m+1):
        dp[i][0] = i
    for j in range(n+1):
        dp[0][j] = j
    
    for i in range(1, m+1):
        for j in range(1, n+1):
            if s1[i-1] == s2[j-1]:
                dp[i][j] = dp[i-1][j-1]
            else:
                dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])
    
    return dp[m][n]

s1, s2 = input().split()
print(edit_distance(s1, s2))`
    }
  }

  if (language === 'java') {
    if (lowerTitle.includes('swap two numbers')) {
      return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        
        int temp = a;
        a = b;
        b = temp;
        
        System.out.println(a + " " + b);
    }
}`
    }

    if (lowerTitle.includes('largest element in an array')) {
      return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] arr = new int[n];
        
        for (int i = 0; i < n; i++) {
            arr[i] = scanner.nextInt();
        }
        
        int max = arr[0];
        for (int i = 1; i < n; i++) {
            if (arr[i] > max) {
                max = arr[i];
            }
        }
        
        System.out.println(max);
    }
}`
    }

    if (lowerTitle.includes('second largest element in an array')) {
      return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] arr = new int[n];
        
        for (int i = 0; i < n; i++) {
            arr[i] = scanner.nextInt();
        }
        
        int max = Integer.MIN_VALUE;
        int secondMax = Integer.MIN_VALUE;
        
        for (int num : arr) {
            if (num > max) {
                secondMax = max;
                max = num;
            } else if (num > secondMax && num != max) {
                secondMax = num;
            }
        }
        
        System.out.println(secondMax);
    }
}`
    }

    if (lowerTitle.includes('sum of all elements in an array')) {
      return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] arr = new int[n];
        int sum = 0;
        
        for (int i = 0; i < n; i++) {
            arr[i] = scanner.nextInt();
            sum += arr[i];
        }
        
        System.out.println(sum);
    }
}`
    }

    if (lowerTitle.includes('check whether a number is positive or negative')) {
      return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int num = scanner.nextInt();
        
        if (num > 0) {
            System.out.println("Positive");
        } else if (num < 0) {
            System.out.println("Negative");
        } else {
            System.out.println("Zero");
        }
    }
}`
    }

    if (lowerTitle.includes('check whether a number is even or odd')) {
      return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int num = scanner.nextInt();
        
        if (num % 2 == 0) {
            System.out.println("Even");
        } else {
            System.out.println("Odd");
        }
    }
}`
    }

    if (lowerTitle.includes('count even and odd numbers in an array')) {
      return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] arr = new int[n];
        int evenCount = 0;
        
        for (int i = 0; i < n; i++) {
            arr[i] = scanner.nextInt();
            if (arr[i] % 2 == 0) {
                evenCount++;
            }
        }
        
        int oddCount = n - evenCount;
        System.out.println("Even: " + evenCount + ", Odd: " + oddCount);
    }
}`
    }

    if (lowerTitle.includes('reverse an array')) {
      return `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] arr = new int[n];
        
        for (int i = 0; i < n; i++) {
            arr[i] = scanner.nextInt();
        }
        
        for (int i = n - 1; i >= 0; i--) {
            System.out.print(arr[i] + " ");
        }
        System.out.println();
    }
}`
    }

    if (lowerTitle.includes('factorial')) {
      return `import java.util.Scanner;

public class Main {
    public static int factorial(int n) {
        if (n == 0 || n == 1) {
            return 1;
        }
        return n * factorial(n - 1);
    }
    
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        System.out.println(factorial(n));
    }
}`
    }

    if (lowerTitle.includes('fibonacci')) {
      return `import java.util.Scanner;

public class Main {
    public static int fibonacci(int n) {
        if (n <= 1) {
            return n;
        }
        return fibonacci(n - 1) + fibonacci(n - 2);
    }
    
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        
        for (int i = 0; i < n; i++) {
            System.out.print(fibonacci(i) + " ");
        }
        System.out.println();
    }
}`
    }
  }

  if (language === 'cpp') {
    if (lowerTitle.includes('swap two numbers')) {
      return `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    
    int temp = a;
    a = b;
    b = temp;
    
    cout << a << " " << b << endl;
    return 0;
}`
    }

    if (lowerTitle.includes('largest element in an array')) {
      return `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int arr[n];
    
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    
    int max = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
    }
    
    cout << max << endl;
    return 0;
}`
    }

    if (lowerTitle.includes('second largest element in an array')) {
      return `#include <iostream>
#include <climits>
using namespace std;

int main() {
    int n;
    cin >> n;
    int arr[n];
    
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    
    int max = INT_MIN;
    int secondMax = INT_MIN;
    
    for (int i = 0; i < n; i++) {
        if (arr[i] > max) {
            secondMax = max;
            max = arr[i];
        } else if (arr[i] > secondMax && arr[i] != max) {
            secondMax = arr[i];
        }
    }
    
    cout << secondMax << endl;
    return 0;
}`
    }

    if (lowerTitle.includes('sum of all elements in an array')) {
      return `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int arr[n];
    int sum = 0;
    
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
        sum += arr[i];
    }
    
    cout << sum << endl;
    return 0;
}`
    }

    if (lowerTitle.includes('check whether a number is positive or negative')) {
      return `#include <iostream>
using namespace std;

int main() {
    int num;
    cin >> num;
    
    if (num > 0) {
        cout << "Positive" << endl;
    } else if (num < 0) {
        cout << "Negative" << endl;
    } else {
        cout << "Zero" << endl;
    }
    
    return 0;
}`
    }

    if (lowerTitle.includes('check whether a number is even or odd')) {
      return `#include <iostream>
using namespace std;

int main() {
    int num;
    cin >> num;
    
    if (num % 2 == 0) {
        cout << "Even" << endl;
    } else {
        cout << "Odd" << endl;
    }
    
    return 0;
}`
    }

    if (lowerTitle.includes('count even and odd numbers in an array')) {
      return `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int arr[n];
    int evenCount = 0;
    
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
        if (arr[i] % 2 == 0) {
            evenCount++;
        }
    }
    
    int oddCount = n - evenCount;
    cout << "Even: " << evenCount << ", Odd: " << oddCount << endl;
    return 0;
}`
    }

    if (lowerTitle.includes('reverse an array')) {
      return `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int arr[n];
    
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    
    for (int i = n - 1; i >= 0; i--) {
        cout << arr[i] << " ";
    }
    cout << endl;
    
    return 0;
}`
    }

    if (lowerTitle.includes('factorial')) {
      return `#include <iostream>
using namespace std;

int factorial(int n) {
    if (n == 0 || n == 1) {
        return 1;
    }
    return n * factorial(n - 1);
}

int main() {
    int n;
    cin >> n;
    cout << factorial(n) << endl;
    return 0;
}`
    }

    if (lowerTitle.includes('fibonacci')) {
      return `#include <iostream>
using namespace std;

int fibonacci(int n) {
    if (n <= 1) {
        return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main() {
    int n;
    cin >> n;
    
    for (int i = 0; i < n; i++) {
        cout << fibonacci(i) << " ";
    }
    cout << endl;
    
    return 0;
}`
    }
  }

  if (language === 'javascript') {
    if (lowerTitle.includes('swap two numbers')) {
      return `const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim().split(' ');
let a = parseInt(input[0]);
let b = parseInt(input[1]);

let temp = a;
a = b;
b = temp;

console.log(a, b);`
    }

    if (lowerTitle.includes('largest element in an array')) {
      return `const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim().split('\n');
const n = parseInt(input[0]);
const arr = input[1].trim().split(' ').map(Number);

const maxElement = Math.max(...arr);
console.log(maxElement);`
    }

    if (lowerTitle.includes('second largest element in an array')) {
      return `const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim().split('\n');
const n = parseInt(input[0]);
const arr = input[1].trim().split(' ').map(Number);

arr.sort((a, b) => b - a);
console.log(arr[1]);`
    }

    if (lowerTitle.includes('sum of all elements in an array')) {
      return `const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim().split('\n');
const n = parseInt(input[0]);
const arr = input[1].trim().split(' ').map(Number);

const sum = arr.reduce((acc, curr) => acc + curr, 0);
console.log(sum);`
    }

    if (lowerTitle.includes('check whether a number is positive or negative')) {
      return `const fs = require('fs');
const num = parseInt(fs.readFileSync(0, 'utf-8').trim());

if (num > 0) {
    console.log("Positive");
} else if (num < 0) {
    console.log("Negative");
} else {
    console.log("Zero");
}`
    }

    if (lowerTitle.includes('check whether a number is even or odd')) {
      return `const fs = require('fs');
const num = parseInt(fs.readFileSync(0, 'utf-8').trim());

if (num % 2 === 0) {
    console.log("Even");
} else {
    console.log("Odd");
}`
    }

    if (lowerTitle.includes('count even and odd numbers in an array')) {
      return `const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim().split('\n');
const n = parseInt(input[0]);
const arr = input[1].trim().split(' ').map(Number);

const evenCount = arr.filter(x => x % 2 === 0).length;
const oddCount = n - evenCount;
console.log(\`Even: \${evenCount}, Odd: \${oddCount}\`);`
    }

    if (lowerTitle.includes('reverse an array')) {
      return `const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim().split('\n');
const n = parseInt(input[0]);
const arr = input[1].trim().split(' ').map(Number);

arr.reverse();
console.log(arr.join(' '));`
    }

    if (lowerTitle.includes('factorial')) {
      return `const fs = require('fs');

function factorial(n) {
    if (n === 0 || n === 1) {
        return 1;
    }
    return n * factorial(n - 1);
}

const n = parseInt(fs.readFileSync(0, 'utf-8').trim());
console.log(factorial(n));`
    }

    if (lowerTitle.includes('fibonacci')) {
      return `const fs = require('fs');

function fibonacci(n) {
    if (n <= 1) {
        return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
}

const n = parseInt(fs.readFileSync(0, 'utf-8').trim());
const result = [];
for (let i = 0; i < n; i++) {
    result.push(fibonacci(i));
}
console.log(result.join(' '));`
    }
  }

  // Default fallback
  const comment = language === 'python' ? '#' : '//'
  return `${comment} Write your ${language} code here`
}

export default function CodingProblemPage() {
  const params = useParams()
  const topic = params.topic as string
  const id = parseInt(params.id as string)
  const formattedTopicName = topic.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

  const [problem, setProblem] = useState<Problem | null>(null)
  const [loading, setLoading] = useState(true)
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState<SupportedExecutionLanguage>('python')
  const [output, setOutput] = useState('Run the code to see results.')
  const [isRunning, setIsRunning] = useState(false)
  const [testResults, setTestResults] = useState<{ passed: number; total: number } | null>(null)
  const [fontSize, setFontSize] = useState(14)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [allPassed, setAllPassed] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [submissionModal, setSubmissionModal] = useState<{
    open: boolean
    status: 'failed' | 'error'
    title: string
    message?: string
  }>({
    open: false,
    status: 'failed',
    title: '',
  })
  const editorRef = useRef<any>(null)

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        setLoading(true)
        setProblem(null)
        setOutput('Run the code to see results.')
        setTestResults(null)
        setAllPassed(false)
        setIsCompleted(false)
        setShowHint(false)
        setShowSuccessPopup(false)
        setSubmissionModal(prev => ({ ...prev, open: false }))

        const topicProblems = problemsData[topic] || []
        const foundProblem = topicProblems.find((p: Problem) => p.id === id)
        if (foundProblem) {
          setProblem(foundProblem)
          
          // Try to load previously saved code
          const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          const savedCode = localStorage.getItem(`code-${slug}-${id}`)
          
          if (savedCode) {
            setCode(savedCode)
          } else if (language === 'javascript') {
            setCode(`const fs = require('fs');\n\n// Write your solution here\n`)
          } else {
            setCode('# Write your python code here')
          }
        }
      } catch (error) {
        console.error('Error fetching problem:', error)
      } finally {
        setLoading(false)
      }
    }

    if (topic && id) {
      fetchProblem()
    }
  }, [topic, id])

  useEffect(() => {
    const checkCompleted = async () => {
      try {
        const submissions = await fetchProblemSubmissions();
          const fullProblemId = `coding-${topic}-${id}`;
          const isSolved = submissions.some((sub: any) => sub.problem_id === fullProblemId);
          setIsCompleted(isSolved);
      } catch (error) {
        console.error('Error fetching submissions:', error);
      }
    };

    if (topic && id) {
      checkCompleted();
    }
  }, [topic, id])

  useEffect(() => {
    if (showHint && problem) {
      // Show problem-specific hint code (full solution)
      const code = topicHandlers[topic] ? topicHandlers[topic].getDefaultCodeForProblem(problem.title, language) : getDefaultCodeForProblem(problem.title, language)
      setCode(code)
    } else if (language === 'javascript' && problem && !showHint) {
      // Show basic JavaScript template when language is JavaScript and hint is not shown
      setCode(`const fs = require('fs');

// Write your solution here
`)
    } else if (!problem) {
      setCode('')
    }
  }, [showHint, language, problem, topic])

  // Reset test results when code changes after successful submission
  const handleCodeChange = (value: string | undefined) => {
    const newCode = value || ''
    setCode(newCode)
    
    // Save code to localStorage
    const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    localStorage.setItem(`code-${slug}-${id}`, newCode)
    
    // If code has been modified after successful submission, reset the passed state
    if (isCompleted && allPassed) {
      setAllPassed(false)
      setTestResults(null)
      setOutput('Run the code again to validate your changes.')
    }
  }

  const problemDetails = problem ? (topicHandlers[topic] ? topicHandlers[topic].getProblemDetails(problem.title) : getProblemDetails(problem.title)) : {
    explanation: 'Loading...',
    inputFormat: 'Loading...',
    outputFormat: 'Loading...',
    sampleInput: 'Loading...',
    sampleOutput: 'Loading...'
  }

  const testCases = problem ? (topicHandlers[topic] ? topicHandlers[topic].getTestCasesForProblem(problem.title) : getTestCasesForProblem(problem.title)) : []

  const submitCode = async () => {
    if (!testResults) {
      setSubmissionModal({
        open: true,
        status: 'failed',
        title: 'Run Test Cases First',
        message: 'Please run your code before submitting so we can validate the test cases.',
      })
      return
    }

    if (!allPassed) {
      setSubmissionModal({
        open: true,
        status: 'failed',
        title: 'Wrong Answer',
        message: 'Some test cases failed. Please fix them before submitting.',
      })
      return
    }

    try {
      await createProblemSubmission({
        problemType: 'coding',
        topic,
        problemId: id,
        language,
        code,
        status: allPassed ? 'passed' : 'submitted',
      })

      const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      localStorage.setItem(`code-${slug}-${id}`, code)
      setIsCompleted(true)
      setShowSuccessPopup(true)
    } catch (error) {
      console.error('Error submitting problem:', error)
      setSubmissionModal({
        open: true,
        status: 'error',
        title: 'Submission Error',
        message: error instanceof Error ? error.message : 'Failed to save your solution.',
      })
      // Do not set as completed if submission failed
      // Still save code to localStorage as draft
      const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      localStorage.setItem(`code-${slug}-${id}`, code)
    }
  }

  const runCode = async () => {
    setIsRunning(true)
    setOutput('Running code...')
    setTestResults(null)

    const results: string[] = []
    let passedCount = 0

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i]
      try {
        const runResult = await executeCode({
          language,
          code,
          input: testCase.input,
        })

        if (runResult.stderr) {
          results.push(`Test ${i + 1}: Error - ${runResult.stderr}`)
        } else {
          const userOutput = String(runResult.stdout || '').replace(/\r\n/g, '\n')
          const expectedOutput = testCase.expectedOutput.replace(/\r\n/g, '\n')
          const passed = judge(userOutput, expectedOutput)

          if (passed) {
            results.push(`Test ${i + 1}: PASSED`)
            passedCount++
          } else {
            results.push(`Test ${i + 1}: FAILED - Expected: "${expectedOutput.trim()}", Got: "${userOutput.trim()}"`)
          }
        }
      } catch (error) {
        results.push(`Test ${i + 1}: Error - ${error}`)
      }
    }

    setTestResults({ passed: passedCount, total: testCases.length })
    setOutput(results.join('\n'))
    setAllPassed(passedCount === testCases.length)
    setIsRunning(false)
  }

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading problem...</p>
        </div>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Problem Not Found</h1>
          <p className="text-gray-600 dark:text-gray-400">The requested problem could not be found.</p>
        </div>
      </div>
    )
  }

  const topicProblems = problemsData[topic] || []
  const currentProblemIndex = topicProblems.findIndex((p: Problem) => p.id === id)
  const nextProblem = currentProblemIndex >= 0 ? topicProblems[currentProblemIndex + 1] : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-950">
      {/* Header Banner for Completed Problems */}
      {problem?.solved && (
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 border-b border-purple-200 dark:border-purple-700 px-4 py-4">
          <div className="container mx-auto">
            <div className="flex items-center gap-3">
              <span className="text-2xl">✓</span>
              <div>
                <p className="font-semibold text-purple-900 dark:text-purple-200">Previously Solved</p>
                <p className="text-sm text-purple-700 dark:text-purple-300">You can re-solve this problem to practice or improve your solution.</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Coding Problem</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">{problem.title}</p>
          </div>
          <Link to={`/learn-practice/${topic}`}>
            <Button variant="outline" className="cursor-pointer !bg-white hover:!bg-blue-50 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700">Back to {formattedTopicName}</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-8rem)]">
          {/* Left Panel - Problem Description */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col overflow-y-auto">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{problem.title}</h2>
                {isCompleted && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                    Completed
                  </span>
                )}
              </div>
              <span className={`inline-flex w-fit mt-3 items-center px-3 py-1 rounded-full text-xs font-medium ${
                problem.difficulty === 'Easy' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-700' :
                problem.difficulty === 'Medium' ? 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-700' :
                'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700'
              }`}>
                {problem.difficulty}
              </span>

              <div className="space-y-4 mt-6">
                <div>
                  <h3 className="font-semibold mb-2">Problem Explanation</h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {problemDetails.explanation}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 mt-2">
                    <strong>Input Format:</strong> {problemDetails.inputFormat}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 mt-2">
                    <strong>Output Format:</strong> {problemDetails.outputFormat}
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Sample Input</h3>
                  <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md font-mono text-sm">
                    {problemDetails.sampleInput.split('\n').map((line: string, index: number) => (
                      <div key={index}>{line}</div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Sample Output</h3>
                  <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md font-mono text-sm">
                    {problemDetails.sampleOutput}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Testcases</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Your code will be tested against multiple test cases automatically when you run it.</p>
                </div>

                {/* Test Results */}
                {testResults && (
                  <div>
                    <h3 className="font-semibold mb-2">Test Results</h3>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                      <div className="text-sm">
                        <div className="space-y-1">
                          <p className="text-green-600 dark:text-green-400 font-medium">
                            Passed: {testResults.passed}
                          </p>
                          <p className="text-red-600 dark:text-red-400 font-medium">
                            Failed: {testResults.total - testResults.passed}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-auto pt-6">
                <Button
                  variant="outline"
                  className="!bg-white hover:!bg-blue-50 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700"
                  asChild
                >
                  <Link to={`/learn-practice/${topic}`}>Back to Problems</Link>
                </Button>
              </div>
          </div>

          {/* Right Panel - Code Editor */}
          <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col ${isFullscreen ? 'fixed inset-0 z-50 bg-white p-4' : ''}`}>
            {/* Editor Header */}
            <div className="flex items-center justify-between bg-white dark:bg-gray-800 pb-4 rounded-lg border-b">
              <h2 className="text-lg font-semibold">Code Editor</h2>
              <div className="flex items-center gap-2">
                {(language === 'python' || language === 'javascript') && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="!bg-gray-200 !text-black px-4 py-2 rounded transition hover:!bg-gray-300"
                    onClick={() => setShowHint(!showHint)}
                  >
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="!bg-gray-200 !text-black px-4 py-2 rounded transition hover:!bg-gray-300"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                >
                  {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                </Button>
              </div>
            </div>

            {showHint && (
              <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg p-3">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  💡 <strong>Hint : </strong>A solution template has been loaded. Use this as a starting point and complete the implementation.<br/>
                  <em>Click again to load problem-specific code if available.</em>
                </p>
              </div>
            )}

            {/* Code Editor */}
            <div className={`bg-white dark:bg-gray-800 border rounded-lg overflow-hidden mt-4 ${isFullscreen ? 'h-[calc(100vh-120px)]' : ''}`}>
              <Editor
                key={`${topic}-${id}-${language}`}
                height={isFullscreen ? "100%" : "400px"}
                language={language}
                value={code}
                onChange={handleCodeChange}
                onMount={handleEditorDidMount}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize,
                  lineNumbers: 'on',
                  roundedSelection: false,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>

            {!isFullscreen && (
              <>
                {/* Output / Console Area */}
                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle className="text-sm">Output</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-black border border-slate-700 p-4 rounded-md text-sm font-mono whitespace-pre-wrap break-words h-[2800px] max-h-[280px] overflow-y-auto overflow-x-auto">
  {output.split('\n').map((line, i) => (
    <div
      key={i}
      className={
        line.includes('FAILED') || line.includes('Error')
          ? 'text-red-400'
          : line.includes('PASSED')
          ? 'text-green-400'
          : 'text-white'
      }
    >
      {line}
    </div>
  ))}
</pre>
                  </CardContent>
                </Card>

                {/* Bottom Controls */}
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between bg-white dark:bg-gray-800 p-4 rounded-lg border mt-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      onClick={runCode}
                      disabled={isRunning}
                      className="!bg-blue-600 hover:!bg-blue-700 !text-white px-4 py-2 rounded transition"
                    >
                      {isRunning ? 'Running...' : 'Run Code'}
                    </Button>
                    <Button
                      disabled={isRunning || code.trim().length === 0}
                      onClick={submitCode}
                      className="!bg-green-600 hover:!bg-green-700 !text-white px-4 py-2 rounded transition !border-green-600 disabled:!bg-slate-400 disabled:!text-white disabled:!border-slate-400 disabled:opacity-100"
                    >
                      {isCompleted ? 'Submit Code' : 'Save & Submit'}
                    </Button>
                    {isCompleted && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="!bg-gray-700 !text-white px-4 py-2 rounded transition hover:!bg-gray-800"
                        onClick={() => {
                          setCode('')
                          setAllPassed(false)
                          setTestResults(null)
                          setOutput('Run the code to see results.')
                          setIsCompleted(false)
                          setShowSuccessPopup(false)
                        }}
                      >
                        Clear & Start Over
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setFontSize(Math.max(10, fontSize - 2))}
                        className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                      >
                        A-
                      </button>
                      <span className="text-sm">{fontSize}px</span>
                      <button
                        onClick={() => setFontSize(Math.min(24, fontSize + 2))}
                        className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                      >
                        A+
                      </button>
                    </div>

                    <Select value={language} onValueChange={(value) => setLanguage(value as SupportedExecutionLanguage)}>
                      <SelectTrigger className="w-full sm:w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Success Popup */}
      <SubmissionSuccessPopup
        isOpen={showSuccessPopup}
        onClose={() => setShowSuccessPopup(false)}
        title="Coding Problem Solved!"
        subtitle="Code Executed Successfully!"
        message="Your code has been saved and marked as completed. Great job on this problem."
        primaryButtonText="Continue Coding"
        secondaryButtonText={nextProblem ? 'Next Question ->' : undefined}
        secondaryActionHref={nextProblem ? `/coding-problem/${topic}/${nextProblem.id}` : undefined}
        onSecondaryAction={
          nextProblem
            ? () => {
                setShowSuccessPopup(false)
              }
            : undefined
        }
      />

      {submissionModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setSubmissionModal(prev => ({ ...prev, open: false }))}
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl border p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
                    submissionModal.status === 'failed'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  {submissionModal.status === 'failed' ? 'Wrong Answer' : 'Submission Error'}
                </div>
                {submissionModal.message && (
                  <div className="mt-3 text-sm text-gray-700">
                    {submissionModal.message}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSubmissionModal(prev => ({ ...prev, open: false }))}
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

