export interface Problem {
  id: number
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  solved: boolean
  details?: {
    explanation: string
    inputFormat: string
    outputFormat: string
    sampleInput: string
    sampleOutput: string
  }
  testCases?: {
    input: string
    expectedOutput: string
    description: string
  }[]
}

export const problemsData: Record<string, Problem[]> = {
  "conditional-statements-loops": [
    {
      "id": 1,
      "title": "Write a program to swap two numbers using a temporary variable.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads two integers separated by a space, swaps their values using a temporary variable, and prints the swapped values.",
        "inputFormat": "Two integers separated by a single space.",
        "outputFormat": "Print the two integers after swapping, separated by a single space. No extra spaces or newlines.",
        "sampleInput": "5 10",
        "sampleOutput": "10 5"
      },
      "testCases": [
        {
          "input": "5 10",
          "expectedOutput": "10 5",
          "description": "Swap two positive integers"
        },
        {
          "input": "15 0",
          "expectedOutput": "0 15",
          "description": "Swap integer with zero"
        },
        {
          "input": "-3 20",
          "expectedOutput": "20 -3",
          "description": "Swap negative and positive integer"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to check whether a number is positive or negative.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads an integer and determines whether it is positive, negative, or zero.",
        "inputFormat": "A single integer.",
        "outputFormat": "Print \"Positive\" if the number is greater than 0, \"Negative\" if less than 0, or \"Zero\" if equal to 0.",
        "sampleInput": "5",
        "sampleOutput": "Positive"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "Positive",
          "description": "Positive number"
        },
        {
          "input": "-3",
          "expectedOutput": "Negative",
          "description": "Negative number"
        },
        {
          "input": "0",
          "expectedOutput": "Zero",
          "description": "Zero"
        },
        {
          "input": "100",
          "expectedOutput": "Positive",
          "description": "Large positive"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to check whether a number is even or odd.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads an integer and determines whether it is even or odd.",
        "inputFormat": "A single integer.",
        "outputFormat": "Print \"Even\" if the number is divisible by 2, otherwise print \"Odd\".",
        "sampleInput": "4",
        "sampleOutput": "Even"
      },
      "testCases": [
        {
          "input": "4",
          "expectedOutput": "Even",
          "description": "Even number"
        },
        {
          "input": "7",
          "expectedOutput": "Odd",
          "description": "Odd number"
        },
        {
          "input": "0",
          "expectedOutput": "Even",
          "description": "Zero"
        },
        {
          "input": "100",
          "expectedOutput": "Even",
          "description": "Large even"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to find largest of two numbers.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads two integers and finds the largest among them.",
        "inputFormat": "Two integers separated by a space.",
        "outputFormat": "Print the largest number.",
        "sampleInput": "5 10",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "5 10",
          "expectedOutput": "10",
          "description": "First number larger"
        },
        {
          "input": "15 7",
          "expectedOutput": "15",
          "description": "Second number larger"
        },
        {
          "input": "5 5",
          "expectedOutput": "5",
          "description": "Equal numbers"
        },
        {
          "input": "-3 2",
          "expectedOutput": "2",
          "description": "Negative and positive"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to check whether a character is vowel or consonant.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads a character and determines whether it is a vowel or consonant.",
        "inputFormat": "A single character.",
        "outputFormat": "Print \"Vowel\" if the character is a, e, i, o, u, A, E, I, O, U, otherwise \"Consonant\".",
        "sampleInput": "a",
        "sampleOutput": "Vowel"
      },
      "testCases": [
        {
          "input": "a",
          "expectedOutput": "Vowel",
          "description": "Lowercase vowel"
        },
        {
          "input": "B",
          "expectedOutput": "Consonant",
          "description": "Uppercase consonant"
        },
        {
          "input": "e",
          "expectedOutput": "Vowel",
          "description": "Another vowel"
        },
        {
          "input": "z",
          "expectedOutput": "Consonant",
          "description": "Another consonant"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to check whether a number is divisible by 5 and 11.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads an integer and checks if it is divisible by both 5 and 11.",
        "inputFormat": "A single integer.",
        "outputFormat": "Print \"Divisible\" if divisible by both 5 and 11, otherwise \"Not Divisible\".",
        "sampleInput": "55",
        "sampleOutput": "Divisible"
      },
      "testCases": [
        {
          "input": "55",
          "expectedOutput": "Divisible",
          "description": "Divisible by both"
        },
        {
          "input": "5",
          "expectedOutput": "Not Divisible",
          "description": "Only divisible by 5"
        },
        {
          "input": "11",
          "expectedOutput": "Not Divisible",
          "description": "Only divisible by 11"
        },
        {
          "input": "22",
          "expectedOutput": "Not Divisible",
          "description": "Not divisible by either"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to convert temperature from Celsius to Fahrenheit.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program that converts Celsius to Fahrenheit.",
        "inputFormat": "A floating-point number representing Celsius.",
        "outputFormat": "Print Fahrenheit with 2 decimal places.",
        "sampleInput": "25",
        "sampleOutput": "77.00"
      },
      "testCases": [
        {
          "input": "0",
          "expectedOutput": "32.00",
          "description": "0°C to Fahrenheit"
        },
        {
          "input": "100",
          "expectedOutput": "212.00",
          "description": "100°C to Fahrenheit"
        },
        {
          "input": "25",
          "expectedOutput": "77.00",
          "description": "25°C to Fahrenheit"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to calculate grade based on marks.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads marks and calculates grade: 90-100:A, 80-89:B, 70-79:C, 60-69:D, below 60:F.",
        "inputFormat": "A single integer representing marks (0-100).",
        "outputFormat": "Print the grade (A, B, C, D, or F).",
        "sampleInput": "85",
        "sampleOutput": "B"
      },
      "testCases": [
        {
          "input": "95",
          "expectedOutput": "A",
          "description": "Grade A"
        },
        {
          "input": "85",
          "expectedOutput": "B",
          "description": "Grade B"
        },
        {
          "input": "75",
          "expectedOutput": "C",
          "description": "Grade C"
        },
        {
          "input": "65",
          "expectedOutput": "D",
          "description": "Grade D"
        },
        {
          "input": "45",
          "expectedOutput": "F",
          "description": "Grade F"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to calculate electricity bill based on units consumed.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate the electricity bill based on the number of units consumed. The billing uses progressive slabs: the first 50 units are charged at $0.50 per unit, the next 100 units (51–150) are charged at $0.75 per unit, the next 100 units (151–250) are charged at $1.20 per unit, and any units above 250 are charged at $1.50 per unit.",
        "inputFormat": "A single integer representing the total number of units consumed.",
        "outputFormat": "Print the total electricity bill amount with exactly 2 decimal places.",
        "sampleInput": "100",
        "sampleOutput": "62.50"
      },
      "testCases": [
        {
          "input": "50",
          "expectedOutput": "25.00",
          "description": "50 units"
        },
        {
          "input": "100",
          "expectedOutput": "62.50",
          "description": "100 units"
        },
        {
          "input": "200",
          "expectedOutput": "160.00",
          "description": "200 units"
        },
        {
          "input": "300",
          "expectedOutput": "295.00",
          "description": "300 units"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to create a simple calculator using switch.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads two numbers and operator (+, -, *, /) and performs calculation using switch.",
        "inputFormat": "Two integers and a character operator separated by spaces.",
        "outputFormat": "Print the result of the operation.",
        "sampleInput": "10 5 +",
        "sampleOutput": "15"
      },
      "testCases": [
        {
          "input": "10 5 +",
          "expectedOutput": "15",
          "description": "Addition"
        },
        {
          "input": "10 5 -",
          "expectedOutput": "5",
          "description": "Subtraction"
        },
        {
          "input": "10 5 *",
          "expectedOutput": "50",
          "description": "Multiplication"
        },
        {
          "input": "10 5 /",
          "expectedOutput": "2",
          "description": "Division"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to display day of the week using switch.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads number (1-7) and displays day name using switch.",
        "inputFormat": "A single integer (1-7).",
        "outputFormat": "Print the day name.",
        "sampleInput": "1",
        "sampleOutput": "Monday"
      },
      "testCases": [
        {
          "input": "1",
          "expectedOutput": "Monday",
          "description": "Day 1"
        },
        {
          "input": "5",
          "expectedOutput": "Friday",
          "description": "Day 5"
        },
        {
          "input": "7",
          "expectedOutput": "Sunday",
          "description": "Day 7"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to display month name using switch.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads an integer (1-12) and displays the month name using switch.",
        "inputFormat": "A single integer (1-12).",
        "outputFormat": "Print the month name.",
        "sampleInput": "3",
        "sampleOutput": "March"
      }
    },
    {
      "id": 13,
      "title": "Write a program to implement menu-driven program using switch.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that performs a calculation based on a menu choice using a switch statement. Menu options: 1.Add 2.Subtract 3.Multiply 4.Divide 5.Exit. If the choice is 1–4, read two numbers and perform the operation. If the choice is 5, print \"Exiting the program.\". If the choice is invalid, print \"Invalid choice. Please try again.\".",
        "inputFormat": "First line: menu choice (1–5). If choice is 1–4, the next two lines contain the numbers.",
        "outputFormat": "For choices 1–4 print \"Result: X\". For choice 5 print \"Exiting the program.\". For invalid choice print \"Invalid choice. Please try again.\".",
        "sampleInput": "3\n5\n4",
        "sampleOutput": "Result: 20"
      }
    },
    {
      "id": 14,
      "title": "Write a program to print numbers from 1 to N.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads n and prints numbers from 1 to n.",
        "inputFormat": "A single integer n.",
        "outputFormat": "Print numbers from 1 to n separated by spaces.",
        "sampleInput": "5",
        "sampleOutput": "1 2 3 4 5"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "1 2 3 4 5",
          "description": "N = 5"
        },
        {
          "input": "3",
          "expectedOutput": "1 2 3",
          "description": "N = 3"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "N = 1"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to print even numbers between 1 and N.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads n and prints even numbers between 1 and n.",
        "inputFormat": "A single integer n.",
        "outputFormat": "Print even numbers separated by spaces.",
        "sampleInput": "10",
        "sampleOutput": "2 4 6 8 10"
      },
      "testCases": [
        {
          "input": "10",
          "expectedOutput": "2 4 6 8 10",
          "description": "N = 10"
        },
        {
          "input": "5",
          "expectedOutput": "2 4",
          "description": "N = 5"
        },
        {
          "input": "1",
          "expectedOutput": "",
          "description": "N = 1 (no even numbers)"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to print multiplication table of a number.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads an integer n and prints its multiplication table up to 10. Each line should be in the format \"n x i = result\".",
        "inputFormat": "A single integer n.",
        "outputFormat": "Print 10 lines, each in the format \"n x i = result\", where i ranges from 1 to 10.",
        "sampleInput": "5",
        "sampleOutput": "5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25\n5 x 6 = 30\n5 x 7 = 35\n5 x 8 = 40\n5 x 9 = 45\n5 x 10 = 50"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25\n5 x 6 = 30\n5 x 7 = 35\n5 x 8 = 40\n5 x 9 = 45\n5 x 10 = 50",
          "description": "Table of 5"
        },
        {
          "input": "3",
          "expectedOutput": "3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15\n3 x 6 = 18\n3 x 7 = 21\n3 x 8 = 24\n3 x 9 = 27\n3 x 10 = 30",
          "description": "Table of 3"
        },
        {
          "input": "7",
          "expectedOutput": "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70",
          "description": "Table of 7"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to that reads n and calculate factorial of a number using for loop.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads n and calculates factorial using for loop.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 12).",
        "outputFormat": "Print the factorial of n.",
        "sampleInput": "5",
        "sampleOutput": "120"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "120",
          "description": "Factorial of 5"
        },
        {
          "input": "0",
          "expectedOutput": "1",
          "description": "Factorial of 0"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Factorial of 1"
        },
        {
          "input": "3",
          "expectedOutput": "6",
          "description": "Factorial of 3"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to calculate sum of first N natural numbers.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads n and calculates sum of first n natural numbers.",
        "inputFormat": "A single integer n.",
        "outputFormat": "Print the sum.",
        "sampleInput": "5",
        "sampleOutput": "15"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "15",
          "description": "Sum of first 5 numbers"
        },
        {
          "input": "10",
          "expectedOutput": "55",
          "description": "Sum of first 10 numbers"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Sum of first 1 number"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to check if a number is prime.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads a number and checks if it is prime.",
        "inputFormat": "A single integer n (> 1).",
        "outputFormat": "Print \"Prime\" or \"Not Prime\".",
        "sampleInput": "7",
        "sampleOutput": "Prime"
      },
      "testCases": [
        {
          "input": "7",
          "expectedOutput": "Prime",
          "description": "Prime number"
        },
        {
          "input": "4",
          "expectedOutput": "Not Prime",
          "description": "Not prime number"
        },
        {
          "input": "1",
          "expectedOutput": "Not Prime",
          "description": "1 is not prime"
        },
        {
          "input": "2",
          "expectedOutput": "Prime",
          "description": "2 is prime"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to generate Fibonacci series.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads n and prints first n Fibonacci numbers.",
        "inputFormat": "A single integer n.",
        "outputFormat": "Print Fibonacci numbers separated by spaces.",
        "sampleInput": "5",
        "sampleOutput": "0 1 1 2 3"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "0 1 1 2 3",
          "description": "First 5 fibonacci numbers"
        },
        {
          "input": "8",
          "expectedOutput": "0 1 1 2 3 5 8 13",
          "description": "First 8 fibonacci numbers"
        },
        {
          "input": "1",
          "expectedOutput": "0",
          "description": "First 1 fibonacci number"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to find GCD of two numbers.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads two numbers and finds their GCD.",
        "inputFormat": "Two integers separated by space.",
        "outputFormat": "Print the GCD.",
        "sampleInput": "12 18",
        "sampleOutput": "6"
      },
      "testCases": [
        {
          "input": "12 18",
          "expectedOutput": "6",
          "description": "GCD of 12 and 18"
        },
        {
          "input": "7 5",
          "expectedOutput": "1",
          "description": "GCD of 7 and 5"
        },
        {
          "input": "100 75",
          "expectedOutput": "25",
          "description": "GCD of 100 and 75"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to reverse a number using while loop.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads a number and reverses its digits using while loop.",
        "inputFormat": "A single integer.",
        "outputFormat": "Print the reversed number.",
        "sampleInput": "123",
        "sampleOutput": "321"
      },
      "testCases": [
        {
          "input": "123",
          "expectedOutput": "321",
          "description": "Reverse 123"
        },
        {
          "input": "100",
          "expectedOutput": "1",
          "description": "Reverse 100"
        },
        {
          "input": "5",
          "expectedOutput": "5",
          "description": "Reverse single digit"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to check whether a number is palindrome.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads a number and checks if it is palindrome.",
        "inputFormat": "A single integer.",
        "outputFormat": "Print \"Palindrome\" or \"Not Palindrome\".",
        "sampleInput": "121",
        "sampleOutput": "Palindrome"
      },
      "testCases": [
        {
          "input": "121",
          "expectedOutput": "Palindrome",
          "description": "Palindrome number"
        },
        {
          "input": "123",
          "expectedOutput": "Not Palindrome",
          "description": "Not palindrome"
        },
        {
          "input": "1",
          "expectedOutput": "Palindrome",
          "description": "Single digit"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to check whether a number is Armstrong number.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads a number and checks if it is Armstrong number.",
        "inputFormat": "A single integer.",
        "outputFormat": "Print \"Armstrong\" or \"Not Armstrong\".",
        "sampleInput": "153",
        "sampleOutput": "Armstrong"
      },
      "testCases": [
        {
          "input": "153",
          "expectedOutput": "Armstrong",
          "description": "Armstrong number"
        },
        {
          "input": "123",
          "expectedOutput": "Not Armstrong",
          "description": "Not Armstrong number"
        },
        {
          "input": "1",
          "expectedOutput": "Armstrong",
          "description": "Single digit Armstrong"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to count digits in a number.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads a number and counts its digits.",
        "inputFormat": "A single integer.",
        "outputFormat": "Print the count of digits.",
        "sampleInput": "12345",
        "sampleOutput": "5"
      },
      "testCases": [
        {
          "input": "123",
          "expectedOutput": "3",
          "description": "3 digits"
        },
        {
          "input": "1000",
          "expectedOutput": "4",
          "description": "4 digits"
        },
        {
          "input": "0",
          "expectedOutput": "1",
          "description": "Zero has 1 digit"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to find sum of digits of a number.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads a number and calculates sum of its digits.",
        "inputFormat": "A single integer.",
        "outputFormat": "Print the sum of digits.",
        "sampleInput": "123",
        "sampleOutput": "6"
      },
      "testCases": [
        {
          "input": "123",
          "expectedOutput": "6",
          "description": "Sum of 1+2+3"
        },
        {
          "input": "100",
          "expectedOutput": "1",
          "description": "Sum of 1+0+0"
        },
        {
          "input": "5",
          "expectedOutput": "5",
          "description": "Single digit"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to demonstrate do-while loop.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program that demonstrates a do-while loop. Print a message indicating the start of the demonstration, then print \"Iteration 1\" to \"Iteration 5\", and finally print \"Loop completed\".",
        "inputFormat": "No input required.",
        "outputFormat": "First print the demonstration message, then print five iterations on separate lines, and finally print \"Loop completed\".",
        "sampleInput": "-",
        "sampleOutput": "Demonstrating do-while loop equivalent:\nIteration 1\nIteration 2\nIteration 3\nIteration 4\nIteration 5\nLoop completed"
      },
      "testCases": [
        {
          "input": "",
          "expectedOutput": "\n1\n2\n3\n4\n5",
          "description": "Do-while demonstration"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to display menu until user chooses exit.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program that repeatedly reads a menu choice and performs an operation until the user chooses exit. If the choice is 1, read two integers and print their sum. If the choice is 3, exit the program.",
        "inputFormat": "Multiple lines of input. Each iteration starts with a choice. If the choice is 1, the next line contains two integers separated by space.",
        "outputFormat": "Print the result of the operation. When the user chooses exit, print \"Exiting...\".",
        "sampleInput": "1\n10 5\n3",
        "sampleOutput": "15"
      },
      "testCases": [
        {
          "input": "1\n10 5\n3",
          "expectedOutput": "15",
          "description": "Addition then exit"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to validate user input using do-while loop.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program that repeatedly asks the user to enter a number between 1 and 10. Continue asking until the user enters a valid number.",
        "inputFormat": "Multiple integers entered one per line.",
        "outputFormat": "Print \"Valid input\" once the user enters a number between 1 and 10.",
        "sampleInput": "15\n0\n7",
        "sampleOutput": "Valid input"
      },
      "testCases": [
        {
          "input": "15\n0\n7",
          "expectedOutput": "Valid input",
          "description": "User enters invalid numbers before entering a valid number"
        },
        {
          "input": "5",
          "expectedOutput": "Valid input",
          "description": "User enters a valid number on the first attempt"
        },
        {
          "input": "20\n-3\n10",
          "expectedOutput": "Valid input",
          "description": "User enters numbers outside range before valid input"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to print a right triangle pattern of stars.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program that reads an integer N and prints a right triangle pattern of stars with N rows. The first row has 1 star, the second has 2, ..., and the N-th row has N stars.",
        "inputFormat": "A single integer N.",
        "outputFormat": "Print N lines representing the right-angled triangle. Each line i (1-indexed) contains i stars (*) without spaces.",
        "sampleInput": "3",
        "sampleOutput": "*\n**\n***"
      },
      "testCases": [
        {
          "input": "3",
          "expectedOutput": "*\n**\n***",
          "description": "Triangle of size 3"
        },
        {
          "input": "1",
          "expectedOutput": "*",
          "description": "Triangle of size 1"
        },
        {
          "input": "5",
          "expectedOutput": "*\n**\n***\n****\n*****",
          "description": "Triangle of size 5"
        }
      ]
    }
  ],
  "arrays": [
    {
      "id": 1,
      "title": "Write a program to read and print a 1D array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to read a 1D array and print its elements.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array elements separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "1 2 3 4 5"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Basic case"
        },
        {
          "input": "3\n-1 0 1",
          "expectedOutput": "-1 0 1",
          "description": "With negative and zero"
        },
        {
          "input": "1\n10",
          "expectedOutput": "10",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to read and print a 2D array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to read a 2D array (matrix) and print it.",
        "inputFormat": "First line: rows and columns. Next lines: matrix elements row-wise.",
        "outputFormat": "Print the matrix row-wise with elements separated by spaces.",
        "sampleInput": "2 3\n1 2 3\n4 5 6",
        "sampleOutput": "1 2 3\n4 5 6"
      },
      "testCases": [
        {
          "input": "2 3\n1 2 3\n4 5 6",
          "expectedOutput": "1 2 3\n4 5 6",
          "description": "Basic 2D array"
        },
        {
          "input": "1 1\n7",
          "expectedOutput": "7",
          "description": "Single element matrix"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to find the size of a 1D array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find and print the size of a 1D array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the size of the array.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "5"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5",
          "description": "Basic case"
        },
        {
          "input": "1\n10",
          "expectedOutput": "1",
          "description": "Single element"
        },
        {
          "input": "0\n",
          "expectedOutput": "0",
          "description": "Empty array"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to read a matrix and print it row-wise.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to read a matrix and print it row-wise.",
        "inputFormat": "First line: rows and columns. Next lines: matrix elements row-wise.",
        "outputFormat": "Print the matrix row-wise with elements separated by spaces.",
        "sampleInput": "2 3\n1 2 3\n4 5 6",
        "sampleOutput": "1 2 3\n4 5 6"
      },
      "testCases": [
        {
          "input": "2 3\n1 2 3\n4 5 6",
          "expectedOutput": "1 2 3\n4 5 6",
          "description": "Basic matrix"
        },
        {
          "input": "1 1\n7",
          "expectedOutput": "7",
          "description": "Single element matrix"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to read a matrix and print it column-wise.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to read a matrix and print it column-wise.",
        "inputFormat": "First line: rows and columns. Next lines: matrix elements row-wise.",
        "outputFormat": "Print the matrix column-wise with elements separated by spaces.",
        "sampleInput": "2 3\n1 2 3\n4 5 6",
        "sampleOutput": "1 4\n2 5\n3 6"
      },
      "testCases": [
        {
          "input": "2 3\n1 2 3\n4 5 6",
          "expectedOutput": "1 4\n2 5\n3 6",
          "description": "Basic matrix"
        },
        {
          "input": "1 1\n7",
          "expectedOutput": "7",
          "description": "Single element matrix"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to traverse an array using a loop.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to traverse a 1D array using a loop and print its elements.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array elements separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "1 2 3 4 5"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Basic traversal"
        },
        {
          "input": "3\n-1 0 1",
          "expectedOutput": "-1 0 1",
          "description": "With negative and zero"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to traverse an array in reverse order.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to traverse a 1D array in reverse order and print its elements.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array elements in reverse order separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "5 4 3 2 1"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5 4 3 2 1",
          "description": "Basic reverse traversal"
        },
        {
          "input": "3\n-1 0 1",
          "expectedOutput": "1 0 -1",
          "description": "With negative and zero"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to print array elements at even indices.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print array elements at even indices (0-based).",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print elements at even indices separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "1 3 5"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 3 5",
          "description": "Basic case"
        },
        {
          "input": "4\n10 20 30 40",
          "expectedOutput": "10 30",
          "description": "Even length array"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to print array elements at odd indices.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print array elements at odd indices (0-based).",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print elements at odd indices separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "2 4"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "2 4",
          "description": "Basic case"
        },
        {
          "input": "4\n10 20 30 40",
          "expectedOutput": "20 40",
          "description": "Even length array"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to traverse a 2D array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to traverse a 2D array and print its elements row-wise.",
        "inputFormat": "First line: rows and columns. Next lines: matrix elements row-wise.",
        "outputFormat": "Print the matrix elements row-wise with elements separated by spaces.",
        "sampleInput": "2 3\n1 2 3\n4 5 6",
        "sampleOutput": "1 2 3\n4 5 6"
      },
      "testCases": [
        {
          "input": "2 3\n1 2 3\n4 5 6",
          "expectedOutput": "1 2 3\n4 5 6",
          "description": "Basic 2D traversal"
        },
        {
          "input": "1 1\n7",
          "expectedOutput": "7",
          "description": "Single element matrix"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to calculate the sum of array elements.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate the sum of all elements in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sum of array elements.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "15"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "15",
          "description": "Basic sum"
        },
        {
          "input": "3\n-1 0 1",
          "expectedOutput": "0",
          "description": "With negative and zero"
        },
        {
          "input": "1\n10",
          "expectedOutput": "10",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to insert an element at a specific position in an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to insert an element at a specific index (0-based) in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: element to insert and index (0-based) separated by space.",
        "outputFormat": "Print the array after insertion with elements separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5\n99 2",
        "sampleOutput": "1 2 99 3 4 5"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5\n99 2",
          "expectedOutput": "1 2 99 3 4 5",
          "description": "Insert at index 2 (0-based)"
        },
        {
          "input": "3\n10 20 30\n15 0",
          "expectedOutput": "15 10 20 30",
          "description": "Insert at beginning (index 0)"
        },
        {
          "input": "4\n1 2 3 4\n5 4",
          "expectedOutput": "1 2 3 4 5",
          "description": "Insert at end (index 4)"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to calculate the average of array elements.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate the average of all elements in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the average of array elements with 2 decimal places.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "3.00"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "3.00",
          "description": "Basic average"
        },
        {
          "input": "3\n-1 0 1",
          "expectedOutput": "0.00",
          "description": "With negative and zero"
        },
        {
          "input": "1\n10",
          "expectedOutput": "10.00",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to find the sum of even elements in an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the sum of even elements in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sum of even elements.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "6"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "6",
          "description": "Basic even sum"
        },
        {
          "input": "4\n2 4 6 8",
          "expectedOutput": "20",
          "description": "All even elements"
        },
        {
          "input": "3\n1 3 5",
          "expectedOutput": "0",
          "description": "No even elements"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to find the sum of odd elements in an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the sum of odd elements in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sum of odd elements.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "9"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "9",
          "description": "Basic odd sum"
        },
        {
          "input": "4\n1 3 5 7",
          "expectedOutput": "16",
          "description": "All odd elements"
        },
        {
          "input": "3\n2 4 6",
          "expectedOutput": "0",
          "description": "No odd elements"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to find the sum of elements at even indices.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the sum of elements at even indices (0-based).",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sum of elements at even indices.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "9"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "9",
          "description": "Basic even indices sum"
        },
        {
          "input": "4\n10 20 30 40",
          "expectedOutput": "40",
          "description": "Even length array"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to reverse an array using an extra array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse an array by copying its elements to a new (extra) array in reverse order.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the reversed array elements separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "5 4 3 2 1"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5 4 3 2 1",
          "description": "Standard array reversal"
        },
        {
          "input": "4\n10 -20 30 0",
          "expectedOutput": "0 30 -20 10",
          "description": "Reversal with negative values and zero"
        },
        {
          "input": "1\n9",
          "expectedOutput": "9",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to reverse an array in-place.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse an array in-place (without using extra space).",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the reversed array elements separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "5 4 3 2 1"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5 4 3 2 1",
          "description": "Basic in-place reverse"
        },
        {
          "input": "3\n-1 0 1",
          "expectedOutput": "1 0 -1",
          "description": "With negative and zero"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to reverse a sub-part of an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse a sub-part of an array from index l to r.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: l and r (indices to reverse).",
        "outputFormat": "Print the array after reversing the sub-part, elements separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5\n1 3",
        "sampleOutput": "1 4 3 2 5"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5\n1 3",
          "expectedOutput": "1 4 3 2 5",
          "description": "Reverse middle elements"
        },
        {
          "input": "4\n1 2 3 4\n0 3",
          "expectedOutput": "4 3 2 1",
          "description": "Reverse entire array"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to reverse an array using two pointers.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse an array using two pointers.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the reversed array elements separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "5 4 3 2 1"
      }
    },
    {
      "id": 21,
      "title": "Write a program to move all zeros to the end of the array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to move all zeros to the end of the array while maintaining the order of non-zero elements.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array after moving zeros to the end, elements separated by spaces.",
        "sampleInput": "5\n1 0 2 0 3",
        "sampleOutput": "1 2 3 0 0"
      },
      "testCases": [
        {
          "input": "5\n1 0 2 0 3",
          "expectedOutput": "1 2 3 0 0",
          "description": "Basic zero movement"
        },
        {
          "input": "4\n0 0 1 2",
          "expectedOutput": "1 2 0 0",
          "description": "Multiple leading zeros"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to maintain order while moving zeros.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to move all zeros to the end of the array while maintaining the relative order of non-zero elements.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array after moving zeros to the end, elements separated by spaces.",
        "sampleInput": "5\n1 0 2 0 3",
        "sampleOutput": "1 2 3 0 0"
      },
      "testCases": [
        {
          "input": "5\n1 0 2 0 3",
          "expectedOutput": "1 2 3 0 0",
          "description": "Basic zero movement with order"
        },
        {
          "input": "4\n0 0 1 2",
          "expectedOutput": "1 2 0 0",
          "description": "Multiple leading zeros"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to count zeros and non-zeros in an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the number of zeros and non-zeros in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the count of zeros and non-zeros separated by space.",
        "sampleInput": "5\n1 0 2 0 3",
        "sampleOutput": "2 3"
      },
      "testCases": [
        {
          "input": "5\n1 0 2 0 3",
          "expectedOutput": "2 3",
          "description": "Basic zero count"
        },
        {
          "input": "4\n0 0 0 1",
          "expectedOutput": "3 1",
          "description": "Mostly zeros"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to remove duplicates from a sorted array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to remove duplicates from a sorted array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers in sorted order.",
        "outputFormat": "Print the array after removing duplicates, elements separated by spaces.",
        "sampleInput": "5\n1 1 2 2 3",
        "sampleOutput": "1 2 3"
      },
      "testCases": [
        {
          "input": "5\n1 1 2 2 3",
          "expectedOutput": "1 2 3",
          "description": "Basic duplicate removal"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1 2 3",
          "description": "No duplicates"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to remove duplicates from an unsorted array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to remove duplicates from an unsorted array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array after removing duplicates, elements separated by spaces.",
        "sampleInput": "5\n1 2 1 3 2",
        "sampleOutput": "1 2 3"
      },
      "testCases": [
        {
          "input": "5\n1 2 1 3 2",
          "expectedOutput": "1 2 3",
          "description": "Basic unsorted duplicate removal"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1 2 3",
          "description": "No duplicates"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to count unique elements in an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the number of unique elements in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the count of unique elements.",
        "sampleInput": "5\n1 2 1 3 2",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n1 2 1 3 2",
          "expectedOutput": "3",
          "description": "Basic unique count"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "3",
          "description": "All unique"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to print only unique elements.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to print only the unique elements in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the unique elements separated by spaces.",
        "sampleInput": "5\n1 2 1 3 2",
        "sampleOutput": "1 2 3"
      },
      "testCases": [
        {
          "input": "5\n1 2 1 3 2",
          "expectedOutput": "1 2 3",
          "description": "Basic unique elements"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1 2 3",
          "description": "All unique"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to count frequency of each element.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the frequency of each element in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print each element and its frequency, one per line in the format \"element: frequency\".",
        "sampleInput": "5\n1 2 1 3 2",
        "sampleOutput": "1: 2\n2: 2\n3: 1"
      },
      "testCases": [
        {
          "input": "5\n1 2 1 3 2",
          "expectedOutput": "1: 2\n2: 2\n3: 1",
          "description": "Basic frequency count"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1: 1\n2: 1\n3: 1",
          "description": "All unique elements"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to remove duplicates using two pointers.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to remove duplicates from a sorted array using two pointers.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers in sorted order.",
        "outputFormat": "Print the array after removing duplicates, elements separated by spaces.",
        "sampleInput": "5\n1 1 2 2 3",
        "sampleOutput": "1 2 3"
      },
      "testCases": [
        {
          "input": "5\n1 1 2 2 3",
          "expectedOutput": "1 2 3",
          "description": "Basic two-pointer duplicate removal"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1 2 3",
          "description": "No duplicates"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to segregate even and odd numbers.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to segregate even and odd numbers in an array (all evens first, then odds).",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array after segregation, elements separated by spaces.",
        "sampleInput": "5\n1 2 3 4 5",
        "sampleOutput": "2 4 1 3 5"
      },
      "testCases": [
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "2 4 1 3 5",
          "description": "Basic even-odd segregation"
        },
        {
          "input": "4\n1 3 5 7",
          "expectedOutput": "1 3 5 7",
          "description": "All odd elements"
        }
      ]
    }
  ],
  "string": [
    {
      "id": 1,
      "title": "Write a program to read a string and print it.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to read a string and print it as-is.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the input string exactly as received.",
        "sampleInput": "Hello World",
        "sampleOutput": "Hello World"
      },
      "testCases": [
        {
          "input": "Hello World",
          "expectedOutput": "Hello World",
          "description": "Basic string"
        },
        {
          "input": "123",
          "expectedOutput": "123",
          "description": "Numeric string"
        },
        {
          "input": "",
          "expectedOutput": "",
          "description": "Empty string"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to traverse a string character by character.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to traverse a string and print each character on a new line.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print each character of the string on a separate line.",
        "sampleInput": "Hello",
        "sampleOutput": "H\ne\nl\nl\no"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "H e l l o",
          "description": "Basic traversal"
        },
        {
          "input": "A",
          "expectedOutput": "A",
          "description": "Single character"
        },
        {
          "input": "",
          "expectedOutput": "",
          "description": "Empty string"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to print characters at even indices.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print characters at even indices (0-based) of a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print characters at even indices separated by spaces.",
        "sampleInput": "Hello",
        "sampleOutput": "H l o"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "H l o",
          "description": "Basic even indices"
        },
        {
          "input": "Python",
          "expectedOutput": "P t n",
          "description": "Longer string"
        },
        {
          "input": "A",
          "expectedOutput": "A",
          "description": "Single character"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to print characters at odd indices.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print characters at odd indices (0-based) of a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print characters at odd indices separated by spaces.",
        "sampleInput": "Hello",
        "sampleOutput": "e l"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "e l",
          "description": "Basic odd indices"
        },
        {
          "input": "Python",
          "expectedOutput": "y h n",
          "description": "Longer string"
        },
        {
          "input": "AB",
          "expectedOutput": "B",
          "description": "Two characters"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to find the length of a string without using built-in functions.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate the length of a string without using any built-in length functions.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the length of the string as an integer.",
        "sampleInput": "Hello",
        "sampleOutput": "5"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "5",
          "description": "Basic length"
        },
        {
          "input": "",
          "expectedOutput": "0",
          "description": "Empty string"
        },
        {
          "input": "Space test",
          "expectedOutput": "10",
          "description": "String with spaces"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to copy one string to another.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to copy one string to another without using built-in functions.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the copied string.",
        "sampleInput": "Hello",
        "sampleOutput": "Hello"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "Hello",
          "description": "Basic copy"
        },
        {
          "input": "",
          "expectedOutput": "",
          "description": "Empty string"
        },
        {
          "input": "Special@Chars!",
          "expectedOutput": "Special@Chars!",
          "description": "Special characters"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to find the most frequent character.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the most frequent character in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the most frequent character. If multiple characters have the same highest frequency, print the first one encountered.",
        "sampleInput": "hello",
        "sampleOutput": "l"
      },
      "testCases": [
        {
          "input": "hello",
          "expectedOutput": "l",
          "description": "Basic frequency"
        },
        {
          "input": "mississippi",
          "expectedOutput": "i",
          "description": "Multiple modes"
        },
        {
          "input": "abc",
          "expectedOutput": "a",
          "description": "All unique"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to find the least frequent character.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the least frequent character in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the least frequent character. If multiple characters have the same lowest frequency, print the first one encountered.",
        "sampleInput": "hello",
        "sampleOutput": "h"
      },
      "testCases": [
        {
          "input": "hello",
          "expectedOutput": "h",
          "description": "Basic frequency"
        },
        {
          "input": "aabbcc",
          "expectedOutput": "a",
          "description": "All same frequency"
        },
        {
          "input": "abc",
          "expectedOutput": "a",
          "description": "All unique"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to print duplicate characters.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print all duplicate characters in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print all duplicate characters separated by spaces, in the order they first appear as duplicates.",
        "sampleInput": "hello",
        "sampleOutput": "l"
      },
      "testCases": [
        {
          "input": "hello",
          "expectedOutput": "l",
          "description": "Basic duplicates"
        },
        {
          "input": "programming",
          "expectedOutput": "r g m",
          "description": "Multiple duplicates"
        },
        {
          "input": "abc",
          "expectedOutput": "",
          "description": "No duplicates"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to reverse a string.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the reversed string.",
        "sampleInput": "Hello",
        "sampleOutput": "olleH"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "olleH",
          "description": "Basic reverse"
        },
        {
          "input": "",
          "expectedOutput": "",
          "description": "Empty string"
        },
        {
          "input": "123",
          "expectedOutput": "321",
          "description": "Numeric string"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to reverse a string using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the reversed string.",
        "sampleInput": "Hello",
        "sampleOutput": "olleH"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "olleH",
          "description": "Basic reverse"
        },
        {
          "input": "",
          "expectedOutput": "",
          "description": "Empty string"
        },
        {
          "input": "123",
          "expectedOutput": "321",
          "description": "Numeric string"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to reverse words in a sentence.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse the order of words in a sentence.",
        "inputFormat": "A single line containing a sentence.",
        "outputFormat": "Print the sentence with words in reverse order.",
        "sampleInput": "Hello World",
        "sampleOutput": "World Hello"
      },
      "testCases": [
        {
          "input": "Hello World",
          "expectedOutput": "World Hello",
          "description": "Two words"
        },
        {
          "input": "The quick brown fox",
          "expectedOutput": "fox brown quick The",
          "description": "Multiple words"
        },
        {
          "input": "Single",
          "expectedOutput": "Single",
          "description": "Single word"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to reverse each word in a sentence.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse each word in a sentence while maintaining word order.",
        "inputFormat": "A single line containing a sentence.",
        "outputFormat": "Print the sentence with each word reversed.",
        "sampleInput": "Hello World",
        "sampleOutput": "olleH dlroW"
      },
      "testCases": [
        {
          "input": "Hello World",
          "expectedOutput": "olleH dlroW",
          "description": "Two words"
        },
        {
          "input": "The quick brown fox",
          "expectedOutput": "ehT kciuq nworb xof",
          "description": "Multiple words"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to reverse a string without using extra space.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the reversed string.",
        "sampleInput": "Hello",
        "sampleOutput": "olleH"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "olleH",
          "description": "Basic reverse"
        },
        {
          "input": "",
          "expectedOutput": "",
          "description": "Empty string"
        },
        {
          "input": "123",
          "expectedOutput": "321",
          "description": "Numeric string"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to check whether a string is palindrome.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to check if a string is a palindrome.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print \"Palindrome\" if the string is a palindrome, otherwise print \"Not Palindrome\".",
        "sampleInput": "madam",
        "sampleOutput": "Palindrome"
      },
      "testCases": [
        {
          "input": "madam",
          "expectedOutput": "Palindrome",
          "description": "Basic palindrome"
        },
        {
          "input": "racecar",
          "expectedOutput": "Palindrome",
          "description": "Odd length palindrome"
        },
        {
          "input": "hello",
          "expectedOutput": "Not Palindrome",
          "description": "Not palindrome"
        },
        {
          "input": "",
          "expectedOutput": "Palindrome",
          "description": "Empty string"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to find maximum occurring vowel.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the maximum occurring vowel in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the maximum occurring vowel. If no vowels are present, print \"No vowels\". If multiple vowels have the same highest frequency, print the first one encountered.",
        "sampleInput": "hello world",
        "sampleOutput": "o"
      },
      "testCases": [
        {
          "input": "hello world",
          "expectedOutput": "o",
          "description": "Basic vowels"
        },
        {
          "input": "aeiou",
          "expectedOutput": "a",
          "description": "All vowels"
        },
        {
          "input": "xyz",
          "expectedOutput": "No vowels",
          "description": "No vowels"
        },
        {
          "input": "beautiful",
          "expectedOutput": "u",
          "description": "Multiple modes"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to remove vowels from a string.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to remove all vowels from a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the string with all vowels removed.",
        "sampleInput": "hello world",
        "sampleOutput": "hll wrld"
      },
      "testCases": [
        {
          "input": "hello world",
          "expectedOutput": "hll wrld",
          "description": "Basic vowel removal"
        },
        {
          "input": "aeiou",
          "expectedOutput": "",
          "description": "All vowels"
        },
        {
          "input": "xyz",
          "expectedOutput": "xyz",
          "description": "No vowels"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to count total substrings.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the total number of substrings in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the total number of possible substrings.",
        "sampleInput": "abc",
        "sampleOutput": "6"
      },
      "testCases": [
        {
          "input": "abc",
          "expectedOutput": "6",
          "description": "Basic substrings"
        },
        {
          "input": "a",
          "expectedOutput": "1",
          "description": "Single character"
        },
        {
          "input": "",
          "expectedOutput": "0",
          "description": "Empty string"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to print all subsequences of a string.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to print all possible subsequences of a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print all subsequences, one per line, in any order.",
        "sampleInput": "abc",
        "sampleOutput": "a\nb\nc\nab\nac\nbc\nabc\n"
      },
      "testCases": [
        {
          "input": "abc",
          "expectedOutput": "a b c ab ac bc abc",
          "description": "All subsequences"
        },
        {
          "input": "a",
          "expectedOutput": "a\n",
          "description": "Single character"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to count total subsequences.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the total number of possible subsequences of a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the total number of possible subsequences (excluding the empty subsequence).",
        "sampleInput": "abc",
        "sampleOutput": "7"
      },
      "testCases": [
        {
          "input": "abc",
          "expectedOutput": "7",
          "description": "Basic subsequences"
        },
        {
          "input": "a",
          "expectedOutput": "1",
          "description": "Single character"
        },
        {
          "input": "",
          "expectedOutput": "0",
          "description": "Empty string"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to check if one string is a subsequence of another.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to check if one string is a subsequence of another string.",
        "inputFormat": "First line: string1. Second line: string2.",
        "outputFormat": "Print \"Yes\" if string2 is a subsequence of string1, otherwise print \"No\".",
        "sampleInput": "abcde\nace",
        "sampleOutput": "Yes"
      },
      "testCases": [
        {
          "input": "abcde\nace",
          "expectedOutput": "Yes",
          "description": "Valid subsequence"
        },
        {
          "input": "abcde\naec",
          "expectedOutput": "No",
          "description": "Invalid subsequence"
        },
        {
          "input": "abc\nabc",
          "expectedOutput": "Yes",
          "description": "Exact match"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to find longest substring without repeating characters.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the length of the longest substring without repeating characters.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the length of the longest substring without repeating characters.",
        "sampleInput": "abcabcbb",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "abcabcbb",
          "expectedOutput": "3",
          "description": "Basic case"
        },
        {
          "input": "bbbbb",
          "expectedOutput": "1",
          "description": "All same characters"
        },
        {
          "input": "pwwkew",
          "expectedOutput": "3",
          "description": "Mixed characters"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to find longest substring with all distinct characters.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the length of the longest substring with all distinct characters.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the length of the longest substring with all distinct characters.",
        "sampleInput": "abcabcbb",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "abcabcbb",
          "expectedOutput": "3",
          "description": "Basic case"
        },
        {
          "input": "bbbbb",
          "expectedOutput": "1",
          "description": "All same characters"
        },
        {
          "input": "abcdef",
          "expectedOutput": "6",
          "description": "All distinct"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to find longest palindromic substring.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the longest palindromic substring in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the longest palindromic substring. If there are multiple substrings of the same maximum length, print the first one encountered.",
        "sampleInput": "babad",
        "sampleOutput": "bab"
      },
      "testCases": [
        {
          "input": "babad",
          "expectedOutput": "bab",
          "description": "Basic palindrome"
        },
        {
          "input": "cbbd",
          "expectedOutput": "bb",
          "description": "Even length"
        },
        {
          "input": "a",
          "expectedOutput": "a",
          "description": "Single character"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to find length of longest substring with same characters.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the length of the longest substring with all characters the same.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the length of the longest substring with all characters the same.",
        "sampleInput": "aabbbcc",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "aabbbcc",
          "expectedOutput": "3",
          "description": "Basic case"
        },
        {
          "input": "aaaa",
          "expectedOutput": "4",
          "description": "All same"
        },
        {
          "input": "abc",
          "expectedOutput": "1",
          "description": "All distinct"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to perform run-length encoding.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform run-length encoding on a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the run-length encoded string.",
        "sampleInput": "aaabbbcc",
        "sampleOutput": "a3b3c2"
      },
      "testCases": [
        {
          "input": "aaabbbcc",
          "expectedOutput": "a3b3c2",
          "description": "Basic encoding"
        },
        {
          "input": "abc",
          "expectedOutput": "a1b1c1",
          "description": "All single"
        },
        {
          "input": "a",
          "expectedOutput": "a1",
          "description": "Single character"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to replace digits with *.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to replace all digits in a string with *.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the string with all digits replaced by *.",
        "sampleInput": "a1b2c3",
        "sampleOutput": "a*b*c*"
      },
      "testCases": [
        {
          "input": "a1b2c3",
          "expectedOutput": "a*b*c*",
          "description": "Basic replacement"
        },
        {
          "input": "123",
          "expectedOutput": "***",
          "description": "All digits"
        },
        {
          "input": "abc",
          "expectedOutput": "abc",
          "description": "No digits"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to find first non-repeating character in a string.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the first non-repeating character in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the first non-repeating character. If all characters repeat, print \"All repeating\".",
        "sampleInput": "swiss",
        "sampleOutput": "w"
      },
      "testCases": [
        {
          "input": "swiss",
          "expectedOutput": "w",
          "description": "Basic case"
        },
        {
          "input": "sTreSS",
          "expectedOutput": "T",
          "description": "Case sensitive"
        },
        {
          "input": "aabb",
          "expectedOutput": "All repeating",
          "description": "All repeating"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to find first repeating character.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the first repeating character in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print the first repeating character. If no characters repeat, print \"No repeating\".",
        "sampleInput": "swiss",
        "sampleOutput": "s"
      },
      "testCases": [
        {
          "input": "swiss",
          "expectedOutput": "s",
          "description": "Basic case"
        },
        {
          "input": "stress",
          "expectedOutput": "s",
          "description": "Multiple repeats"
        },
        {
          "input": "abc",
          "expectedOutput": "No repeating",
          "description": "No repeats"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to find all non-repeating characters.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find all non-repeating characters in a string.",
        "inputFormat": "A single line containing a string.",
        "outputFormat": "Print all non-repeating characters separated by spaces. If all characters repeat, print \"All repeating\".",
        "sampleInput": "swiss",
        "sampleOutput": "w"
      },
      "testCases": [
        {
          "input": "swiss",
          "expectedOutput": "w i",
          "description": "Basic case"
        },
        {
          "input": "look",
          "expectedOutput": "l k",
          "description": "Multiple non-repeating"
        },
        {
          "input": "aabb",
          "expectedOutput": "All repeating",
          "description": "All repeating"
        }
      ]
    }
  ],
  "dynamic-programming": [
    {
      "id": 1,
      "title": "Write a program to demonstrate dynamic programming concept.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to demonstrate the basic concept of dynamic programming by showing how to store and reuse computed results for Fibonacci numbers.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 20)",
        "outputFormat": "Print the nth Fibonacci number",
        "sampleInput": "5",
        "sampleOutput": "5"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "5",
          "description": "Basic Fibonacci"
        },
        {
          "input": "0",
          "expectedOutput": "0",
          "description": "Base case 0"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Base case 1"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to identify overlapping subproblems.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to count how many times each Fibonacci number is computed in a recursive approach.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 20)",
        "outputFormat": "Print the count of function calls for Fibonacci(n)",
        "sampleInput": "5",
        "sampleOutput": "15"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "15",
          "description": "Total function calls for fib(5)"
        },
        {
          "input": "6",
          "expectedOutput": "25",
          "description": "Total function calls for fib(6)"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to solve a problem using dynamic programming approach.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to solve Fibonacci using both recursive and DP approaches and compare their performance.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the nth Fibonacci number from both approaches",
        "sampleInput": "10",
        "sampleOutput": "55\n55"
      },
      "testCases": [
        {
          "input": "10",
          "expectedOutput": "55\n55",
          "description": "Both approaches for fib(10)"
        },
        {
          "input": "5",
          "expectedOutput": "5\n5",
          "description": "Both approaches for fib(5)"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to convert a recursive solution into DP.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Convert a recursive Fibonacci solution to use memoization (dynamic programming).",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the nth Fibonacci number",
        "sampleInput": "7",
        "sampleOutput": "13"
      },
      "testCases": [
        {
          "input": "7",
          "expectedOutput": "13",
          "description": "Fibonacci(7)"
        },
        {
          "input": "10",
          "expectedOutput": "55",
          "description": "Fibonacci(10)"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to show overlapping subproblems using Fibonacci.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Demonstrate how Fibonacci computation has overlapping subproblems by showing repeated calculations.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 10)",
        "outputFormat": "Print the count of repeated calculations for each Fibonacci number",
        "sampleInput": "5",
        "sampleOutput": "fib(0): 3\nfib(1): 5\nfib(2): 3\nfib(3): 2\nfib(4): 1"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "fib(0): 3\nfib(1): 5\nfib(2): 3\nfib(3): 2\nfib(4): 1",
          "description": "Repeated computations for fib(5)"
        },
        {
          "input": "3",
          "expectedOutput": "fib(0): 1\nfib(1): 2\nfib(2): 1",
          "description": "Repeated computations for fib(3)"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to count repeated subproblems in recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Count how many times each Fibonacci subproblem is recomputed in a naive recursive approach.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 15)",
        "outputFormat": "Print the count of repeated computations for each Fibonacci number up to n",
        "sampleInput": "5",
        "sampleOutput": "fib(0): 3\nfib(1): 5\nfib(2): 3\nfib(3): 2\nfib(4): 1"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "fib(0): 3\nfib(1): 5\nfib(2): 3\nfib(3): 2\nfib(4): 1",
          "description": "Repeated computations for fib(5)"
        },
        {
          "input": "3",
          "expectedOutput": "fib(0): 1\nfib(1): 2\nfib(2): 1",
          "description": "Repeated computations for fib(3)"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to optimize recursive solution using DP.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Optimize a naive recursive Fibonacci solution using dynamic programming (DP) to reduce redundant computations. Compare the number of function calls between the recursive and DP approaches, and output the nth Fibonacci number along with the computations saved by using DP.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print two space-separated values: the nth Fibonacci number and the number of computations saved by using DP",
        "sampleInput": "10",
        "sampleOutput": "55 109"
      },
      "testCases": [
        {
          "input": "10",
          "expectedOutput": "55\n109",
          "description": "Fibonacci(10) with computations saved"
        },
        {
          "input": "5",
          "expectedOutput": "5\n7",
          "description": "Fibonacci(5) with computations saved"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to implement Fibonacci using memoization.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement Fibonacci sequence computation using memoization (top-down DP).",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the nth Fibonacci number",
        "sampleInput": "8",
        "sampleOutput": "21"
      },
      "testCases": [
        {
          "input": "8",
          "expectedOutput": "21",
          "description": "Fibonacci(8)"
        },
        {
          "input": "0",
          "expectedOutput": "0",
          "description": "Base case 0"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Base case 1"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to implement factorial using memoization.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement factorial computation using memoization.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 12)",
        "outputFormat": "Print the factorial of n",
        "sampleInput": "5",
        "sampleOutput": "120"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "120",
          "description": "Factorial of 5"
        },
        {
          "input": "0",
          "expectedOutput": "1",
          "description": "Factorial of 0"
        },
        {
          "input": "7",
          "expectedOutput": "5040",
          "description": "Factorial of 7"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to store and reuse previously computed results.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Store and reuse previously computed Fibonacci results using memoization for multiple test cases.",
        "inputFormat": "First line: k (number of test cases). Next k lines: integers n (0 ≤ n ≤ 30)",
        "outputFormat": "For each test case, print the nth Fibonacci number",
        "sampleInput": "3\n5\n7\n10",
        "sampleOutput": "5\n13\n55"
      },
      "testCases": [
        {
          "input": "3\n5\n7\n10",
          "expectedOutput": "5\n13\n55",
          "description": "Multiple Fibonacci computations"
        },
        {
          "input": "2\n0\n1",
          "expectedOutput": "0\n1",
          "description": "Base cases"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to solve a problem using top-down DP approach.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Solve Fibonacci problem using top-down dynamic programming approach (memoization).",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the nth Fibonacci number",
        "sampleInput": "6",
        "sampleOutput": "8"
      },
      "testCases": [
        {
          "input": "6",
          "expectedOutput": "8",
          "description": "Fibonacci(6)"
        },
        {
          "input": "10",
          "expectedOutput": "55",
          "description": "Fibonacci(10)"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to implement Fibonacci using tabulation.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement Fibonacci sequence computation using tabulation (bottom-up DP).",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the nth Fibonacci number",
        "sampleInput": "9",
        "sampleOutput": "34"
      },
      "testCases": [
        {
          "input": "9",
          "expectedOutput": "34",
          "description": "Fibonacci(9)"
        },
        {
          "input": "0",
          "expectedOutput": "0",
          "description": "Base case 0"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Base case 1"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to solve a problem using bottom-up DP.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Solve Fibonacci problem using bottom-up dynamic programming approach (tabulation).",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the nth Fibonacci number",
        "sampleInput": "7",
        "sampleOutput": "13"
      },
      "testCases": [
        {
          "input": "7",
          "expectedOutput": "13",
          "description": "Fibonacci(7)"
        },
        {
          "input": "10",
          "expectedOutput": "55",
          "description": "Fibonacci(10)"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to convert memoization solution into tabulation.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Convert a memoization-based Fibonacci solution into a tabulation-based solution.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the nth Fibonacci number from both approaches",
        "sampleInput": "8",
        "sampleOutput": "21\n21"
      },
      "testCases": [
        {
          "input": "8",
          "expectedOutput": "21\n21",
          "description": "Both approaches for fib(8)"
        },
        {
          "input": "5",
          "expectedOutput": "5\n5",
          "description": "Both approaches for fib(5)"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to optimize space in tabulation approach.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Optimize space in the tabulation approach for Fibonacci sequence computation.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 100)",
        "outputFormat": "Print the nth Fibonacci number",
        "sampleInput": "10",
        "sampleOutput": "55"
      },
      "testCases": [
        {
          "input": "10",
          "expectedOutput": "55",
          "description": "Fibonacci(10) with space optimization"
        },
        {
          "input": "20",
          "expectedOutput": "6765",
          "description": "Fibonacci(20) with space optimization"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to find nth Fibonacci number using DP.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the nth Fibonacci number using both memoization and tabulation approaches.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the nth Fibonacci number from both approaches",
        "sampleInput": "9",
        "sampleOutput": "34\n34"
      },
      "testCases": [
        {
          "input": "9",
          "expectedOutput": "34\n34",
          "description": "Both approaches for fib(9)"
        },
        {
          "input": "5",
          "expectedOutput": "5\n5",
          "description": "Both approaches for fib(5)"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to print Fibonacci series using DP.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Print the Fibonacci series up to n terms using dynamic programming.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the first n Fibonacci numbers separated by spaces",
        "sampleInput": "7",
        "sampleOutput": "0 1 1 2 3 5 8"
      },
      "testCases": [
        {
          "input": "7",
          "expectedOutput": "0 1 1 2 3 5 8",
          "description": "First 7 Fibonacci numbers"
        },
        {
          "input": "5",
          "expectedOutput": "0 1 1 2 3",
          "description": "First 5 Fibonacci numbers"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to calculate Fibonacci in O(n) time.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Calculate the nth Fibonacci number in O(n) time using dynamic programming.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 100)",
        "outputFormat": "Print the nth Fibonacci number",
        "sampleInput": "10",
        "sampleOutput": "55"
      },
      "testCases": [
        {
          "input": "10",
          "expectedOutput": "55",
          "description": "Fibonacci(10) in O(n) time"
        },
        {
          "input": "20",
          "expectedOutput": "6765",
          "description": "Fibonacci(20) in O(n) time"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to find number of ways to climb stairs.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the number of ways to climb n stairs where you can take 1 or 2 steps at a time.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the number of ways to climb the stairs",
        "sampleInput": "4",
        "sampleOutput": "5"
      },
      "testCases": [
        {
          "input": "4",
          "expectedOutput": "5",
          "description": "Ways to climb 4 stairs"
        },
        {
          "input": "2",
          "expectedOutput": "2",
          "description": "Ways to climb 2 stairs"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to find number of ways with 1 or 2 steps.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the number of ways to climb n stairs with 1 or 2 steps using dynamic programming.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the number of ways to climb the stairs",
        "sampleInput": "5",
        "sampleOutput": "8"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "8",
          "description": "Ways to climb 5 stairs with 1 or 2 steps"
        },
        {
          "input": "3",
          "expectedOutput": "3",
          "description": "Ways to climb 3 stairs with 1 or 2 steps"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to find number of ways with variable steps.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find the number of ways to climb n stairs where you can take 1, 2, or 3 steps at a time.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 30)",
        "outputFormat": "Print the number of ways to climb the stairs",
        "sampleInput": "4",
        "sampleOutput": "7"
      },
      "testCases": [
        {
          "input": "4",
          "expectedOutput": "7",
          "description": "Ways to climb 4 stairs with 1, 2, or 3 steps"
        },
        {
          "input": "3",
          "expectedOutput": "4",
          "description": "Ways to climb 3 stairs with 1, 2, or 3 steps"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to optimize space for climbing stairs problem.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Optimize space for the stair climbing problem using dynamic programming, where you can take 1, 2, or 3 steps at a time.",
        "inputFormat": "A single integer n (0 ≤ n ≤ 50)",
        "outputFormat": "Print the number of ways to climb the stairs",
        "sampleInput": "5",
        "sampleOutput": "13"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "13",
          "description": "Ways to climb 5 stairs with space optimization"
        },
        {
          "input": "10",
          "expectedOutput": "274",
          "description": "Ways to climb 10 stairs with space optimization"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to solve 0/1 knapsack problem.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Solve the 0/1 Knapsack problem using dynamic programming.",
        "inputFormat": "First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.",
        "outputFormat": "Print the maximum value that can be obtained",
        "sampleInput": "3 50\n10 60\n20 100\n30 120",
        "sampleOutput": "220"
      },
      "testCases": [
        {
          "input": "3 50\n10 60\n20 100\n30 120",
          "expectedOutput": "220",
          "description": "Basic knapsack problem"
        },
        {
          "input": "2 5\n4 5\n5 6",
          "expectedOutput": "6",
          "description": "Smaller knapsack problem"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to implement knapsack using memoization.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Implement the 0/1 Knapsack problem using memoization.",
        "inputFormat": "First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.",
        "outputFormat": "Print the maximum value that can be obtained",
        "sampleInput": "3 50\n10 60\n20 100\n30 120",
        "sampleOutput": "220"
      },
      "testCases": [
        {
          "input": "3 50\n10 60\n20 100\n30 120",
          "expectedOutput": "220",
          "description": "Knapsack with memoization"
        },
        {
          "input": "2 5\n4 5\n5 6",
          "expectedOutput": "6",
          "description": "Smaller knapsack with memoization"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to implement knapsack using tabulation.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Implement the 0/1 Knapsack problem using tabulation.",
        "inputFormat": "First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.",
        "outputFormat": "Print the maximum value that can be obtained",
        "sampleInput": "3 50\n10 60\n20 100\n30 120",
        "sampleOutput": "220"
      },
      "testCases": [
        {
          "input": "3 50\n10 60\n20 100\n30 120",
          "expectedOutput": "220",
          "description": "Knapsack with tabulation"
        },
        {
          "input": "2 5\n4 5\n5 6",
          "expectedOutput": "6",
          "description": "Smaller knapsack with tabulation"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to find maximum value for given weight.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find the maximum value that can be obtained for a given weight in the 0/1 Knapsack problem.",
        "inputFormat": "First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.",
        "outputFormat": "Print the maximum value that can be obtained",
        "sampleInput": "4 7\n1 10\n3 40\n4 50\n5 70",
        "sampleOutput": "90"
      },
      "testCases": [
        {
          "input": "4 7\n1 10\n3 40\n4 50\n5 70",
          "expectedOutput": "90",
          "description": "Maximum value for weight 7"
        },
        {
          "input": "3 50\n10 60\n20 100\n30 120",
          "expectedOutput": "220",
          "description": "Maximum value for weight 50"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to print selected items in knapsack.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Print the selected items in the 0/1 Knapsack problem solution.",
        "inputFormat": "First line: n (number of items) and W (maximum weight). Next n lines: weight and value of each item.",
        "outputFormat": "Print the maximum value and the indices of selected items (1-based)",
        "sampleInput": "3 50\n10 60\n20 100\n30 120",
        "sampleOutput": "220\n2 3"
      },
      "testCases": [
        {
          "input": "3 50\n10 60\n20 100\n30 120",
          "expectedOutput": "220\n2 3",
          "description": "Selected items for maximum value"
        },
        {
          "input": "2 5\n4 5\n5 6",
          "expectedOutput": "6\n2",
          "description": "Selected items for smaller case"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to check if subset with given sum exists.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Check if a subset with a given sum exists in an array using dynamic programming.",
        "inputFormat": "First line: n (size of array) and sum. Second line: n space-separated integers.",
        "outputFormat": "Print \"Yes\" if such a subset exists, otherwise print \"No\"",
        "sampleInput": "5 9\n3 34 4 2 5",
        "sampleOutput": "Yes"
      },
      "testCases": [
        {
          "input": "5 9\n3 34 4 2 5",
          "expectedOutput": "Yes",
          "description": "Subset exists"
        },
        {
          "input": "3 30\n1 2 3",
          "expectedOutput": "No",
          "description": "No subset sums to 30"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to count subsets with given sum.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Count the number of subsets with a given sum in an array using dynamic programming.",
        "inputFormat": "First line: n (size of array) and sum. Second line: n space-separated integers.",
        "outputFormat": "Print the count of subsets with the given sum",
        "sampleInput": "5 9\n3 34 4 2 5",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5 9\n3 34 4 2 5",
          "expectedOutput": "2",
          "description": "Two subsets sum to 9"
        },
        {
          "input": "3 7\n2 3 5",
          "expectedOutput": "1",
          "description": "One subset sums to 7"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to print all subsets with given sum.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Print all subsets with a given sum in an array using dynamic programming.",
        "inputFormat": "First line: n (size of array) and sum. Second line: n space-separated integers.",
        "outputFormat": "Print all subsets with the given sum, one per line, with elements separated by spaces",
        "sampleInput": "5 9\n3 34 4 2 5",
        "sampleOutput": "3 4 2\n4 5"
      },
      "testCases": [
        {
          "input": "5 9\n3 34 4 2 5",
          "expectedOutput": "3 4 2\n4 5",
          "description": "All subsets that sum to 9"
        },
        {
          "input": "3 7\n2 3 5",
          "expectedOutput": "2 5",
          "description": "One subset sums to 7"
        }
      ]
    }
  ],
  "graphs": [
    {
      "id": 1,
      "title": "Write a program to create a graph using adjacency list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Create a graph using adjacency list representation from given vertices and edges.",
        "inputFormat": "First line: V E (vertices and edges). Next E lines: u v (edge from u to v).",
        "outputFormat": "Print adjacency list representation.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0: 1 2 3\n1: 0 2\n2: 0 1 3\n3: 2 0"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0: 1 2 3\n1: 0 2\n2: 0 1 3\n3: 2 0",
          "description": "Basic undirected graph"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0: 1\n1: 0 2\n2: 1",
          "description": "Linear graph"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to represent a graph using vertices and edges.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Represent a graph by listing its vertices and edges separately.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "First line: Vertices list. Second line: Edges list.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "Vertices: 0 1 2 3\nEdges: 0-1 0-2 1-2 2-3 3-0"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "Vertices: 0 1 2 3\nEdges: 0-1 0-2 1-2 2-3 3-0",
          "description": "Basic undirected graph"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "Vertices: 0 1 2\nEdges: 0-1 1-2",
          "description": "Linear graph"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to determine whether a graph is directed or undirected.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Determine if a graph is directed or undirected by checking edge symmetry.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print \"Directed\" or \"Undirected\".",
        "sampleInput": "3 3\n0 1\n1 2\n0 2",
        "sampleOutput": "Undirected"
      },
      "testCases": [
        {
          "input": "3 4\n0 1\n1 0\n1 2\n2 1",
          "expectedOutput": "Undirected",
          "description": "Edges are symmetric"
        },
        {
          "input": "3 3\n0 1\n1 2\n2 0",
          "expectedOutput": "Directed",
          "description": "Edges are not symmetric"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to count vertices and edges in a graph.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Count and print the number of vertices and edges in a graph.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print vertex count and edge count.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "Vertices: 4\nEdges: 5"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "Vertices: 4\nEdges: 5",
          "description": "Basic graph"
        },
        {
          "input": "3 0",
          "expectedOutput": "Vertices: 3\nEdges: 0",
          "description": "Graph with no edges"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to represent a graph using adjacency list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Convert given edges into adjacency list representation.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print adjacency list.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0: 1 2 3\n1: 0 2\n2: 0 1 3\n3: 2 0"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0: 1 2 3\n1: 0 2\n2: 0 1 3\n3: 2 0",
          "description": "Basic undirected graph"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0: 1\n1: 0 2\n2: 1",
          "description": "Linear graph"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to convert adjacency matrix to adjacency list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Convert adjacency matrix to adjacency list representation.",
        "inputFormat": "First line: V. Next V lines: matrix row (0s and 1s).",
        "outputFormat": "Print adjacency list.",
        "sampleInput": "4\n0 1 1 0\n1 0 1 0\n1 1 0 1\n0 0 1 0",
        "sampleOutput": "0: 1 2\n1: 0 2\n2: 0 1 3\n3: 2"
      },
      "testCases": [
        {
          "input": "4\n0 1 1 0\n1 0 1 0\n1 1 0 1\n0 0 1 0",
          "expectedOutput": "0: 1 2\n1: 0 2\n2: 0 1 3\n3: 2",
          "description": "Basic adjacency matrix"
        },
        {
          "input": "3\n0 1 0\n1 0 1\n0 1 0",
          "expectedOutput": "0: 1\n1: 0 2\n2: 1",
          "description": "Linear graph matrix"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to convert adjacency list to adjacency matrix.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Convert adjacency list to adjacency matrix representation.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print adjacency matrix.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0 1 1 1\n1 0 1 0\n1 1 0 1\n1 0 1 0"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 1 1 1\n1 0 1 0\n1 1 0 1\n1 0 1 0",
          "description": "Basic undirected graph"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0 1 0\n1 0 1\n0 1 0",
          "description": "Linear graph"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to print adjacency list representation.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Print adjacency list with formatted output showing connections.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print formatted adjacency list.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0 -> 1 -> 2 -> 3\n1 -> 0 -> 2\n2 -> 0 -> 1 -> 3\n3 -> 2 -> 0"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 -> 1 -> 2 -> 3\n1 -> 0 -> 2\n2 -> 0 -> 1 -> 3\n3 -> 2 -> 0",
          "description": "Basic undirected graph"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0 -> 1\n1 -> 0 -> 2\n2 -> 1",
          "description": "Linear graph"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to represent a graph using adjacency matrix.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Create adjacency matrix from given edges.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print adjacency matrix.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0 1 1 1\n1 0 1 0\n1 1 0 1\n1 0 1 0"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 1 1 1\n1 0 1 0\n1 1 0 1\n1 0 1 0",
          "description": "Basic undirected graph"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0 1 0\n1 0 1\n0 1 0",
          "description": "Linear graph"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to perform breadth first search traversal.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Perform BFS traversal starting from vertex 0.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print BFS traversal order.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0 1 2 3"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 1 2 3",
          "description": "Basic BFS traversal"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0 1 2",
          "description": "Linear graph BFS"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program for BFS starting from given source.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Perform BFS traversal starting from a given source vertex.",
        "inputFormat": "First line: V E. Next E lines: u v. Last line: source vertex.",
        "outputFormat": "Print BFS traversal order.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n2",
        "sampleOutput": "2 0 1 3"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n2",
          "expectedOutput": "2 0 1 3",
          "description": "BFS from vertex 2"
        },
        {
          "input": "3 2\n0 1\n1 2\n0",
          "expectedOutput": "0 1 2",
          "description": "BFS from vertex 0"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to find shortest path from source using BFS.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find shortest path distances from source to all vertices using BFS.",
        "inputFormat": "First line: V E. Next E lines: u v. Last line: source vertex.",
        "outputFormat": "Print distances from source to each vertex.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0",
        "sampleOutput": "0: 0\n1: 1\n2: 1\n3: 2"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0",
          "expectedOutput": "0: 0\n1: 1\n2: 1\n3: 2",
          "description": "Shortest paths from vertex 0"
        },
        {
          "input": "5 4\n0 1\n1 2\n2 3\n3 4\n1",
          "expectedOutput": "0: 1\n1: 0\n2: 1\n3: 2\n4: 3",
          "description": "Shortest paths from vertex 1"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to find level of each node using BFS.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the level (distance from source) of each node using BFS.",
        "inputFormat": "First line: V E. Next E lines: u v. Last line: source vertex.",
        "outputFormat": "Print each vertex and its level.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0",
        "sampleOutput": "0: 0\n1: 1\n2: 1\n3: 2"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0",
          "expectedOutput": "0: 0\n1: 1\n2: 1\n3: 2",
          "description": "Levels from vertex 0"
        },
        {
          "input": "5 4\n0 1\n1 2\n2 3\n3 4\n1",
          "expectedOutput": "0: 1\n1: 0\n2: 1\n3: 2\n4: 3",
          "description": "Levels from vertex 1"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to check if graph is connected using BFS.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Check if all vertices are reachable from any starting vertex using BFS.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print \"Connected\" or \"Not Connected\".",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "Connected"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "Connected",
          "description": "Connected graph"
        },
        {
          "input": "5 3\n0 1\n2 3\n4 4",
          "expectedOutput": "Not Connected",
          "description": "Disconnected graph"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to perform DFS traversal of a graph.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Perform DFS traversal starting from vertex 0.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print DFS traversal order.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0 1 2 3"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 1 2 3",
          "description": "Basic DFS traversal"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0 1 2",
          "description": "Linear graph DFS"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program for DFS traversal using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement DFS traversal using recursion.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print DFS traversal order.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0 1 2 3"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 1 2 3",
          "description": "Recursive DFS traversal"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0 1 2",
          "description": "Linear graph recursive DFS"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program for DFS traversal using stack.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement DFS traversal using a stack (iterative approach).",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print DFS traversal order.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "0 3 2 1"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 3 2 1",
          "description": "Stack-based DFS traversal"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "0 1 2",
          "description": "Linear graph stack-based DFS"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to find connected components using DFS.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find all connected components in a graph using DFS.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print each connected component on a separate line.",
        "sampleInput": "5 3\n0 1\n2 3\n4 4",
        "sampleOutput": "0 1\n2 3\n4"
      },
      "testCases": [
        {
          "input": "5 3\n0 1\n2 3\n4 4",
          "expectedOutput": "0 1\n2 3\n4",
          "description": "Three connected components"
        },
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 1 2 3",
          "description": "Single connected component"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to detect cycle in graph using DFS.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Detect if a graph contains any cycles using DFS.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print \"Cycle detected\" or \"No cycle\".",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
        "sampleOutput": "Cycle detected"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "Cycle detected",
          "description": "Graph with cycle"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "No cycle",
          "description": "Graph without cycle"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to count number of connected components in a graph.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Count the number of connected components in a graph.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print the count of connected components.",
        "sampleInput": "5 3\n0 1\n2 3\n4 4",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5 3\n0 1\n2 3\n4 4",
          "expectedOutput": "3",
          "description": "Three connected components"
        },
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "1",
          "description": "Single connected component"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to print all connected components.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Print all connected components with their vertices and edges.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print each component with its vertices and edges.",
        "sampleInput": "6 4\n0 1\n1 2\n3 4\n5 5",
        "sampleOutput": "Component 1: 0 1 2\nComponent 2: 3 4\nComponent 3: 5"
      },
      "testCases": [
        {
          "input": "6 4\n0 1\n1 2\n3 4\n5 5",
          "expectedOutput": "0 1 2\n3 4\n5",
          "description": "Three components"
        },
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0",
          "expectedOutput": "0 1 2 3",
          "description": "Single component"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to check if two vertices are in same component.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Check if two given vertices belong to the same connected component.",
        "inputFormat": "First line: V E. Next E lines: u v. Last line: u v (vertices to check).",
        "outputFormat": "Print \"Same component\" or \"Different components\".",
        "sampleInput": "5 3\n0 1\n2 3\n4 4\n0 3",
        "sampleOutput": "Different components"
      },
      "testCases": [
        {
          "input": "5 3\n0 1\n2 3\n4 4\n0 3",
          "expectedOutput": "Different components",
          "description": "Vertices in different components"
        },
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0 2",
          "expectedOutput": "Same component",
          "description": "Vertices in same component"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to detect cycle in an undirected graph.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Detect cycles in an undirected graph.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print \"Cycle detected\" or \"No cycle\".",
        "sampleInput": "4 4\n0 1\n1 2\n2 3\n3 0",
        "sampleOutput": "Cycle detected"
      },
      "testCases": [
        {
          "input": "4 4\n0 1\n1 2\n2 3\n3 0",
          "expectedOutput": "Cycle detected",
          "description": "Undirected graph with cycle"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "No cycle",
          "description": "Undirected graph without cycle"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to detect cycle in a directed graph.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Detect cycles in a directed graph.",
        "inputFormat": "First line: V E. Next E lines: u v (directed edges).",
        "outputFormat": "Print \"Cycle detected\" or \"No cycle\".",
        "sampleInput": "4 4\n0 1\n1 2\n2 3\n3 1",
        "sampleOutput": "Cycle detected"
      },
      "testCases": [
        {
          "input": "4 4\n0 1\n1 2\n2 3\n3 1",
          "expectedOutput": "Cycle detected",
          "description": "Directed graph with cycle"
        },
        {
          "input": "3 3\n0 1\n1 2\n0 2",
          "expectedOutput": "No cycle",
          "description": "Directed graph without cycle"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to detect cycle using BFS.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Detect cycles in an undirected graph using BFS.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print \"Cycle detected\" or \"No cycle\".",
        "sampleInput": "4 4\n0 1\n1 2\n2 3\n3 0",
        "sampleOutput": "Cycle detected"
      },
      "testCases": [
        {
          "input": "4 4\n0 1\n1 2\n2 3\n3 0",
          "expectedOutput": "Cycle detected",
          "description": "Undirected graph with cycle detected by BFS"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "No cycle",
          "description": "Undirected graph without cycle detected by BFS"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to detect cycle using DFS.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Detect cycles in an undirected graph using DFS.",
        "inputFormat": "First line: V E. Next E lines: u v.",
        "outputFormat": "Print \"Cycle detected\" or \"No cycle\".",
        "sampleInput": "4 4\n0 1\n1 2\n2 3\n3 0",
        "sampleOutput": "Cycle detected"
      },
      "testCases": [
        {
          "input": "4 4\n0 1\n1 2\n2 3\n3 0",
          "expectedOutput": "Cycle detected",
          "description": "Undirected graph with cycle detected by DFS"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "No cycle",
          "description": "Undirected graph without cycle detected by DFS"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to find shortest path in an unweighted graph.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find the shortest path between two vertices in an unweighted graph.",
        "inputFormat": "First line: V E. Next E lines: u v. Last line: source destination.",
        "outputFormat": "Print the shortest path or \"No path exists\".",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0 3",
        "sampleOutput": "0 2 3"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0 3",
          "expectedOutput": "0 3",
          "description": "Direct edge gives shortest path"
        },
        {
          "input": "5 4\n0 1\n1 2\n2 3\n3 4\n0 4",
          "expectedOutput": "0 1 2 3 4",
          "description": "Shortest path in a linear graph"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to find shortest distance from source to all vertices.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find shortest distances from a source vertex to all other vertices.",
        "inputFormat": "First line: V E. Next E lines: u v. Last line: source vertex.",
        "outputFormat": "Print distances from source to each vertex.",
        "sampleInput": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0",
        "sampleOutput": "0: 0\n1: 1\n2: 1\n3: 2"
      },
      "testCases": [
        {
          "input": "4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0",
          "expectedOutput": "0: 0\n1: 1\n2: 1\n3: 2",
          "description": "Shortest distances from vertex 0"
        },
        {
          "input": "5 4\n0 1\n1 2\n2 3\n3 4\n1",
          "expectedOutput": "0: 1\n1: 0\n2: 1\n3: 2\n4: 3",
          "description": "Shortest distances from vertex 1"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to print shortest path from source to destination.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Print the shortest path from source to destination vertex.",
        "inputFormat": "First line: V E. Next E lines: u v. Last line: source destination.",
        "outputFormat": "Print the shortest path or \"No path exists\".",
        "sampleInput": "5 6\n0 1\n0 2\n1 3\n2 3\n3 4\n1 4\n0 4",
        "sampleOutput": "0 1 3 4"
      },
      "testCases": [
        {
          "input": "5 6\n0 1\n0 2\n1 3\n2 3\n3 4\n1 4\n0 4",
          "expectedOutput": "0 1 3 4",
          "description": "Shortest path from 0 to 4"
        },
        {
          "input": "4 3\n0 1\n1 2\n2 3\n0 3",
          "expectedOutput": "0 1 2 3",
          "description": "Shortest path in a linear graph"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to detect a cycle in a directed graph using DFS.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Detect if there is a cycle in a given directed graph using Depth First Search (DFS).",
        "inputFormat": "First line: V E (number of vertices and edges). Next E lines: u v (directed edge from u to v).",
        "outputFormat": "Print \"Cycle Detected\" if there is a cycle, otherwise print \"No Cycle\".",
        "sampleInput": "4 4\n0 1\n1 2\n2 3\n3 1",
        "sampleOutput": "Cycle Detected"
      },
      "testCases": [
        {
          "input": "4 4\n0 1\n1 2\n2 3\n3 1",
          "expectedOutput": "Cycle Detected",
          "description": "Graph with a directed cycle"
        },
        {
          "input": "3 2\n0 1\n1 2",
          "expectedOutput": "No Cycle",
          "description": "Acyclic directed graph"
        },
        {
          "input": "4 3\n0 1\n0 2\n2 3",
          "expectedOutput": "No Cycle",
          "description": "Another acyclic directed graph"
        }
      ]
    }
  ],
  "trees": [
    {
      "id": 1,
      "title": "Create a binary tree",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to create a basic binary tree structure with a root node.",
        "inputFormat": "No input required. The program should create a simple binary tree with a root node and two children.",
        "outputFormat": "Print the tree structure or node values.",
        "sampleInput": "",
        "sampleOutput": "Root: 1\nLeft Child: 2\nRight Child: 3"
      },
      "testCases": [
        {
          "input": "",
          "expectedOutput": "Root: 1\nLeft Child: 2\nRight Child: 3",
          "description": "Basic binary tree with root and two children"
        }
      ]
    },
    {
      "id": 2,
      "title": "Create a tree node",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to create a single tree node with data, left, and right pointers.",
        "inputFormat": "First line: value for the node.",
        "outputFormat": "Print the node value and its left/right pointers (should be null).",
        "sampleInput": "5",
        "sampleOutput": "Node: 5\nLeft: undefined\nRight: undefined"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "Node: 5\nLeft: undefined\nRight: undefined",
          "description": "Single node with value 5"
        },
        {
          "input": "10",
          "expectedOutput": "Node: 10\nLeft: undefined\nRight: undefined",
          "description": "Single node with value 10"
        }
      ]
    },
    {
      "id": 3,
      "title": "Insert nodes into a binary tree",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to insert nodes into a binary tree at specified positions.",
        "inputFormat": "First line: root value. Next lines: parentValue direction childValue (direction is \"left\" or \"right\").",
        "outputFormat": "Print the tree structure using inorder traversal.",
        "sampleInput": "1\n1 left 2\n1 right 3\n2 left 4",
        "sampleOutput": "4 2 1 3"
      },
      "testCases": [
        {
          "input": "1\n1 left 2\n1 right 3\n2 left 4",
          "expectedOutput": "4 2 1 3",
          "description": "Insert nodes at specific positions"
        },
        {
          "input": "10\n10 left 5\n10 right 15\n5 left 3\n5 right 7",
          "expectedOutput": "3 5 7 10 15",
          "description": "Insert multiple nodes"
        }
      ]
    },
    {
      "id": 4,
      "title": "Represent a tree using pointers",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to represent a binary tree using node pointers.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the tree structure using inorder traversal.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "2 1 3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2 1 3",
          "description": "Tree with 3 nodes"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3 2 4 1 5",
          "description": "Tree with 5 nodes"
        }
      ]
    },
    {
      "id": 5,
      "title": "Display basic tree structure",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to display a binary tree by printing each node and its left and right children (use 'null' if a child does not exist).",
        "inputFormat": "First line: root value. Next lines: parentValue direction childValue.",
        "outputFormat": "Print each node and its children in the format: 'nodeValue -> leftChildValue, rightChildValue'.",
        "sampleInput": "1\n1 left 2\n1 right 3",
        "sampleOutput": "1 -> 2, 3\n2 -> null, null\n3 -> null, null"
      },
      "testCases": [
        {
          "input": "1\n1 left 2\n1 right 3",
          "expectedOutput": "1 -> 2, 3\n2 -> null, null\n3 -> null, null",
          "description": "Simple 3-node tree"
        },
        {
          "input": "1\n1 left 2\n1 right 3\n2 left 4",
          "expectedOutput": "1 -> 2, 3\n2 -> 4, null\n3 -> null, null\n4 -> null, null",
          "description": "4-node tree"
        }
      ]
    },
    {
      "id": 6,
      "title": "Create a binary tree using user input",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to create a binary tree based on user input for each node.",
        "inputFormat": "First line: n (number of nodes). For each node: value, left child value, right child value (-1 for null).",
        "outputFormat": "Print the tree using inorder traversal.",
        "sampleInput": "3\n1 2 3\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "2 1 3"
      },
      "testCases": [
        {
          "input": "3\n1 2 3\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2 1 3",
          "description": "3-node tree"
        },
        {
          "input": "5\n1 2 5\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3 2 4 1 5",
          "description": "5-node tree"
        }
      ]
    },
    {
      "id": 7,
      "title": "Count total nodes in a binary tree",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the total number of nodes in a binary tree.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the total number of nodes.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "3",
          "description": "Tree with 3 nodes"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "5",
          "description": "Tree with 5 nodes"
        }
      ]
    },
    {
      "id": 8,
      "title": "Find maximum element in a binary tree",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the maximum element in a binary tree.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the maximum element value.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "3",
          "description": "Max is 3"
        },
        {
          "input": "5\n10 1 2\n5 -1 -1\n15 -1 -1\n20 -1 -1\n30 -1 -1",
          "expectedOutput": "30",
          "description": "Max is 30"
        }
      ]
    },
    {
      "id": 9,
      "title": "Search an element in a binary tree",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in a binary tree.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null). Last line: element to search.",
        "outputFormat": "Print \"Found\" or \"Not Found\".",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1\n2",
        "sampleOutput": "Found"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1\n2",
          "expectedOutput": "Found",
          "description": "Element exists"
        },
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1\n5",
          "expectedOutput": "Not Found",
          "description": "Element does not exist"
        }
      ]
    },
    {
      "id": 10,
      "title": "Delete a node from a binary tree",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to delete a node from a binary tree (replace with deepest rightmost node).",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null). Last line: value to delete.",
        "outputFormat": "Print the tree using inorder traversal after deletion.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1\n2",
        "sampleOutput": "3 1"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1\n2",
          "expectedOutput": "3 1",
          "description": "Delete node with value 2"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1\n1",
          "expectedOutput": "3 2 4 5",
          "description": "Delete root node"
        }
      ]
    },
    {
      "id": 11,
      "title": "Create a binary search tree",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to create a binary search tree from given elements.",
        "inputFormat": "First line: n (number of elements). Second line: n space-separated integers.",
        "outputFormat": "Print the BST using inorder traversal.",
        "sampleInput": "5\n3 1 4 2 5",
        "sampleOutput": "1 2 3 4 5"
      },
      "testCases": [
        {
          "input": "5\n3 1 4 2 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "BST with 5 elements"
        },
        {
          "input": "3\n5 3 7",
          "expectedOutput": "3 5 7",
          "description": "BST with 3 elements"
        }
      ]
    },
    {
      "id": 12,
      "title": "Insert an element into BST",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to insert an element into a binary search tree.",
        "inputFormat": "First line: n (number of existing elements). Second line: n space-separated integers. Third line: element to insert.",
        "outputFormat": "Print the BST using inorder traversal after insertion.",
        "sampleInput": "4\n3 1 4 2\n5",
        "sampleOutput": "1 2 3 4 5"
      },
      "testCases": [
        {
          "input": "4\n3 1 4 2\n5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Insert 5 into BST"
        },
        {
          "input": "3\n5 3 7\n4",
          "expectedOutput": "3 4 5 7",
          "description": "Insert 4 into BST"
        }
      ]
    },
    {
      "id": 13,
      "title": "Search an element in BST",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in a binary search tree.",
        "inputFormat": "First line: n (number of elements). Second line: n space-separated integers. Third line: element to search.",
        "outputFormat": "Print \"Found\" or \"Not Found\".",
        "sampleInput": "5\n3 1 4 2 5\n4",
        "sampleOutput": "Found"
      },
      "testCases": [
        {
          "input": "5\n3 1 4 2 5\n4",
          "expectedOutput": "Found",
          "description": "Element exists in BST"
        },
        {
          "input": "5\n3 1 4 2 5\n6",
          "expectedOutput": "Not Found",
          "description": "Element does not exist in BST"
        }
      ]
    },
    {
      "id": 14,
      "title": "Find minimum and maximum element in BST",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the minimum and maximum elements in a binary search tree.",
        "inputFormat": "First line: n (number of elements). Second line: n space-separated integers.",
        "outputFormat": "Print \"Minimum: x\nMaximum: y\".",
        "sampleInput": "5\n3 1 4 2 5",
        "sampleOutput": "Minimum: 1\nMaximum: 5"
      },
      "testCases": [
        {
          "input": "5\n3 1 4 2 5",
          "expectedOutput": "Minimum: 1\nMaximum: 5",
          "description": "BST with min 1 and max 5"
        },
        {
          "input": "3\n5 3 7",
          "expectedOutput": "Minimum: 3\nMaximum: 7",
          "description": "BST with min 3 and max 7"
        }
      ]
    },
    {
      "id": 15,
      "title": "Delete a node from BST",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to delete a node from a binary search tree while maintaining BST properties.",
        "inputFormat": "First line: n (number of elements). Second line: n space-separated integers. Third line: element to delete.",
        "outputFormat": "Print the BST using inorder traversal after deletion.",
        "sampleInput": "5\n3 1 4 2 5\n4",
        "sampleOutput": "1 2 3 5"
      },
      "testCases": [
        {
          "input": "5\n3 1 4 2 5\n4",
          "expectedOutput": "1 2 3 5",
          "description": "Delete node with value 4"
        },
        {
          "input": "5\n3 1 4 2 5\n3",
          "expectedOutput": "1 2 4 5",
          "description": "Delete root node"
        }
      ]
    },
    {
      "id": 16,
      "title": "Inorder traversal of a binary tree",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform inorder traversal of a binary tree.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the inorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "2 1 3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2 1 3",
          "description": "Inorder traversal of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3 2 4 1 5",
          "description": "Inorder traversal of 5-node tree"
        }
      ]
    },
    {
      "id": 17,
      "title": "Perform inorder traversal using recursion",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform inorder traversal of a binary tree using recursion.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the inorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "2 1 3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2 1 3",
          "description": "Recursive inorder traversal"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3 2 4 1 5",
          "description": "Recursive inorder traversal of larger tree"
        }
      ]
    },
    {
      "id": 18,
      "title": "Perform inorder traversal without recursion",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform inorder traversal of a binary tree without using recursion (iterative approach).",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the inorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "2 1 3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2 1 3",
          "description": "Iterative inorder traversal"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3 2 4 1 5",
          "description": "Iterative inorder traversal of larger tree"
        }
      ]
    },
    {
      "id": 19,
      "title": "Perform preorder traversal of a binary tree",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform preorder traversal of a binary tree.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the preorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "1 2 3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "1 2 3",
          "description": "Preorder traversal of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Preorder traversal of 5-node tree"
        }
      ]
    },
    {
      "id": 20,
      "title": "Perform preorder traversal using recursion",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform preorder traversal of a binary tree using recursion.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the preorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "1 2 3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "1 2 3",
          "description": "Recursive preorder traversal"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Recursive preorder traversal of larger tree"
        }
      ]
    },
    {
      "id": 21,
      "title": "Perform preorder traversal without recursion",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform preorder traversal of a binary tree without using recursion (iterative approach).",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the preorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "1 2 3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "1 2 3",
          "description": "Iterative preorder traversal"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Iterative preorder traversal of larger tree"
        }
      ]
    },
    {
      "id": 22,
      "title": "Perform postorder traversal of a binary tree",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform postorder traversal of a binary tree.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the postorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "2 3 1"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2 3 1",
          "description": "Postorder traversal of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3 4 2 5 1",
          "description": "Postorder traversal of 5-node tree"
        }
      ]
    },
    {
      "id": 23,
      "title": "Perform postorder traversal using recursion",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform postorder traversal of a binary tree using recursion.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the postorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "2 3 1"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2 3 1",
          "description": "Recursive postorder traversal"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3 4 2 5 1",
          "description": "Recursive postorder traversal of larger tree"
        }
      ]
    },
    {
      "id": 24,
      "title": "Perform postorder traversal without recursion",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform postorder traversal of a binary tree without using recursion (iterative approach).",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the postorder traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "2 3 1"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2 3 1",
          "description": "Iterative postorder traversal"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3 4 2 5 1",
          "description": "Iterative postorder traversal of larger tree"
        }
      ]
    },
    {
      "id": 25,
      "title": "Perform level order traversal of a binary tree",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform level order traversal (BFS) of a binary tree.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the level order traversal result.",
        "sampleInput": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
        "sampleOutput": "1 2 3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "1 2 3",
          "description": "Level order traversal of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "1 2 5 3 4",
          "description": "Level order traversal of 5-node tree"
        }
      ]
    },
    {
      "id": 26,
      "title": "Print binary tree level by level",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to print a binary tree level by level (each level on a new line).",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print each level on a separate line.",
        "sampleInput": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
        "sampleOutput": "1\n2 5\n3 4"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "1\n2 3",
          "description": "Level by level printing of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "1\n2 5\n3 4",
          "description": "Level by level printing of 5-node tree"
        }
      ]
    },
    {
      "id": 27,
      "title": "Find height of binary tree using level order traversal",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the height of a binary tree using level order traversal.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the height of the tree.",
        "sampleInput": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2",
          "description": "Height of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3",
          "description": "Height of 5-node tree"
        }
      ]
    },
    {
      "id": 28,
      "title": "Print zigzag level order traversal of a binary tree",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to print nodes in zigzag level order traversal (first level left to right, next right to left, etc.).",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the zigzag level order traversal.",
        "sampleInput": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
        "sampleOutput": "1 5 2 3 4"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "1 3 2",
          "description": "Zigzag traversal of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "1 5 2 3 4",
          "description": "Zigzag traversal of 5-node tree"
        }
      ]
    },
    {
      "id": 29,
      "title": "Find height of a binary tree using recursion",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the height of a binary tree using recursion.",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the height of the tree.",
        "sampleInput": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2",
          "description": "Recursive height of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3",
          "description": "Recursive height of 5-node tree"
        }
      ]
    },
    {
      "id": 30,
      "title": "Find height of a binary tree using iterative approach",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the height of a binary tree using an iterative approach (without recursion).",
        "inputFormat": "First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).",
        "outputFormat": "Print the height of the tree.",
        "sampleInput": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "3\n1 1 2\n2 -1 -1\n3 -1 -1",
          "expectedOutput": "2",
          "description": "Iterative height of 3-node tree"
        },
        {
          "input": "5\n1 1 4\n2 2 3\n3 -1 -1\n4 -1 -1\n5 -1 -1",
          "expectedOutput": "3",
          "description": "Iterative height of 5-node tree"
        }
      ]
    }
  ],
  "recursion": [
    {
      "id": 1,
      "title": "Write a program to print numbers from 1 to N using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print numbers from 1 to N using recursion. Create a recursive function that prints the current number and then calls itself with the next number until it reaches N.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print numbers from 1 to N.",
        "sampleInput": "5",
        "sampleOutput": "1\n2\n3\n4\n5"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "1\n2\n3\n4\n5",
          "description": "Print numbers from 1 to 5"
        },
        {
          "input": "3",
          "expectedOutput": "1\n2\n3",
          "description": "Print numbers from 1 to 3"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Single number"
        },
        {
          "input": "10",
          "expectedOutput": "1\n2\n3\n4\n5\n6\n7\n8\n9\n10",
          "description": "Print numbers from 1 to 10"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to print numbers from N to 1 using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print numbers from N to 1 using recursion. Create a recursive function that prints the current number and then calls itself with the previous number until it reaches 1.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print numbers from N to 1.",
        "sampleInput": "5",
        "sampleOutput": "5\n4\n3\n2\n1"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "5\n4\n3\n2\n1",
          "description": "Print numbers from 5 to 1"
        },
        {
          "input": "3",
          "expectedOutput": "3\n2\n1",
          "description": "Print numbers from 3 to 1"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Single number"
        },
        {
          "input": "7",
          "expectedOutput": "7\n6\n5\n4\n3\n2\n1",
          "description": "Print numbers from 7 to 1"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to find the sum of first N natural numbers using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the sum of first N natural numbers using recursion. The sum of first N natural numbers can be calculated as N + sum of first (N-1) numbers.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print the sum of first N natural numbers.",
        "sampleInput": "5",
        "sampleOutput": "15"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "15",
          "description": "Sum of first 5 natural numbers"
        },
        {
          "input": "3",
          "expectedOutput": "6",
          "description": "Sum of first 3 natural numbers"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Sum of first 1 natural number"
        },
        {
          "input": "10",
          "expectedOutput": "55",
          "description": "Sum of first 10 natural numbers"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to print all even numbers from 1 to N using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print all even numbers from 1 to N using recursion. Traverse through numbers 1 to N and print only even numbers using a recursive approach.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print all even numbers from 1 to N.",
        "sampleInput": "10",
        "sampleOutput": "2\n4\n6\n8\n10"
      },
      "testCases": [
        {
          "input": "10",
          "expectedOutput": "2\n4\n6\n8\n10",
          "description": "Even numbers from 1 to 10"
        },
        {
          "input": "5",
          "expectedOutput": "2\n4",
          "description": "Even numbers from 1 to 5"
        },
        {
          "input": "1",
          "expectedOutput": "",
          "description": "No even numbers from 1 to 1"
        },
        {
          "input": "12",
          "expectedOutput": "2\n4\n6\n8\n10\n12",
          "description": "Even numbers from 1 to 12"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to print all odd numbers from 1 to N using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print all odd numbers from 1 to N using recursion. Traverse through numbers 1 to N and print only odd numbers using a recursive approach.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print all odd numbers from 1 to N.",
        "sampleInput": "10",
        "sampleOutput": "1\n3\n5\n7\n9"
      },
      "testCases": [
        {
          "input": "10",
          "expectedOutput": "1\n3\n5\n7\n9",
          "description": "Odd numbers from 1 to 10"
        },
        {
          "input": "5",
          "expectedOutput": "1\n3\n5",
          "description": "Odd numbers from 1 to 5"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Single odd number"
        },
        {
          "input": "11",
          "expectedOutput": "1\n3\n5\n7\n9\n11",
          "description": "Odd numbers from 1 to 11"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to calculate factorial using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate factorial of a number using recursion. Factorial of N is N * factorial(N-1), with base case factorial(0) = 1.",
        "inputFormat": "First line: N (a non-negative integer).",
        "outputFormat": "Print the factorial of N.",
        "sampleInput": "5",
        "sampleOutput": "120"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "120",
          "description": "Factorial of 5"
        },
        {
          "input": "0",
          "expectedOutput": "1",
          "description": "Factorial of 0"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Factorial of 1"
        },
        {
          "input": "7",
          "expectedOutput": "5040",
          "description": "Factorial of 7"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to calculate factorial using iteration.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate factorial of a number using iteration. Use a loop to multiply numbers from 1 to N.",
        "inputFormat": "First line: N (a non-negative integer).",
        "outputFormat": "Print the factorial of N.",
        "sampleInput": "5",
        "sampleOutput": "120"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "120",
          "description": "Factorial of 5"
        },
        {
          "input": "0",
          "expectedOutput": "1",
          "description": "Factorial of 0"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "Factorial of 1"
        },
        {
          "input": "8",
          "expectedOutput": "40320",
          "description": "Factorial of 8"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to calculate Fibonacci series using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print the first N terms of Fibonacci series using recursion. Each term is the sum of the two preceding terms, starting from 0 and 1.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print the first N terms of Fibonacci series, space-separated.",
        "sampleInput": "5",
        "sampleOutput": "0 1 1 2 3"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "0 1 1 2 3",
          "description": "First 5 Fibonacci numbers"
        },
        {
          "input": "7",
          "expectedOutput": "0 1 1 2 3 5 8",
          "description": "First 7 Fibonacci numbers"
        },
        {
          "input": "1",
          "expectedOutput": "0",
          "description": "First 1 Fibonacci number"
        },
        {
          "input": "10",
          "expectedOutput": "0 1 1 2 3 5 8 13 21 34",
          "description": "First 10 Fibonacci numbers"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to calculate the Fibonacci series using iteration.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print the first N terms of Fibonacci series using iteration. Initialize first two terms and use a loop to calculate subsequent terms.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print the first N terms of Fibonacci series, space-separated.",
        "sampleInput": "5",
        "sampleOutput": "0 1 1 2 3"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "0 1 1 2 3",
          "description": "First 5 Fibonacci numbers"
        },
        {
          "input": "7",
          "expectedOutput": "0 1 1 2 3 5 8",
          "description": "First 7 Fibonacci numbers"
        },
        {
          "input": "1",
          "expectedOutput": "0",
          "description": "First 1 Fibonacci number"
        },
        {
          "input": "8",
          "expectedOutput": "0 1 1 2 3 5 8 13",
          "description": "First 8 Fibonacci numbers"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to count recursive calls in factorial.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate factorial using recursion and count how many recursive calls are made.",
        "inputFormat": "First line: N (a non-negative integer).",
        "outputFormat": "Print the factorial and the number of recursive calls.",
        "sampleInput": "5",
        "sampleOutput": "Factorial: 120\nCalls: 6"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "Factorial: 120\nCalls: 6",
          "description": "Basic factorial"
        },
        {
          "input": "1",
          "expectedOutput": "Factorial: 1\nCalls: 2",
          "description": "Single call"
        },
        {
          "input": "0",
          "expectedOutput": "Factorial: 1\nCalls: 1",
          "description": "Zero factorial"
        },
        {
          "input": "4",
          "expectedOutput": "Factorial: 24\nCalls: 5",
          "description": "Smaller factorial"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to calculate the factorial of a number with input validation.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate factorial with proper input validation. Handle negative numbers and other edge cases appropriately.",
        "inputFormat": "First line: N (an integer).",
        "outputFormat": "Print the factorial or an error message for invalid input.",
        "sampleInput": "5",
        "sampleOutput": "120"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "120",
          "description": "Valid input"
        },
        {
          "input": "-3",
          "expectedOutput": "Error: Negative number",
          "description": "Negative input"
        },
        {
          "input": "0",
          "expectedOutput": "1",
          "description": "Factorial of 0"
        },
        {
          "input": "10",
          "expectedOutput": "3628800",
          "description": "Factorial of 10"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to calculate factorial for multiple test cases.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate factorial for multiple test cases. Read the number of test cases, then for each test case read N and print its factorial.",
        "inputFormat": "First line: T (number of test cases). Next T lines: N (non-negative integers).",
        "outputFormat": "For each test case, print the factorial of N.",
        "sampleInput": "3\n5\n0\n3",
        "sampleOutput": "120\n1\n6"
      },
      "testCases": [
        {
          "input": "3\n5\n0\n3",
          "expectedOutput": "120\n1\n6",
          "description": "Multiple test cases"
        },
        {
          "input": "2\n7\n2",
          "expectedOutput": "5040\n2",
          "description": "Two test cases"
        },
        {
          "input": "4\n1\n5\n3\n8",
          "expectedOutput": "1\n120\n6\n40320",
          "description": "Four test cases"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to calculate factorial of a large number using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate factorial of a large number (up to 20) using recursion. Use appropriate data types to handle large numbers.",
        "inputFormat": "First line: N (a non-negative integer ≤ 20).",
        "outputFormat": "Print the factorial of N.",
        "sampleInput": "20",
        "sampleOutput": "2432902008176640000"
      },
      "testCases": [
        {
          "input": "20",
          "expectedOutput": "2432902008176640000",
          "description": "Factorial of 20"
        },
        {
          "input": "10",
          "expectedOutput": "3628800",
          "description": "Factorial of 10"
        },
        {
          "input": "15",
          "expectedOutput": "1307674368000",
          "description": "Factorial of 15"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to find nth Fibonacci number using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the Nth Fibonacci number using recursion. The Nth Fibonacci number is the sum of (N-1)th and (N-2)th Fibonacci numbers.",
        "inputFormat": "First line: N (a non-negative integer).",
        "outputFormat": "Print the Nth Fibonacci number.",
        "sampleInput": "6",
        "sampleOutput": "8"
      },
      "testCases": [
        {
          "input": "6",
          "expectedOutput": "8",
          "description": "6th Fibonacci number"
        },
        {
          "input": "10",
          "expectedOutput": "55",
          "description": "10th Fibonacci number"
        },
        {
          "input": "1",
          "expectedOutput": "1",
          "description": "1st Fibonacci number"
        },
        {
          "input": "0",
          "expectedOutput": "0",
          "description": "0th Fibonacci number"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to print Fibonacci series using recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to print Fibonacci series up to N terms using recursion. Generate the series by recursively calculating each term based on previous terms.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print the first N terms of Fibonacci series, space-separated.",
        "sampleInput": "5",
        "sampleOutput": "0 1 1 2 3"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "0 1 1 2 3",
          "description": "First 5 Fibonacci numbers"
        },
        {
          "input": "7",
          "expectedOutput": "0 1 1 2 3 5 8",
          "description": "First 7 Fibonacci numbers"
        },
        {
          "input": "1",
          "expectedOutput": "0",
          "description": "First 1 Fibonacci number"
        },
        {
          "input": "10",
          "expectedOutput": "0 1 1 2 3 5 8 13 21 34",
          "description": "First 10 Fibonacci numbers"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to check whether a number is palindrome using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to check if a number is a palindrome using recursion. Compare the first and last digits, then recursively check the remaining number.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print \"Palindrome\" or \"Not Palindrome\".",
        "sampleInput": "12321",
        "sampleOutput": "Palindrome"
      },
      "testCases": [
        {
          "input": "12321",
          "expectedOutput": "Palindrome",
          "description": "Palindrome number"
        },
        {
          "input": "12345",
          "expectedOutput": "Not Palindrome",
          "description": "Non-palindrome number"
        },
        {
          "input": "121",
          "expectedOutput": "Palindrome",
          "description": "Three-digit palindrome"
        },
        {
          "input": "123",
          "expectedOutput": "Not Palindrome",
          "description": "Non-palindrome three-digit number"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to reverse a number without using loops.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse a number using recursion without any loops. Extract the last digit in each recursive call and build the reversed number.",
        "inputFormat": "First line: N (a positive integer).",
        "outputFormat": "Print the reversed number.",
        "sampleInput": "12345",
        "sampleOutput": "54321"
      },
      "testCases": [
        {
          "input": "12345",
          "expectedOutput": "54321",
          "description": "Reverse of 12345"
        },
        {
          "input": "100",
          "expectedOutput": "1",
          "description": "Reverse of 100"
        },
        {
          "input": "5",
          "expectedOutput": "5",
          "description": "Single digit number"
        },
        {
          "input": "10000",
          "expectedOutput": "1",
          "description": "Reverse of 10000"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to calculate power of a number using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate the power of a number (x^n) using recursion. Multiply x by the result of x^(n-1) recursively until n becomes 0.",
        "inputFormat": "First line: x n (base and exponent, both integers).",
        "outputFormat": "Print the result of x^n.",
        "sampleInput": "2 5",
        "sampleOutput": "32"
      },
      "testCases": [
        {
          "input": "2 5",
          "expectedOutput": "32",
          "description": "2^5"
        },
        {
          "input": "3 4",
          "expectedOutput": "81",
          "description": "3^4"
        },
        {
          "input": "5 0",
          "expectedOutput": "1",
          "description": "Any number to power 0"
        },
        {
          "input": "10 3",
          "expectedOutput": "1000",
          "description": "10^3"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to calculate power using fast exponentiation.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate power using fast exponentiation with recursion. Use the property x^n = (x^(n/2))^2 when n is even to reduce the number of multiplications.",
        "inputFormat": "First line: x n (base and exponent, both integers).",
        "outputFormat": "Print the result of x^n.",
        "sampleInput": "2 10",
        "sampleOutput": "1024"
      },
      "testCases": [
        {
          "input": "2 10",
          "expectedOutput": "1024",
          "description": "2^10 using fast exponentiation"
        },
        {
          "input": "3 5",
          "expectedOutput": "243",
          "description": "3^5 using fast exponentiation"
        },
        {
          "input": "5 3",
          "expectedOutput": "125",
          "description": "5^3 using fast exponentiation"
        },
        {
          "input": "7 2",
          "expectedOutput": "49",
          "description": "7^2 using fast exponentiation"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to calculate power for negative exponent using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to calculate power for negative exponents using recursion. For negative exponents, take the reciprocal of the positive exponent result.",
        "inputFormat": "First line: x n (base and exponent, both integers, n can be negative).",
        "outputFormat": "Print the result of x^n (as a fraction if needed).",
        "sampleInput": "2 -3",
        "sampleOutput": "0.125"
      },
      "testCases": [
        {
          "input": "2 -3",
          "expectedOutput": "0.125",
          "description": "2^-3"
        },
        {
          "input": "5 -2",
          "expectedOutput": "0.04",
          "description": "5^-2"
        },
        {
          "input": "10 -1",
          "expectedOutput": "0.1",
          "description": "10^-1"
        },
        {
          "input": "3 -4",
          "expectedOutput": "0.012345679012345678",
          "description": "3^-4"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to print a string using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to print a string character by character using recursion. Print the first character, then recursively print the remaining substring.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print each character of the string on a new line.",
        "sampleInput": "Hello",
        "sampleOutput": "H\ne\nl\nl\no"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "H\ne\nl\nl\no",
          "description": "Print each character of \"Hello\""
        },
        {
          "input": "ABC",
          "expectedOutput": "A\nB\nC",
          "description": "Print each character of \"ABC\""
        },
        {
          "input": "A",
          "expectedOutput": "A",
          "description": "Single character"
        },
        {
          "input": "Recursion",
          "expectedOutput": "R\ne\nc\nu\nr\ns\ni\no\nn",
          "description": "Print each character of \"Recursion\""
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to reverse a string using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to reverse a string using recursion. Take the last character and concatenate it with the reverse of the remaining string.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print the reversed string.",
        "sampleInput": "Hello",
        "sampleOutput": "olleH"
      },
      "testCases": [
        {
          "input": "Hello",
          "expectedOutput": "olleH",
          "description": "Reverse of \"Hello\""
        },
        {
          "input": "ABC",
          "expectedOutput": "CBA",
          "description": "Reverse of \"ABC\""
        },
        {
          "input": "A",
          "expectedOutput": "A",
          "description": "Single character"
        },
        {
          "input": "Recursion",
          "expectedOutput": "noisruceR",
          "description": "Reverse of \"Recursion\""
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to check if a string is palindrome using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to check if a string is a palindrome using recursion. Compare the first and last characters, then recursively check the substring without these characters.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print \"Palindrome\" or \"Not Palindrome\".",
        "sampleInput": "madam",
        "sampleOutput": "Palindrome"
      },
      "testCases": [
        {
          "input": "madam",
          "expectedOutput": "Palindrome",
          "description": "Palindrome string"
        },
        {
          "input": "hello",
          "expectedOutput": "Not Palindrome",
          "description": "Non-palindrome string"
        },
        {
          "input": "a",
          "expectedOutput": "Palindrome",
          "description": "Single character"
        },
        {
          "input": "racecar",
          "expectedOutput": "Palindrome",
          "description": "Palindrome with odd length"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to count vowels in a string using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the number of vowels in a string using recursion. Check if the first character is a vowel, then recursively count vowels in the remaining string.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print the count of vowels in the string.",
        "sampleInput": "Hello World",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "Hello World",
          "expectedOutput": "3",
          "description": "Vowels in \"Hello World\""
        },
        {
          "input": "AEIOUaeiou",
          "expectedOutput": "10",
          "description": "All vowels"
        },
        {
          "input": "xyz",
          "expectedOutput": "0",
          "description": "No vowels"
        },
        {
          "input": "Programming",
          "expectedOutput": "3",
          "description": "Vowels in \"Programming\""
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to remove a specific character from a string using recursion.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to remove all occurrences of a specific character from a string using recursion. If the first character matches, skip it; otherwise include it and process the remaining string.",
        "inputFormat": "First line: a string. Second line: character to remove.",
        "outputFormat": "Print the string with the specified character removed.",
        "sampleInput": "hello world\no",
        "sampleOutput": "hell wrld"
      },
      "testCases": [
        {
          "input": "hello world\no",
          "expectedOutput": "hell wrld",
          "description": "Remove all \"o\" characters"
        },
        {
          "input": "abcdef\na",
          "expectedOutput": "bcdef",
          "description": "Remove all \"a\" characters"
        },
        {
          "input": "mississippi\ni",
          "expectedOutput": "msssspp",
          "description": "Remove all \"i\" characters"
        },
        {
          "input": "recursion\nr",
          "expectedOutput": "ecusion",
          "description": "Remove all \"r\" characters"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to generate all permutations of a string.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to generate all permutations of a string using recursion. For each character, place it at the first position and recursively generate permutations of the remaining characters.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print all permutations of the string, each on a new line.",
        "sampleInput": "abc",
        "sampleOutput": "abc\nacb\nbac\nbca\ncab\ncba"
      },
      "testCases": [
        {
          "input": "abc",
          "expectedOutput": "abc\nacb\nbac\nbca\ncab\ncba",
          "description": "All permutations of \"abc\""
        },
        {
          "input": "ab",
          "expectedOutput": "ab\nba",
          "description": "All permutations of \"ab\""
        },
        {
          "input": "a",
          "expectedOutput": "a",
          "description": "Single character"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to generate all subsets of a string.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to generate all subsets of a string using recursion. For each character, decide whether to include it or not and recursively generate subsets of the remaining characters..",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print all subsets of the string, each on a new line. Print \"EMPTY\" for the empty subset.",
        "sampleInput": "abc",
        "sampleOutput": "EMPTY\na\nb\nc\nab\nac\nbc\nabc"
      },
      "testCases": [
        {
          "input": "abc",
          "expectedOutput": "EMPTY\na\nb\nc\nab\nac\nbc\nabc",
          "description": "All subsets of \"abc\""
        },
        {
          "input": "ab",
          "expectedOutput": "EMPTY\na\nb\nab",
          "description": "All subsets of \"ab\""
        },
        {
          "input": "a",
          "expectedOutput": "EMPTY\na",
          "description": "All subsets of \"a\""
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to solve N-Queens problem.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to solve the N-Queens problem using recursion and backtracking. Place queens one by one in different columns and use recursion to place queens in remaining rows.",
        "inputFormat": "First line: N (size of the board).",
        "outputFormat": "Print all possible solutions, with each solution represented as a list of queen positions.",
        "sampleInput": "4",
        "sampleOutput": "[1, 3, 0, 2]\n[2, 0, 3, 1]"
      },
      "testCases": [
        {
          "input": "4",
          "expectedOutput": "[1, 3, 0, 2]\n[2, 0, 3, 1]",
          "description": "Solutions for 4-queens problem"
        },
        {
          "input": "1",
          "expectedOutput": "[0]",
          "description": "Solution for 1-queen problem"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to generate all combinations of balanced parentheses.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to generate all combinations of balanced parentheses for a given n using recursion. Add an opening parenthesis if possible, or a closing parenthesis if it maintains balance.",
        "inputFormat": "First line: n (number of pairs of parentheses).",
        "outputFormat": "Print all combinations of well-formed parentheses.",
        "sampleInput": "3",
        "sampleOutput": "((()))\n(()())\n(())()\n()(())\n()()()"
      },
      "testCases": [
        {
          "input": "3",
          "expectedOutput": "((()))\n(()())\n(())()\n()(())\n()()()",
          "description": "All combinations of 3 pairs of parentheses"
        },
        {
          "input": "2",
          "expectedOutput": "(())\n()()",
          "description": "All combinations of 2 pairs of parentheses"
        },
        {
          "input": "1",
          "expectedOutput": "()",
          "description": "Single pair of parentheses"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to solve maze paths using backtracking.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to find all possible paths in a maze from start to end using recursion and backtracking. Explore all possible directions from the current position and backtrack when a path does not lead to the solution.",
        "inputFormat": "First line: rows columns. Next rows lines: maze representation (0 = path, 1 = wall). Last line: start_row start_col end_row end_col.",
        "outputFormat": "Print all possible paths from start to end. Each path should be printed on a new line with directions separated by commas.",
        "sampleInput": "3 3\n0 0 0\n0 1 0\n0 0 0\n0 0 2 2",
        "sampleOutput": "Right, Right, Down, Down\nRight, Down, Right, Down\nDown, Right, Right, Down\nDown, Right, Down, Right"
      },
      "testCases": [
        {
          "input": "2 2\n0 0\n0 0\n0 0 1 1",
          "expectedOutput": "Right, Down\nDown, Right",
          "description": "Paths in 2x2 maze"
        },
        {
          "input": "3 3\n0 0 0\n0 1 0\n0 0 0\n0 0 2 2",
          "expectedOutput": "Right, Right, Down, Down\nDown, Down, Right, Right",
          "description": "Paths in 3x3 maze"
        }
      ]
    }
  ],
  "searching": [
    {
      "id": 1,
      "title": "Write a program to perform linear search on an array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in an array using linear search. Traverse the array from start to end and check if the current element matches the target element.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.",
        "outputFormat": "Print \"Element found at index [index]\" if found, otherwise print \"Element not found\".",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "Element found at index 2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "Element found at index 2",
          "description": "Element exists in middle"
        },
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "Element found at index 4",
          "description": "Element exists at end"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "Element not found",
          "description": "Element does not exist"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "Element found at index 0",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to search an element and return its index.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in an array and return its index. If the element is not found, return -1.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.",
        "outputFormat": "Print the index of the element if found, otherwise print -1.",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Element exists in middle"
        },
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "4",
          "description": "Element exists at end"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "-1",
          "description": "Element does not exist"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "0",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to check whether an element exists in an array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to check if an element exists in an array. Return true if found, false otherwise.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.",
        "outputFormat": "Print \"Found\" if element exists, otherwise print \"Not Found\".",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "Found"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "Found",
          "description": "Element exists"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "Not Found",
          "description": "Element does not exist"
        },
        {
          "input": "5\n10 20 30 40 50\n10",
          "expectedOutput": "Found",
          "description": "Element exists at beginning"
        },
        {
          "input": "1\n10\n20",
          "expectedOutput": "Not Found",
          "description": "Single element array, no match"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to count number of comparisons in linear search.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform linear search and count the number of comparisons made during the search.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.",
        "outputFormat": "Print the number of comparisons made during the search.",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "3",
          "description": "Element found in middle"
        },
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "5",
          "description": "Element found at end"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "5",
          "description": "Element not found"
        },
        {
          "input": "3\n10 20 30\n10",
          "expectedOutput": "1",
          "description": "Element found at beginning"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to find all occurrences of a given element using linear search.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find all indices where a given element occurs in an array using linear search.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.",
        "outputFormat": "Print all indices where the element occurs, space-separated. If not found, print \"Not Found\".",
        "sampleInput": "5\n10 20 30 20 50\n20",
        "sampleOutput": "1 3"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 30 20\n20",
          "expectedOutput": "1 2 4",
          "description": "Multiple occurrences"
        },
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Single occurrence"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "Not Found",
          "description": "No occurrences"
        },
        {
          "input": "3\n20 20 20\n20",
          "expectedOutput": "0 1 2",
          "description": "All elements match"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to perform binary search on a sorted array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in a sorted array using binary search. Repeatedly divide the search interval in half.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print \"Element found at index [index]\" if found, otherwise print \"Element not found\".",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "Element found at index 2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "Element found at index 2",
          "description": "Element exists in middle"
        },
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "Element found at index 4",
          "description": "Element exists at end"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "Element not found",
          "description": "Element does not exist"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "Element found at index 0",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to search an element using binary search iteratively.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in a sorted array using iterative binary search. Use a loop to repeatedly divide the search interval in half.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print the index of the element if found, otherwise print -1.",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Element exists in middle"
        },
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "4",
          "description": "Element exists at end"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "-1",
          "description": "Element does not exist"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "0",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to search an element using binary search recursively.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in a sorted array using recursive binary search. The function should call itself with the new search boundaries.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print the index of the element if found, otherwise print -1.",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Element exists in middle"
        },
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "4",
          "description": "Element exists at end"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "-1",
          "description": "Element does not exist"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "0",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to count number of comparisons in binary search.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to perform binary search and count the number of comparisons made during the search.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print the number of comparisons made during the search.",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Element found in middle"
        },
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "3",
          "description": "Element found at end"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "3",
          "description": "Element not found"
        },
        {
          "input": "8\n10 20 30 40 50 60 70 80\n70",
          "expectedOutput": "3",
          "description": "Larger array"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to check if an element is present using binary search.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to check if an element is present in a sorted array using binary search. Return true if found, false otherwise.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print \"Found\" if element exists, otherwise print \"Not Found\".",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "Found"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "Found",
          "description": "Element exists"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "Not Found",
          "description": "Element does not exist"
        },
        {
          "input": "5\n10 20 30 40 50\n10",
          "expectedOutput": "Found",
          "description": "Element exists at beginning"
        },
        {
          "input": "1\n10\n20",
          "expectedOutput": "Not Found",
          "description": "Single element array, no match"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to find an element in a sorted array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find an element in a sorted array using binary search. The array is already sorted in ascending order.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print the index of the element if found, otherwise print -1.",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Element exists in middle"
        },
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "4",
          "description": "Element exists at end"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "-1",
          "description": "Element does not exist"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "0",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to check if array is sorted before applying binary search.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to first check if an array is sorted, then perform binary search if it is sorted. If not sorted, perform linear search instead.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.",
        "outputFormat": "Print the index of the element if found, otherwise print -1. Also print whether binary or linear search was used.",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "Binary search used\n2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "Binary search used\n2",
          "description": "Sorted array"
        },
        {
          "input": "5\n10 50 20 30 40\n30",
          "expectedOutput": "Linear search used\n3",
          "description": "Unsorted array"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "Binary search used\n-1",
          "description": "Sorted array, element not found"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "Binary search used\n0",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to search an element in a descending sorted array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in a descending sorted array using binary search. Adjust the search logic for descending order.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated descending sorted integers. Third line: target element to search.",
        "outputFormat": "Print the index of the element if found, otherwise print -1.",
        "sampleInput": "5\n50 40 30 20 10\n30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n50 40 30 20 10\n30",
          "expectedOutput": "2",
          "description": "Element exists in middle"
        },
        {
          "input": "5\n50 40 30 20 10\n10",
          "expectedOutput": "4",
          "description": "Element exists at end"
        },
        {
          "input": "5\n50 40 30 20 10\n25",
          "expectedOutput": "-1",
          "description": "Element does not exist"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "0",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to search an element in a sorted array with duplicates.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in a sorted array that may contain duplicates. Return the first occurrence of the element.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers (may contain duplicates). Third line: target element to search.",
        "outputFormat": "Print the index of the first occurrence of the element if found, otherwise print -1.",
        "sampleInput": "5\n10 20 20 30 40\n20",
        "sampleOutput": "1"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 30 40\n20",
          "expectedOutput": "1",
          "description": "First occurrence of duplicate"
        },
        {
          "input": "5\n10 20 20 30 40\n40",
          "expectedOutput": "4",
          "description": "Unique element"
        },
        {
          "input": "5\n10 20 20 30 40\n25",
          "expectedOutput": "-1",
          "description": "Element does not exist"
        },
        {
          "input": "3\n20 20 20\n20",
          "expectedOutput": "0",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to find nearest element using binary search.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the nearest element to a given target in a sorted array using binary search. If the target exists, return it. Otherwise, return the closest element.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element.",
        "outputFormat": "Print the nearest element to the target.",
        "sampleInput": "5\n10 20 30 40 50\n25",
        "sampleOutput": "20"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "20",
          "description": "Target between two elements"
        },
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "30",
          "description": "Target exists in array"
        },
        {
          "input": "5\n10 20 30 40 50\n5",
          "expectedOutput": "10",
          "description": "Target less than all elements"
        },
        {
          "input": "5\n10 20 30 40 50\n55",
          "expectedOutput": "50",
          "description": "Target greater than all elements"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to find first occurrence of an element in a sorted array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the first occurrence of an element in a sorted array using binary search. The array may contain duplicates.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print the index of the first occurrence of the element if found, otherwise print -1.",
        "sampleInput": "5\n10 20 20 30 40\n20",
        "sampleOutput": "1"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 30 40\n20",
          "expectedOutput": "1",
          "description": "First occurrence of duplicate"
        },
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Unique element"
        },
        {
          "input": "5\n10 20 20 30 40\n25",
          "expectedOutput": "-1",
          "description": "Element does not exist"
        },
        {
          "input": "3\n20 20 20\n20",
          "expectedOutput": "0",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to find last occurrence of an element in a sorted array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the last occurrence of an element in a sorted array using binary search. The array may contain duplicates.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print the index of the last occurrence of the element if found, otherwise print -1.",
        "sampleInput": "5\n10 20 20 30 40\n20",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 30 40\n20",
          "expectedOutput": "2",
          "description": "Last occurrence of duplicate"
        },
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Unique element"
        },
        {
          "input": "5\n10 20 20 30 40\n25",
          "expectedOutput": "-1",
          "description": "Element does not exist"
        },
        {
          "input": "3\n20 20 20\n20",
          "expectedOutput": "2",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to find both first and last occurrence.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find both the first and last occurrence of an element in a sorted array using binary search. The array may contain duplicates.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print the first and last occurrence indices if found, otherwise print -1 -1.",
        "sampleInput": "5\n10 20 20 30 40\n20",
        "sampleOutput": "1 2"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 30 40\n20",
          "expectedOutput": "1 2",
          "description": "Multiple occurrences"
        },
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2 2",
          "description": "Single occurrence"
        },
        {
          "input": "5\n10 20 20 30 40\n25",
          "expectedOutput": "-1 -1",
          "description": "Element does not exist"
        },
        {
          "input": "3\n20 20 20\n20",
          "expectedOutput": "0 2",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to find total number of occurrences using binary search.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the total number of occurrences of an element in a sorted array using binary search. Use the first and last occurrence to calculate the count.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.",
        "outputFormat": "Print the total number of occurrences of the element.",
        "sampleInput": "5\n10 20 20 20 30\n20",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 20 30\n20",
          "expectedOutput": "3",
          "description": "Multiple occurrences"
        },
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "1",
          "description": "Single occurrence"
        },
        {
          "input": "5\n10 20 20 30 40\n25",
          "expectedOutput": "0",
          "description": "Element does not exist"
        },
        {
          "input": "3\n20 20 20\n20",
          "expectedOutput": "3",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to count occurrences in an unsorted array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the number of occurrences of an element in an unsorted array using linear search.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.",
        "outputFormat": "Print the number of occurrences of the element.",
        "sampleInput": "5\n10 20 20 30 20\n20",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 30 20\n20",
          "expectedOutput": "3",
          "description": "Multiple occurrences"
        },
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "1",
          "description": "Single occurrence"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "0",
          "description": "Element does not exist"
        },
        {
          "input": "3\n20 20 20\n20",
          "expectedOutput": "3",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to count frequency of elements using binary search.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the frequency of each element in a sorted array using binary search. For each unique element, find its first and last occurrence to determine its frequency.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers.",
        "outputFormat": "Print each element followed by its frequency, one per line.",
        "sampleInput": "5\n10 20 20 30 30",
        "sampleOutput": "10 1\n20 2\n30 2"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 30 30",
          "expectedOutput": "10 1\n20 2\n30 2",
          "description": "Multiple elements with duplicates"
        },
        {
          "input": "3\n10 20 30",
          "expectedOutput": "10 1\n20 1\n30 1",
          "description": "All unique elements"
        },
        {
          "input": "1\n10",
          "expectedOutput": "10 1",
          "description": "Single element"
        },
        {
          "input": "5\n10 10 10 10 10",
          "expectedOutput": "10 5",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to count duplicate elements in a sorted array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the number of duplicate elements in a sorted array. An element is duplicate if it appears more than once.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers.",
        "outputFormat": "Print the count of duplicate elements.",
        "sampleInput": "5\n10 20 20 30 30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n10 20 20 30 30",
          "expectedOutput": "2",
          "description": "Two duplicate elements"
        },
        {
          "input": "3\n10 20 30",
          "expectedOutput": "0",
          "description": "No duplicates"
        },
        {
          "input": "5\n10 10 10 10 10",
          "expectedOutput": "1",
          "description": "All elements same"
        },
        {
          "input": "6\n10 10 20 20 30 30",
          "expectedOutput": "3",
          "description": "Multiple duplicates"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to search an element in a rotated sorted array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to search for an element in a rotated sorted array using binary search. A rotated sorted array is one that was originally sorted in ascending order but then rotated at some pivot.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers (rotated sorted). Third line: target element to search.",
        "outputFormat": "Print the index of the element if found, otherwise print -1.",
        "sampleInput": "5\n40 50 10 20 30\n10",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n40 50 10 20 30\n10",
          "expectedOutput": "2",
          "description": "Element in rotated part"
        },
        {
          "input": "5\n40 50 10 20 30\n50",
          "expectedOutput": "1",
          "description": "Element in non-rotated part"
        },
        {
          "input": "5\n40 50 10 20 30\n25",
          "expectedOutput": "-1",
          "description": "Element not found"
        },
        {
          "input": "1\n10\n10",
          "expectedOutput": "0",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to find index of minimum element in rotated array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the index of the minimum element in a rotated sorted array using binary search. The minimum element is the pivot point where the array was rotated.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers (rotated sorted).",
        "outputFormat": "Print the index of the minimum element.",
        "sampleInput": "5\n40 50 10 20 30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n40 50 10 20 30",
          "expectedOutput": "2",
          "description": "Normal rotated array"
        },
        {
          "input": "5\n50 10 20 30 40",
          "expectedOutput": "1",
          "description": "Rotated at beginning"
        },
        {
          "input": "1\n10",
          "expectedOutput": "0",
          "description": "Single element"
        },
        {
          "input": "5\n10 20 30 40 50",
          "expectedOutput": "0",
          "description": "Not rotated"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to find number of rotations in rotated sorted array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the number of rotations in a rotated sorted array. The number of rotations is equal to the index of the minimum element.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers (rotated sorted).",
        "outputFormat": "Print the number of rotations.",
        "sampleInput": "5\n40 50 10 20 30",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n40 50 10 20 30",
          "expectedOutput": "2",
          "description": "Rotated twice"
        },
        {
          "input": "5\n50 10 20 30 40",
          "expectedOutput": "1",
          "description": "Rotated once"
        },
        {
          "input": "1\n10",
          "expectedOutput": "0",
          "description": "Single element"
        },
        {
          "input": "5\n10 20 30 40 50",
          "expectedOutput": "0",
          "description": "Not rotated"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to minimize maximum pages allocation.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to allocate minimum number of pages to students such that the maximum pages allocated to any student is minimized. Use binary search to find the optimal allocation.",
        "inputFormat": "First line: n (number of books). Second line: n space-separated integers representing pages in each book. Third line: m (number of students).",
        "outputFormat": "Print the minimum possible maximum pages allocated to a student.",
        "sampleInput": "4\n10 20 30 40\n2",
        "sampleOutput": "60"
      },
      "testCases": [
        {
          "input": "4\n10 20 30 40\n2",
          "expectedOutput": "60",
          "description": "Two students"
        },
        {
          "input": "4\n10 20 30 40\n3",
          "expectedOutput": "40",
          "description": "Three students"
        },
        {
          "input": "3\n10 20 30\n1",
          "expectedOutput": "60",
          "description": "Single student"
        },
        {
          "input": "5\n10 20 30 40 50\n2",
          "expectedOutput": "90",
          "description": "Five books, two students"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to find lower bound of an element in a sorted array.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the lower bound of an element in a sorted array using binary search. The lower bound is the first element that is not less than the target.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element.",
        "outputFormat": "Print the index of the lower bound.",
        "sampleInput": "5\n10 20 30 40 50\n25",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "2",
          "description": "Target between elements"
        },
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "2",
          "description": "Target exists"
        },
        {
          "input": "5\n10 20 30 40 50\n5",
          "expectedOutput": "0",
          "description": "Target less than all"
        },
        {
          "input": "5\n10 20 30 40 50\n55",
          "expectedOutput": "5",
          "description": "Target greater than all"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to find upper bound of an element in a sorted array.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to find the upper bound of an element in a sorted array using binary search. The upper bound is the first element that is greater than the target.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element.",
        "outputFormat": "Print the index of the upper bound.",
        "sampleInput": "5\n10 20 30 40 50\n30",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n30",
          "expectedOutput": "3",
          "description": "Target exists"
        },
        {
          "input": "5\n10 20 30 40 50\n25",
          "expectedOutput": "2",
          "description": "Target between elements"
        },
        {
          "input": "5\n10 20 30 40 50\n5",
          "expectedOutput": "0",
          "description": "Target less than all"
        },
        {
          "input": "5\n10 20 30 40 50\n55",
          "expectedOutput": "5",
          "description": "Target greater than all"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to count elements smaller than a given number.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the number of elements in a sorted array that are smaller than a given number using binary search.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target number.",
        "outputFormat": "Print the count of elements smaller than the target.",
        "sampleInput": "5\n10 20 30 40 50\n35",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n35",
          "expectedOutput": "3",
          "description": "Some elements smaller"
        },
        {
          "input": "5\n10 20 30 40 50\n5",
          "expectedOutput": "0",
          "description": "No elements smaller"
        },
        {
          "input": "5\n10 20 30 40 50\n55",
          "expectedOutput": "5",
          "description": "All elements smaller"
        },
        {
          "input": "3\n10 20 30\n15",
          "expectedOutput": "1",
          "description": "Middle case"
        }
      ]
    },
    {
      "id": 330,
      "title": "Write a program to count elements greater than a given number.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Write a program to count the number of elements in a sorted array that are greater than a given number using binary search.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers. Third line: target number.",
        "outputFormat": "Print the count of elements greater than the target.",
        "sampleInput": "5\n10 20 30 40 50\n35",
        "sampleOutput": "1"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n35",
          "expectedOutput": "2",
          "description": "Some elements greater"
        },
        {
          "input": "5\n10 20 30 40 50\n5",
          "expectedOutput": "5",
          "description": "All elements greater"
        },
        {
          "input": "5\n10 20 30 40 50\n55",
          "expectedOutput": "0",
          "description": "No elements greater"
        },
        {
          "input": "3\n10 20 30\n25",
          "expectedOutput": "1",
          "description": "Middle case"
        }
      ]
    }
  ],
  "sorting": [
    {
      "id": 1,
      "title": "Write a program to sort an array using Bubble Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement Bubble Sort algorithm to sort an array in ascending order by repeatedly swapping adjacent elements if they are in wrong order.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "10 13 14 29 37"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "10 13 14 29 37",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to optimize Bubble Sort by stopping early.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement optimized Bubble Sort that stops early if no swaps are made in a pass, indicating the array is already sorted.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "10 13 14 29 37"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "10 13 14 29 37",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted (should stop early)"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to count number of swaps in Bubble Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement Bubble Sort and count the total number of swaps performed during the sorting process.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the number of swaps made during sorting.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "4"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "5",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "0",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "10",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "0",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to count number of passes in Bubble Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement Bubble Sort and count the number of complete passes made through the array during sorting.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the number of passes made during sorting.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "3",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1",
          "description": "Already sorted (should stop after first pass)"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "4",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "1",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to sort array in descending order using Bubble Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Modify Bubble Sort to sort the array in descending order by changing the comparison condition.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array in descending order, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "37 29 14 13 10"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "37 29 14 13 10",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5 4 3 2 1",
          "description": "Already ascending"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "5 4 3 2 1",
          "description": "Already descending"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to sort an array using Selection Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement Selection Sort by repeatedly finding the minimum element from unsorted part and putting it at the beginning.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "10 13 14 29 37"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "10 13 14 29 37",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to count number of swaps in Selection Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement Selection Sort and count the number of swaps performed during the sorting process.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the number of swaps made during sorting.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "2",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "0",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "2",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "0",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to find minimum element in each pass.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement Selection Sort and print the minimum element found in each pass of the algorithm.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the minimum element found in each pass, one per line.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "10\n13\n14\n29"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "10\n13\n14\n29",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1\n2\n3\n4",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1\n2\n3\n4",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "",
          "description": "Single element (no passes needed)"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to sort array in descending order using Selection Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Modify Selection Sort to sort the array in descending order by finding the maximum element in each pass.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array in descending order, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "37 29 14 13 10"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "37 29 14 13 10",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5 4 3 2 1",
          "description": "Already ascending"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "5 4 3 2 1",
          "description": "Already descending"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to sort an array using Insertion Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement Insertion Sort by building the final sorted array one element at a time by inserting each new element into its proper position.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "10 13 14 29 37"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "10 13 14 29 37",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to count number of shifts in Insertion Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement Insertion Sort and count the number of shifts (element movements) performed during the sorting process.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the number of shifts made during sorting.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "6"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "5",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "0",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "10",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "0",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to sort nearly sorted array using Insertion Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Use Insertion Sort to sort an array that is already nearly sorted (each element is at most k positions away from its sorted position).",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers (nearly sorted).",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n10 13 14 29 12",
        "sampleOutput": "10 12 13 14 29"
      },
      "testCases": [
        {
          "input": "5\n10 13 14 29 12",
          "expectedOutput": "10 12 13 14 29",
          "description": "Nearly sorted"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 3 4 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Less sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to sort array in descending order using Insertion Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Modify Insertion Sort to sort the array in descending order by changing the comparison condition.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array in descending order, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "37 29 14 13 10"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "37 29 14 13 10",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5 4 3 2 1",
          "description": "Already ascending"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "5 4 3 2 1",
          "description": "Already descending"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 14,
      "title": "Sort an Array Using Merge Sort.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement the Merge Sort algorithm to sort an array of integers in ascending order.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "10 13 14 29 37"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "10 13 14 29 37",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 15,
      "title": "Implement Merge Sort Using Recursion.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement the Merge Sort algorithm using recursion to sort an array in ascending order.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "6\n12 11 13 5 6 7",
        "sampleOutput": "5 6 7 11 12 13"
      },
      "testCases": [
        {
          "input": "6\n12 11 13 5 6 7",
          "expectedOutput": "5 6 7 11 12 13",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n9",
          "expectedOutput": "9",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to sort an array using Counting Sort.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement Counting Sort for non-negative integers by counting the number of objects having distinct key values and using arithmetic to determine positions.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated non-negative integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n4 2 2 8 3 3 1",
        "sampleOutput": "1 2 2 3 3 4 8"
      },
      "testCases": [
        {
          "input": "7\n4 2 2 8 3 3 1",
          "expectedOutput": "1 2 2 3 3 4 8",
          "description": "Random array with duplicates"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to sort array containing negative numbers using Counting Sort.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Extend Counting Sort to handle negative numbers by finding the range of values and adjusting indices accordingly.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers (may include negatives).",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "8\n-5 3 2 -1 0 -4 1 2",
        "sampleOutput": "-5 -4 -1 0 1 2 2 3"
      },
      "testCases": [
        {
          "input": "8\n-5 3 2 -1 0 -4 1 2",
          "expectedOutput": "-5 -4 -1 0 1 2 2 3",
          "description": "Array with negatives"
        },
        {
          "input": "5\n-2 -1 0 1 2",
          "expectedOutput": "-2 -1 0 1 2",
          "description": "Already sorted with negatives"
        },
        {
          "input": "5\n2 1 0 -1 -2",
          "expectedOutput": "-2 -1 0 1 2",
          "description": "Reverse sorted with negatives"
        },
        {
          "input": "1\n0",
          "expectedOutput": "0",
          "description": "Single element (zero)"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to find frequency of elements using Counting Sort.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Use Counting Sort approach to count frequencies of each element in the array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print each element followed by its frequency, one per line.",
        "sampleInput": "5\n29 10 14 10 37",
        "sampleOutput": "10 2\n14 1\n29 1\n37 1"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 10 37",
          "expectedOutput": "10 2\n14 1\n29 1\n37 1",
          "description": "Random array"
        },
        {
          "input": "5\n1 1 2 2 3",
          "expectedOutput": "1 2\n2 2\n3 1",
          "description": "Array with duplicates"
        },
        {
          "input": "3\n5 5 5",
          "expectedOutput": "5 3",
          "description": "All elements same"
        },
        {
          "input": "1\n7",
          "expectedOutput": "7 1",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to sort characters of a string using Counting Sort.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement Counting Sort to sort characters in a string based on their ASCII values.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print the sorted string.",
        "sampleInput": "geeksforgeeks",
        "sampleOutput": "eeeefggkkorss"
      },
      "testCases": [
        {
          "input": "geeksforgeeks",
          "expectedOutput": "eeeefggkkorss",
          "description": "String with repeated characters"
        },
        {
          "input": "abcdef",
          "expectedOutput": "abcdef",
          "description": "Already sorted string"
        },
        {
          "input": "fedcba",
          "expectedOutput": "abcdef",
          "description": "Reverse sorted string"
        },
        {
          "input": "a",
          "expectedOutput": "a",
          "description": "Single character"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to implement Heap Sort.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement Heap Sort by first building a max heap from the array and then repeatedly extracting the maximum element from the heap.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "10 13 14 29 37"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "10 13 14 29 37",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "8\n12 11 13 5 6 7 1 2",
          "expectedOutput": "1 2 5 6 7 11 12 13",
          "description": "Larger random array"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to build Max Heap from an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Convert an array into a max heap where the value of each node is greater than or equal to the values of its children.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array representation of the max heap, space-separated.",
        "sampleInput": "5\n4 10 3 5 1",
        "sampleOutput": "10 5 3 4 1"
      },
      "testCases": [
        {
          "input": "5\n4 10 3 5 1",
          "expectedOutput": "10 5 3 4 1",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5 4 3 1 2",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "5 4 3 2 1",
          "description": "Already reverse sorted"
        },
        {
          "input": "1\n7",
          "expectedOutput": "7",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to build Min Heap from an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Convert an array into a min heap where the value of each node is less than or equal to the values of its children.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the array representation of the min heap, space-separated.",
        "sampleInput": "5\n4 10 3 5 1",
        "sampleOutput": "1 4 3 5 10"
      },
      "testCases": [
        {
          "input": "5\n4 10 3 5 1",
          "expectedOutput": "1 4 3 5 10",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 5 4",
          "description": "Reverse sorted"
        },
        {
          "input": "1\n7",
          "expectedOutput": "7",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to sort array using Heap Sort.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement Heap Sort by first building a max heap and then repeatedly extracting the maximum element.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the sorted array, space-separated.",
        "sampleInput": "5\n29 10 14 37 13",
        "sampleOutput": "10 13 14 29 37"
      },
      "testCases": [
        {
          "input": "5\n29 10 14 37 13",
          "expectedOutput": "10 13 14 29 37",
          "description": "Random array"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "Already sorted"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "1 2 3 4 5",
          "description": "Reverse sorted"
        },
        {
          "input": "8\n12 11 13 5 6 7 1 2",
          "expectedOutput": "1 2 5 6 7 11 12 13",
          "description": "Larger random array"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to find K largest elements using Heap.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Use a min heap to find the K largest elements in an array efficiently.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: k (number of largest elements to find).",
        "outputFormat": "Print the K largest elements in descending order, space-separated.",
        "sampleInput": "6\n7 10 4 3 20 15\n3",
        "sampleOutput": "20 15 10"
      },
      "testCases": [
        {
          "input": "6\n7 10 4 3 20 15\n3",
          "expectedOutput": "20 15 10",
          "description": "Find top 3 largest"
        },
        {
          "input": "5\n1 2 3 4 5\n2",
          "expectedOutput": "5 4",
          "description": "Find top 2 largest"
        },
        {
          "input": "5\n5 4 3 2 1\n5",
          "expectedOutput": "5 4 3 2 1",
          "description": "Find all elements"
        },
        {
          "input": "3\n10 20 30\n1",
          "expectedOutput": "30",
          "description": "Find top 1 largest"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to demonstrate stable sorting.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a stable sorting algorithm (like Bubble Sort or Insertion Sort) and demonstrate that it maintains the relative order of equal elements.",
        "inputFormat": "First line: n (size of array). Second line: n pairs of (value, original_index) to track stability.",
        "outputFormat": "Print the sorted array showing that equal elements maintain their original order.",
        "sampleInput": "5\n(29,0) (10,1) (14,2) (14,3) (37,4)",
        "sampleOutput": "(10,1) (14,2) (14,3) (29,0) (37,4)"
      },
      "testCases": [
        {
          "input": "5\n(29,0) (10,1) (14,2) (14,3) (37,4)",
          "expectedOutput": "(10,1) (14,2) (14,3) (29,0) (37,4)",
          "description": "Maintains order of equal elements"
        },
        {
          "input": "3\n(1,0) (1,1) (1,2)",
          "expectedOutput": "(1,0) (1,1) (1,2)",
          "description": "All elements equal"
        },
        {
          "input": "4\n(5,0) (3,1) (5,2) (1,3)",
          "expectedOutput": "(1,3) (3,1) (5,0) (5,2)",
          "description": "Multiple duplicates"
        },
        {
          "input": "1\n(7,0)",
          "expectedOutput": "(7,0)",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to demonstrate unstable sorting.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement an unstable sorting algorithm (like Selection Sort or Heap Sort) and demonstrate that it may change the relative order of equal elements.",
        "inputFormat": "First line: n (size of array). Second line: n pairs of (value, original_index) to track stability.",
        "outputFormat": "Print the sorted array showing that equal elements may not maintain their original order.",
        "sampleInput": "5\n(29,0) (10,1) (14,2) (14,3) (37,4)",
        "sampleOutput": "(10,1) (14,3) (14,2) (29,0) (37,4)"
      },
      "testCases": [
        {
          "input": "5\n(29,0) (10,1) (14,2) (14,3) (37,4)",
          "expectedOutput": "(10,1) (14,3) (14,2) (29,0) (37,4)",
          "description": "Order of equal elements may change"
        },
        {
          "input": "3\n(1,0) (1,1) (1,2)",
          "expectedOutput": "(1,0) (1,1) (1,2)",
          "description": "All elements equal (order may vary)"
        },
        {
          "input": "4\n(5,0) (3,1) (5,2) (1,3)",
          "expectedOutput": "(1,3) (3,1) (5,2) (5,0)",
          "description": "Multiple duplicates (order may vary)"
        },
        {
          "input": "1\n(7,0)",
          "expectedOutput": "(7,0)",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to remove duplicates in-place from sorted array.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Remove duplicates from a sorted array in-place and return the new length of the array without duplicates.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated sorted integers.",
        "outputFormat": "First line: new length of array. Second line: array with duplicates removed, space-separated.",
        "sampleInput": "5\n1 1 2 2 3",
        "sampleOutput": "3\n1 2 3"
      },
      "testCases": [
        {
          "input": "5\n1 1 2 2 3",
          "expectedOutput": "3\n1 2 3",
          "description": "Array with duplicates"
        },
        {
          "input": "5\n1 2 3 4 5",
          "expectedOutput": "5\n1 2 3 4 5",
          "description": "No duplicates"
        },
        {
          "input": "3\n2 2 2",
          "expectedOutput": "1\n2",
          "description": "All elements same"
        },
        {
          "input": "1\n5",
          "expectedOutput": "1\n5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to sort array based on absolute difference.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Sort an array based on the absolute difference between each element and a given value.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: x (value for absolute difference).",
        "outputFormat": "Print the sorted array based on absolute difference with x, space-separated.",
        "sampleInput": "5\n10 5 3 9 2\n7",
        "sampleOutput": "9 7 5 3 2"
      },
      "testCases": [
        {
          "input": "5\n10 5 3 9 2\n7",
          "expectedOutput": "5 9 10 3 2",
          "description": "Sort by absolute difference from 7"
        },
        {
          "input": "4\n1 2 3 4\n5",
          "expectedOutput": "4 3 2 1",
          "description": "All elements less than target"
        },
        {
          "input": "4\n8 9 10 11\n5",
          "expectedOutput": "9 8 11 10",
          "description": "All elements greater than target"
        },
        {
          "input": "3\n5 5 5\n5",
          "expectedOutput": "5 5 5",
          "description": "All elements equal to target"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to sort array of pairs based on second element.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Sort an array of pairs based on the second element of each pair.",
        "inputFormat": "First line: n (number of pairs). Next n lines: two space-separated integers representing each pair.",
        "outputFormat": "Print the sorted pairs, one per line with elements space-separated.",
        "sampleInput": "3\n5 10\n3 20\n7 5",
        "sampleOutput": "7 5\n5 10\n3 20"
      },
      "testCases": [
        {
          "input": "3\n5 10\n3 20\n7 5",
          "expectedOutput": "7 5\n5 10\n3 20",
          "description": "Sort by second element ascending"
        },
        {
          "input": "2\n1 5\n2 3",
          "expectedOutput": "2 3\n1 5",
          "description": "Needs sorting by second element"
        },
        {
          "input": "3\n1 10\n2 5\n3 10",
          "expectedOutput": "2 5\n1 10\n3 10",
          "description": "Tie in second elements"
        },
        {
          "input": "1\n5 10",
          "expectedOutput": "5 10",
          "description": "Single pair"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to sort strings based on length.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Sort an array of strings based on their lengths in ascending order.",
        "inputFormat": "First line: n (number of strings). Next n lines: one string per line.",
        "outputFormat": "Print the sorted strings, one per line.",
        "sampleInput": "3\ngeeksforgeeks\ngeeks\nforgeeks",
        "sampleOutput": "geeks\nforgeeks\ngeeksforgeeks"
      },
      "testCases": [
        {
          "input": "3\ngeeksforgeeks\ngeeks\nforgeeks",
          "expectedOutput": "geeks\nforgeeks\ngeeksforgeeks",
          "description": "Sort by length ascending"
        },
        {
          "input": "2\na\nbb",
          "expectedOutput": "a\nbb",
          "description": "Already sorted by length"
        },
        {
          "input": "3\naaa\nbb\nc",
          "expectedOutput": "c\nbb\naaa",
          "description": "Reverse sorted by length"
        },
        {
          "input": "1\nhello",
          "expectedOutput": "hello",
          "description": "Single string"
        }
      ]
    }
  ],
  "linked-list": [
    {
      "id": 1,
      "title": "Write a program to create a singly linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Create a singly linked list with a single node containing given data. The node should have a data field and a next pointer.",
        "inputFormat": "First line: data (integer value for the node).",
        "outputFormat": "Print \"Linked list created with node: [data]\".",
        "sampleInput": "5",
        "sampleOutput": "Linked list created with node: 5"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "Linked list created with node: 5",
          "description": "Single node creation"
        },
        {
          "input": "10",
          "expectedOutput": "Linked list created with node: 10",
          "description": "Different data value"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to insert nodes into a singly linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Insert multiple nodes into an existing singly linked list. Each new node should be appended at the end of the list.",
        "inputFormat": "First line: n (number of nodes to insert). Next n lines: data for each node.",
        "outputFormat": "Print the data of all nodes in the list, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "10 20 30",
          "description": "Three nodes inserted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single node inserted"
        },
        {
          "input": "4\n1\n2\n3\n4",
          "expectedOutput": "1 2 3 4",
          "description": "Four nodes inserted"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to delete a node from a singly linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Delete the first node from a singly linked list. Handle edge cases like empty list or single node list.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of remaining nodes, space-separated, or \"List is empty\" if all nodes are deleted.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "20 30",
          "description": "Delete from three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "List is empty",
          "description": "Delete from single-node list"
        },
        {
          "input": "2\n10\n20",
          "expectedOutput": "20",
          "description": "Delete from two-node list"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to display a singly linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Traverse and display all elements of a singly linked list from head to tail.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of all nodes in the list, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "10 20 30",
          "description": "Three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single-node list"
        },
        {
          "input": "0",
          "expectedOutput": "",
          "description": "Empty list"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to count the number of nodes in a singly linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Traverse the singly linked list and count the number of nodes present.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the count of nodes in the list.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "3",
          "description": "Three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "1",
          "description": "Single-node list"
        },
        {
          "input": "0",
          "expectedOutput": "0",
          "description": "Empty list"
        },
        {
          "input": "5\n1\n2\n3\n4\n5",
          "expectedOutput": "5",
          "description": "Five-node list"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to create a doubly linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Create a doubly linked list with a single node containing given data. The node should have data, next, and prev pointers.",
        "inputFormat": "First line: data (integer value for the node).",
        "outputFormat": "Print \"Doubly linked list created with node: [data]\".",
        "sampleInput": "5",
        "sampleOutput": "Doubly linked list created with node: 5"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "Doubly linked list created with node: 5",
          "description": "Single node creation"
        },
        {
          "input": "10",
          "expectedOutput": "Doubly linked list created with node: 10",
          "description": "Different data value"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to insert nodes into a doubly linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Insert multiple nodes into an existing doubly linked list. Each new node should be appended at the end.",
        "inputFormat": "First line: n (number of nodes to insert). Next n lines: data for each node.",
        "outputFormat": "Print the data of all nodes in forward order, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "10 20 30",
          "description": "Three nodes inserted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single node inserted"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to delete a node from a doubly linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Delete the first node from a doubly linked list, updating both next and prev pointers appropriately.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of remaining nodes in forward order, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "20 30",
          "description": "Delete from three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "",
          "description": "Delete from single-node list"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to traverse a doubly linked list forward.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Traverse a doubly linked list from head to tail and print each nodes data.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of all nodes in forward order, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "10 20 30",
          "description": "Three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single-node list"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to traverse a doubly linked list backward.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Traverse a doubly linked list from tail to head using the prev pointers and print each nodes data.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of all nodes in backward order, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "30 20 10"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "30 20 10",
          "description": "Three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single-node list"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to create a node dynamically.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Dynamically create a single node with given data and print its memory address and data.",
        "inputFormat": "First line: data (integer value for the node).",
        "outputFormat": "Print \"Node created with data: [data]\".",
        "sampleInput": "5",
        "sampleOutput": "Node created with data: 5"
      },
      "testCases": [
        {
          "input": "5",
          "expectedOutput": "Node created with data: 5",
          "description": "Create node with data 5"
        },
        {
          "input": "10",
          "expectedOutput": "Node created with data: 10",
          "description": "Create node with data 10"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to link multiple nodes together.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Create multiple nodes and link them together to form a linked list. Each node should point to the next node in sequence.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of all nodes in the list, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "10 20 30",
          "description": "Three nodes linked"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single node"
        },
        {
          "input": "4\n1\n2\n3\n4",
          "expectedOutput": "1 2 3 4",
          "description": "Four nodes linked"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to initialize head pointer of linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Create a linked list and properly initialize its head pointer to point to the first node.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print \"Head initialized to node with data: [first_node_data]\".",
        "sampleInput": "2\n10\n20",
        "sampleOutput": "Head initialized to node with data: 10"
      },
      "testCases": [
        {
          "input": "2\n10\n20",
          "expectedOutput": "Head initialized to node with data: 10",
          "description": "Two-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "Head initialized to node with data: 5",
          "description": "Single-node list"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to create a linked list from array elements.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Create a linked list where each node contains an element from the given array, in the same order.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the data of all nodes in the list, space-separated.",
        "sampleInput": "3\n10 20 30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10 20 30",
          "expectedOutput": "10 20 30",
          "description": "Three-element array"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single-element array"
        },
        {
          "input": "0",
          "expectedOutput": "",
          "description": "Empty array"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to traverse a linked list iteratively.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Traverse a linked list from head to tail using iteration and print each nodes data.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of all nodes in the list, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "10 20 30",
          "description": "Three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single-node list"
        },
        {
          "input": "0",
          "expectedOutput": "",
          "description": "Empty list"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to search an element in linked list.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Search for a given element in a linked list and return its position (1-based index) if found, otherwise return -1.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node. Last line: target element to search.",
        "outputFormat": "Print the 1-based position of the element if found, otherwise print -1.",
        "sampleInput": "3\n10\n20\n30\n20",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30\n20",
          "expectedOutput": "2",
          "description": "Element found in middle"
        },
        {
          "input": "3\n10\n20\n30\n10",
          "expectedOutput": "1",
          "description": "Element found at beginning"
        },
        {
          "input": "3\n10\n20\n30\n40",
          "expectedOutput": "-1",
          "description": "Element not found"
        },
        {
          "input": "1\n5\n5",
          "expectedOutput": "1",
          "description": "Single node list"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to insert a node at the beginning of linked list.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Insert a new node with given data at the beginning of a linked list, making it the new head.",
        "inputFormat": "First line: n (number of existing nodes). Next n lines: data for each existing node. Last line: data for new node.",
        "outputFormat": "Print the data of all nodes in the list after insertion, space-separated.",
        "sampleInput": "2\n20\n30\n10",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "2\n20\n30\n10",
          "expectedOutput": "10 20 30",
          "description": "Insert at beginning of two-node list"
        },
        {
          "input": "0\n5",
          "expectedOutput": "5",
          "description": "Insert into empty list"
        },
        {
          "input": "1\n20\n10",
          "expectedOutput": "10 20",
          "description": "Insert into single-node list"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to insert a node at the end of linked list.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Insert a new node with given data at the end of a linked list.",
        "inputFormat": "First line: n (number of existing nodes). Next n lines: data for each existing node. Last line: data for new node.",
        "outputFormat": "Print the data of all nodes in the list after insertion, space-separated.",
        "sampleInput": "2\n10\n20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "2\n10\n20\n30",
          "expectedOutput": "10 20 30",
          "description": "Insert at end of two-node list"
        },
        {
          "input": "0\n5",
          "expectedOutput": "5",
          "description": "Insert into empty list"
        },
        {
          "input": "1\n10\n20",
          "expectedOutput": "10 20",
          "description": "Insert into single-node list"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to insert a node at a given position.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Insert a new node with given data at a specified position (1-based index) in the linked list.",
        "inputFormat": "First line: n (number of existing nodes). Next n lines: data for each existing node. Last two lines: position and data for new node.",
        "outputFormat": "Print the data of all nodes in the list after insertion, space-separated.",
        "sampleInput": "2\n10\n30\n2\n20",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "2\n10\n30\n2\n20",
          "expectedOutput": "10 20 30",
          "description": "Insert in middle position"
        },
        {
          "input": "2\n10\n30\n1\n5",
          "expectedOutput": "5 10 30",
          "description": "Insert at beginning position"
        },
        {
          "input": "2\n10\n30\n3\n40",
          "expectedOutput": "10 30 40",
          "description": "Insert at end position"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to insert a node after a given node.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Insert a new node with given data after a specified node (identified by its data) in the linked list.",
        "inputFormat": "First line: n (number of existing nodes). Next n lines: data for each existing node. Last two lines: target node data and new node data.",
        "outputFormat": "Print the data of all nodes in the list after insertion, space-separated.",
        "sampleInput": "2\n10\n30\n10\n20",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "2\n10\n30\n10\n20",
          "expectedOutput": "10 20 30",
          "description": "Insert after first node"
        },
        {
          "input": "2\n10\n30\n30\n40",
          "expectedOutput": "10 30 40",
          "description": "Insert after last node"
        },
        {
          "input": "1\n10\n10\n20",
          "expectedOutput": "10 20",
          "description": "Insert after single node"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to insert a node before a given node.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Insert a new node with given data before a specified node (identified by its data) in the linked list.",
        "inputFormat": "First line: n (number of existing nodes). Next n lines: data for each existing node. Last two lines: target node data and new node data.",
        "outputFormat": "Print the data of all nodes in the list after insertion, space-separated.",
        "sampleInput": "2\n10\n30\n30\n20",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "2\n10\n30\n30\n20",
          "expectedOutput": "10 20 30",
          "description": "Insert before last node"
        },
        {
          "input": "2\n10\n30\n10\n5",
          "expectedOutput": "5 10 30",
          "description": "Insert before first node"
        },
        {
          "input": "1\n10\n10\n5",
          "expectedOutput": "5 10",
          "description": "Insert before single node"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to delete a node from beginning of linked list.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Delete the first node from the linked list and update the head pointer.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of remaining nodes, space-separated, or \"List is empty\" if all nodes are deleted.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "20 30",
          "description": "Delete from three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "List is empty",
          "description": "Delete from single-node list"
        },
        {
          "input": "2\n10\n20",
          "expectedOutput": "20",
          "description": "Delete from two-node list"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to delete a node from the end of a linked list.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Delete the last node from the linked list while maintaining the links between other nodes.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of remaining nodes, space-separated, or \"List is empty\" if all nodes are deleted.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "10 20"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "10 20",
          "description": "Delete from three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "List is empty",
          "description": "Delete from single-node list"
        },
        {
          "input": "2\n10\n20",
          "expectedOutput": "10",
          "description": "Delete from two-node list"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to delete a node at a given position.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Delete the node at a specified position (1-based index) in the linked list.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node. Last line: position to delete.",
        "outputFormat": "Print the data of remaining nodes, space-separated.",
        "sampleInput": "3\n10\n20\n30\n2",
        "sampleOutput": "10 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30\n2",
          "expectedOutput": "10 30",
          "description": "Delete middle node"
        },
        {
          "input": "3\n10\n20\n30\n1",
          "expectedOutput": "20 30",
          "description": "Delete first node"
        },
        {
          "input": "3\n10\n20\n30\n3",
          "expectedOutput": "10 20",
          "description": "Delete last node"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to delete a node with a given key from a singly linked list.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Delete the first occurrence of a node with given data from the linked list.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node. Last line: key to delete.",
        "outputFormat": "Print the data of remaining nodes, space-separated.",
        "sampleInput": "3\n10\n20\n30\n20",
        "sampleOutput": "10 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30\n20",
          "expectedOutput": "10 30",
          "description": "Delete middle node"
        },
        {
          "input": "3\n10\n20\n30\n10",
          "expectedOutput": "20 30",
          "description": "Delete first node"
        },
        {
          "input": "3\n10\n20\n30\n40",
          "expectedOutput": "10 20 30",
          "description": "Delete non-existent node"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to delete entire linked list.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Delete all nodes from a linked list and set the head pointer to null.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print \"All nodes deleted. List is empty.\"",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "All nodes deleted. List is empty."
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "All nodes deleted. List is empty.",
          "description": "Delete three-node list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "All nodes deleted. List is empty.",
          "description": "Delete single-node list"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to find the starting point of a cycle in a linked list.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Detect and find the starting node of a cycle in a linked list using Floyds cycle-finding algorithm.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node. Last line: position to create cycle (0 for no cycle).",
        "outputFormat": "Print the data of the node where cycle starts, or \"No cycle found\".",
        "sampleInput": "5\n1\n2\n3\n4\n5\n3",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n1\n2\n3\n4\n5\n3",
          "expectedOutput": "3",
          "description": "Cycle starting at node 3"
        },
        {
          "input": "4\n1\n2\n3\n4\n0",
          "expectedOutput": "No cycle found",
          "description": "No cycle in list"
        },
        {
          "input": "3\n1\n2\n3\n1",
          "expectedOutput": "1",
          "description": "Cycle starting at head"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to convert circular linked list to linear list.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Convert a circular linked list to a linear linked list by breaking the cycle at the tail node.",
        "inputFormat": "First line: n (number of nodes). Next n lines: data for each node.",
        "outputFormat": "Print the data of all nodes in the converted linear list, space-separated.",
        "sampleInput": "3\n10\n20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10\n20\n30",
          "expectedOutput": "10 20 30",
          "description": "Three-node circular list"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single-node circular list"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to merge two sorted linked lists.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Merge two sorted linked lists into one sorted linked list by comparing nodes and linking them in order.",
        "inputFormat": "First line: n (size of first list). Next n lines: data for first list. Next line: m (size of second list). Next m lines: data for second list.",
        "outputFormat": "Print the data of all nodes in the merged list, space-separated.",
        "sampleInput": "2\n10\n30\n2\n20\n40",
        "sampleOutput": "10 20 30 40"
      },
      "testCases": [
        {
          "input": "2\n10\n30\n2\n20\n40",
          "expectedOutput": "10 20 30 40",
          "description": "Merge two sorted lists"
        },
        {
          "input": "0\n2\n10\n20",
          "expectedOutput": "10 20",
          "description": "Merge with empty first list"
        },
        {
          "input": "2\n10\n20\n0",
          "expectedOutput": "10 20",
          "description": "Merge with empty second list"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to merge two unsorted linked lists.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Merge two unsorted linked lists by appending the second list to the end of the first list.",
        "inputFormat": "First line: n (size of first list). Next n lines: data for first list. Next line: m (size of second list). Next m lines: data for second list.",
        "outputFormat": "Print the data of all nodes in the merged list, space-separated.",
        "sampleInput": "2\n10\n30\n2\n20\n40",
        "sampleOutput": "10 30 20 40"
      },
      "testCases": [
        {
          "input": "2\n10\n30\n2\n20\n40",
          "expectedOutput": "10 30 20 40",
          "description": "Append second list to first"
        },
        {
          "input": "0\n2\n10\n20",
          "expectedOutput": "10 20",
          "description": "First list empty"
        },
        {
          "input": "2\n10\n20\n0",
          "expectedOutput": "10 20",
          "description": "Second list empty"
        }
      ]
    }
  ],
  "stack": [
    {
      "id": 1,
      "title": "Write a program to find previous greater element.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "For each element in the array, find the nearest greater element that appears before it. Use a stack to keep track of potential candidates.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the previous greater element for each element, or -1 if none exists, space-separated.",
        "sampleInput": "4\n4 5 2 25",
        "sampleOutput": "-1 -1 5 -1"
      },
      "testCases": [
        {
          "input": "4\n4 5 2 25",
          "expectedOutput": "-1 -1 5 -1",
          "description": "Standard case with previous greater elements"
        },
        {
          "input": "3\n10 4 2",
          "expectedOutput": "-1 10 4",
          "description": "Decreasing sequence"
        },
        {
          "input": "5\n5 4 3 2 1",
          "expectedOutput": "-1 5 4 3 2",
          "description": "Strictly decreasing"
        },
        {
          "input": "1\n5",
          "expectedOutput": "-1",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to implement basic stack operations (push, pop, peek).",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a stack with basic operations: push (add element), pop (remove top element), and peek (view top element without removing).",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop/peek) and value if applicable.",
        "outputFormat": "For each pop/peek operation, print the result on a new line.",
        "sampleInput": "5\npush 10\npush 20\npop\npush 30\npeek",
        "sampleOutput": "20\n30"
      },
      "testCases": [
        {
          "input": "5\npush 10\npush 20\npop\npush 30\npeek",
          "expectedOutput": "20\n30",
          "description": "Basic push, pop, and peek operations"
        },
        {
          "input": "3\npush 5\npush 10\npop",
          "expectedOutput": "10",
          "description": "Simple push and pop"
        },
        {
          "input": "2\npush 7\npeek",
          "expectedOutput": "7",
          "description": "Push and peek without pop"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to check if stack is empty.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a function to check if a stack is empty by verifying if its size is zero.",
        "inputFormat": "First line: n (number of elements to push). Second line: n space-separated integers to push. Third line: m (number of pop operations).",
        "outputFormat": "Print \"Empty\" if stack is empty after pops, otherwise print \"Not Empty\".",
        "sampleInput": "2\n10 20\n2",
        "sampleOutput": "Empty"
      },
      "testCases": [
        {
          "input": "2\n10 20\n2",
          "expectedOutput": "Empty",
          "description": "Stack becomes empty after pops"
        },
        {
          "input": "3\n10 20 30\n2",
          "expectedOutput": "Not Empty",
          "description": "Stack not empty after pops"
        },
        {
          "input": "0\n0",
          "expectedOutput": "Empty",
          "description": "Initially empty stack"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to find size of stack.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a function to return the current size (number of elements) in the stack.",
        "inputFormat": "First line: n (number of elements to push). Second line: n space-separated integers to push.",
        "outputFormat": "Print the size of the stack.",
        "sampleInput": "3\n10 20 30",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "3\n10 20 30",
          "expectedOutput": "3",
          "description": "Three elements pushed"
        },
        {
          "input": "0",
          "expectedOutput": "0",
          "description": "Empty stack"
        },
        {
          "input": "1\n5",
          "expectedOutput": "1",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to check balanced parentheses using stack.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Use a stack to check if a string of parentheses is balanced (each opening parenthesis has a corresponding closing parenthesis in the correct order).",
        "inputFormat": "First line: a string containing only parentheses characters.",
        "outputFormat": "Print \"Balanced\" if the parentheses are balanced, otherwise print \"Not Balanced\".",
        "sampleInput": "({[]})",
        "sampleOutput": "Balanced"
      },
      "testCases": [
        {
          "input": "({[]})",
          "expectedOutput": "Balanced",
          "description": "Balanced parentheses with different types"
        },
        {
          "input": "({[}])",
          "expectedOutput": "Not Balanced",
          "description": "Unbalanced parentheses"
        },
        {
          "input": "((()))",
          "expectedOutput": "Balanced",
          "description": "Nested balanced parentheses"
        },
        {
          "input": ")",
          "expectedOutput": "Not Balanced",
          "description": "Single closing parenthesis"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to implement stack using linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a stack using a linked list where each node contains data and a pointer to the next node. The head of the list represents the top of the stack.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop/peek) and value if applicable.",
        "outputFormat": "For each pop/peek operation, print the result on a new line.",
        "sampleInput": "3\npush 10\npush 20\npop",
        "sampleOutput": "20"
      },
      "testCases": [
        {
          "input": "3\npush 10\npush 20\npop",
          "expectedOutput": "20",
          "description": "Basic operations"
        },
        {
          "input": "2\npush 5\npeek",
          "expectedOutput": "5",
          "description": "Push and peek"
        },
        {
          "input": "4\npush 1\npush 2\npop\npop",
          "expectedOutput": "2\n1",
          "description": "Multiple push and pop"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to check if two stacks are identical.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Compare two stacks to check if they have the same elements in the same order.",
        "inputFormat": "First line: n (size of first stack). Second line: n space-separated integers. Third line: m (size of second stack). Fourth line: m space-separated integers.",
        "outputFormat": "Print \"Identical\" if stacks are identical, otherwise print \"Not Identical\".",
        "sampleInput": "3\n10 20 30\n3\n10 20 30",
        "sampleOutput": "Identical"
      },
      "testCases": [
        {
          "input": "3\n10 20 30\n3\n10 20 30",
          "expectedOutput": "Identical",
          "description": "Identical stacks"
        },
        {
          "input": "3\n10 20 30\n3\n10 30 20",
          "expectedOutput": "Not Identical",
          "description": "Same elements, different order"
        },
        {
          "input": "2\n1 2\n3\n1 2 3",
          "expectedOutput": "Not Identical",
          "description": "Different sizes"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to implement stack using two queues.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a stack using two queues where push operation is O(1) and pop operation is O(n).",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop) and value if applicable.",
        "outputFormat": "For each pop operation, print the popped element on a new line.",
        "sampleInput": "3\npush 10\npush 20\npop",
        "sampleOutput": "20"
      },
      "testCases": [
        {
          "input": "3\npush 10\npush 20\npop",
          "expectedOutput": "20",
          "description": "Basic operations"
        },
        {
          "input": "5\npush 1\npush 2\npush 3\npop\npop",
          "expectedOutput": "3\n2",
          "description": "Multiple operations"
        },
        {
          "input": "2\npush 5\npop",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to implement stack using one queue.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a stack using a single queue where both push and pop operations are O(n).",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop) and value if applicable.",
        "outputFormat": "For each pop operation, print the popped element on a new line.",
        "sampleInput": "3\npush 10\npush 20\npop",
        "sampleOutput": "20"
      },
      "testCases": [
        {
          "input": "3\npush 10\npush 20\npop",
          "expectedOutput": "20",
          "description": "Basic operations"
        },
        {
          "input": "4\npush 1\npush 2\npush 3\npop",
          "expectedOutput": "3",
          "description": "Multiple pushes then pop"
        },
        {
          "input": "2\npush 5\npop",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to reverse a stack using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Reverse a stack using recursion by removing the top element, reversing the remaining stack, and then inserting the top element at the bottom.",
        "inputFormat": "First line: n (size of stack). Second line: n space-separated integers (top to bottom).",
        "outputFormat": "Print the reversed stack elements from top to bottom, space-separated.",
        "sampleInput": "3\n10 20 30",
        "sampleOutput": "30 20 10"
      },
      "testCases": [
        {
          "input": "3\n10 20 30",
          "expectedOutput": "30 20 10",
          "description": "Three elements"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "4\n1 2 3 4",
          "expectedOutput": "4 3 2 1",
          "description": "Four elements"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to sort a stack using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Sort a stack using recursion by removing the top element, sorting the remaining stack, and then inserting the top element in its correct position.",
        "inputFormat": "First line: n (size of stack). Second line: n space-separated integers (top to bottom).",
        "outputFormat": "Print the sorted stack elements from top to bottom (smallest at top), space-separated.",
        "sampleInput": "3\n30 10 20",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n30 10 20",
          "expectedOutput": "10 20 30",
          "description": "Unsorted stack"
        },
        {
          "input": "3\n10 20 30",
          "expectedOutput": "10 20 30",
          "description": "Already sorted"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to convert infix to postfix expression.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Convert an infix expression to postfix notation using a stack to handle operator precedence and associativity.",
        "inputFormat": "First line: an infix expression as a string.",
        "outputFormat": "Print the equivalent postfix expression.",
        "sampleInput": "a+b*c",
        "sampleOutput": "abc*+"
      },
      "testCases": [
        {
          "input": "a+b*c",
          "expectedOutput": "abc*+",
          "description": "Basic expression with operator precedence"
        },
        {
          "input": "(a+b)*c",
          "expectedOutput": "ab+c*",
          "description": "Expression with parentheses"
        },
        {
          "input": "a+b+c",
          "expectedOutput": "ab+c+",
          "description": "Left-associative operators"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to convert infix to prefix expression.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Convert an infix expression to prefix notation by first converting to postfix and then reversing the result.",
        "inputFormat": "First line: an infix expression as a string.",
        "outputFormat": "Print the equivalent prefix expression.",
        "sampleInput": "a+b*c",
        "sampleOutput": "+a*bc"
      },
      "testCases": [
        {
          "input": "a+b*c",
          "expectedOutput": "+a*bc",
          "description": "Basic expression with operator precedence"
        },
        {
          "input": "(a+b)*c",
          "expectedOutput": "*+abc",
          "description": "Expression with parentheses"
        },
        {
          "input": "a+b+c",
          "expectedOutput": "++abc",
          "description": "Left-associative operators"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to evaluate postfix expression.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Evaluate a postfix expression using a stack to store operands and perform operations as operators are encountered.",
        "inputFormat": "First line: a postfix expression as a string with operands and operators separated by spaces.",
        "outputFormat": "Print the result of the evaluated expression.",
        "sampleInput": "2 3 * 5 4 * + 9 -",
        "sampleOutput": "17"
      },
      "testCases": [
        {
          "input": "2 3 * 5 4 * + 9 -",
          "expectedOutput": "17",
          "description": "Complex expression"
        },
        {
          "input": "5 1 2 + 4 * + 3 -",
          "expectedOutput": "14",
          "description": "Expression with multiple operations"
        },
        {
          "input": "10 20 +",
          "expectedOutput": "30",
          "description": "Simple addition"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to evaluate prefix expression.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Evaluate a prefix expression by reading the expression from right to left and using a stack to store operands.",
        "inputFormat": "First line: a prefix expression as a string with operands and operators separated by spaces.",
        "outputFormat": "Print the result of the evaluated expression.",
        "sampleInput": "- + * 2 3 * 5 4 9",
        "sampleOutput": "17"
      },
      "testCases": [
        {
          "input": "- + * 2 3 * 5 4 9",
          "expectedOutput": "17",
          "description": "Complex expression"
        },
        {
          "input": "+ 5 * 1 2 4",
          "expectedOutput": "7",
          "description": "Expression with multiple operations"
        },
        {
          "input": "+ 10 20",
          "expectedOutput": "30",
          "description": "Simple addition"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to find next greater element.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "For each element in the array, find the nearest greater element that appears after it. Use a stack to keep track of potential candidates.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the next greater element for each element, or -1 if none exists, space-separated.",
        "sampleInput": "4\n4 5 2 25",
        "sampleOutput": "5 25 25 -1"
      },
      "testCases": [
        {
          "input": "4\n4 5 2 25",
          "expectedOutput": "5 25 25 -1",
          "description": "Standard case with next greater elements"
        },
        {
          "input": "3\n13 7 6",
          "expectedOutput": "-1 -1 -1",
          "description": "Decreasing sequence"
        },
        {
          "input": "4\n5 4 3 2",
          "expectedOutput": "-1 -1 -1 -1",
          "description": "Strictly decreasing sequence"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to find the minimum element in a stack in O(1) time.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a stack that supports push, pop, and getMin operations all in O(1) time by maintaining an auxiliary stack for minimum elements.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMin) and value if applicable.",
        "outputFormat": "For each pop/getMin operation, print the result.",
        "sampleInput": "5\npush 3\npush 5\ngetMin\npush 2\ngetMin",
        "sampleOutput": "3\n2"
      },
      "testCases": [
        {
          "input": "5\npush 3\npush 5\ngetMin\npush 2\ngetMin",
          "expectedOutput": "3\n2",
          "description": "Basic operations with min tracking"
        },
        {
          "input": "4\npush 10\npush 5\npush 1\ngetMin",
          "expectedOutput": "1",
          "description": "Multiple pushes with decreasing values"
        },
        {
          "input": "3\npush 7\ngetMin\npush 3",
          "expectedOutput": "7",
          "description": "Get min after single push"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to implement two stacks in an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement two stacks in a single array by dividing the array into two halves and growing the stacks towards each other.",
        "inputFormat": "First line: n (size of array). Next lines: operations for stack1 and stack2 (push1/pop1/push2/pop2) with values if applicable.",
        "outputFormat": "For each pop operation, print the popped element and stack number.",
        "sampleInput": "4\npush1 10\npush2 20\npop1\npop2",
        "sampleOutput": "10 1\n20 2"
      },
      "testCases": [
        {
          "input": "4\npush1 10\npush2 20\npop1\npop2",
          "expectedOutput": "10 1\n20 2",
          "description": "Basic operations on both stacks"
        },
        {
          "input": "6\npush1 1\npush1 2\npush2 3\npop1\npush2 4\npop2",
          "expectedOutput": "2 1\n4 2",
          "description": "Multiple operations"
        },
        {
          "input": "2\npush1 5\npop1",
          "expectedOutput": "5 1",
          "description": "Single stack operation"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to find the middle element of a stack.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the middle element of a stack without using extra space. Use a slow pointer that moves one step for every two steps of the fast pointer.",
        "inputFormat": "First line: n (size of stack). Second line: n space-separated integers (bottom to top).",
        "outputFormat": "Print the middle element of the stack.",
        "sampleInput": "5\n10 20 30 40 50",
        "sampleOutput": "30"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50",
          "expectedOutput": "30",
          "description": "Odd number of elements"
        },
        {
          "input": "4\n10 20 30 40",
          "expectedOutput": "20",
          "description": "Even number of elements (lower middle)"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to delete middle element of a stack.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Delete the middle element of a stack by using recursion to reach the middle and then skipping that element when rebuilding the stack.",
        "inputFormat": "First line: n (size of stack). Second line: n space-separated integers (bottom to top).",
        "outputFormat": "Print the stack elements from top to bottom after deletion, space-separated.",
        "sampleInput": "5\n10 20 30 40 50",
        "sampleOutput": "50 40 20 10"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50",
          "expectedOutput": "50 40 20 10",
          "description": "Odd number of elements"
        },
        {
          "input": "4\n10 20 30 40",
          "expectedOutput": "40 30 10",
          "description": "Even number of elements"
        },
        {
          "input": "1\n5",
          "expectedOutput": "",
          "description": "Single element (becomes empty)"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to reverse a stack without using recursion.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Reverse a stack using an additional stack or queue without using recursion.",
        "inputFormat": "First line: n (size of stack). Second line: n space-separated integers (top to bottom).",
        "outputFormat": "Print the reversed stack elements from top to bottom, space-separated.",
        "sampleInput": "3\n10 20 30",
        "sampleOutput": "30 20 10"
      },
      "testCases": [
        {
          "input": "3\n10 20 30",
          "expectedOutput": "30 20 10",
          "description": "Three elements"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "4\n1 2 3 4",
          "expectedOutput": "4 3 2 1",
          "description": "Four elements"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to merge two stacks.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Merge two stacks by popping all elements from both stacks, combining them, and then pushing them back in sorted order.",
        "inputFormat": "First line: n (size of first stack). Second line: n space-separated integers (top to bottom). Third line: m (size of second stack). Fourth line: m space-separated integers (top to bottom).",
        "outputFormat": "Print the merged stack elements from top to bottom, space-separated.",
        "sampleInput": "2\n30 10\n2\n40 20",
        "sampleOutput": "40 30 20 10"
      },
      "testCases": [
        {
          "input": "2\n30 10\n2\n40 20",
          "expectedOutput": "40 30 20 10",
          "description": "Merge two stacks in descending order"
        },
        {
          "input": "0\n2\n10 20",
          "expectedOutput": "20 10",
          "description": "First stack empty"
        },
        {
          "input": "2\n10 20\n0",
          "expectedOutput": "20 10",
          "description": "Second stack empty"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to find the maximum element in a stack in O(1) time.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a stack that supports push, pop, and getMax operations all in O(1) time by maintaining an auxiliary stack for maximum elements.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMax) and value if applicable.",
        "outputFormat": "For each pop/getMax operation, print the result on a new line.",
        "sampleInput": "5\npush 3\npush 5\ngetMax\npush 2\ngetMax",
        "sampleOutput": "5\n5"
      },
      "testCases": [
        {
          "input": "5\npush 3\npush 5\ngetMax\npush 2\ngetMax",
          "expectedOutput": "5\n5",
          "description": "Basic operations with max tracking"
        },
        {
          "input": "4\npush 10\npush 5\npush 1\ngetMax",
          "expectedOutput": "10",
          "description": "Multiple pushes with decreasing values"
        },
        {
          "input": "3\npush 7\ngetMax\npush 3",
          "expectedOutput": "7",
          "description": "Get max after single push"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to implement a stack that supports getMax() in O(1) time.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a stack where getMax() operation returns the maximum element in O(1) time by storing maximum information with each element.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMax) and value if applicable.",
        "outputFormat": "For each pop/getMax operation, print the result on a new line.",
        "sampleInput": "5\npush 3\npush 5\ngetMax\npush 2\ngetMax",
        "sampleOutput": "5\n5"
      },
      "testCases": [
        {
          "input": "5\npush 3\npush 5\ngetMax\npush 2\ngetMax",
          "expectedOutput": "5\n5",
          "description": "Basic operations with max tracking"
        },
        {
          "input": "6\npush 10\npush 5\npush 15\ngetMax\npop\ngetMax",
          "expectedOutput": "15\n15\n10",
          "description": "Push, pop, and getMax operations"
        },
        {
          "input": "2\npush 7\ngetMax",
          "expectedOutput": "7",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to compare stack and queue implementations.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Implement both stack and queue and compare their performance for a series of operations.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop for stack, enqueue/dequeue for queue) and value if applicable.",
        "outputFormat": "For each pop/dequeue operation, print the result and data structure type on a new line.",
        "sampleInput": "4\npush 10\nenqueue 20\npop\ndequeue",
        "sampleOutput": "10 stack\n20 queue"
      },
      "testCases": [
        {
          "input": "4\npush 10\nenqueue 20\npop\ndequeue",
          "expectedOutput": "10 stack\n20 queue",
          "description": "Basic operations on both"
        },
        {
          "input": "6\npush 1\npush 2\nenqueue 3\nenqueue 4\npop\ndequeue",
          "expectedOutput": "2 stack\n3 queue",
          "description": "Multiple operations"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to implement k stacks in a single array.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Implement k stacks in a single array by dividing the array into k equal parts and managing each stack within its allocated space.",
        "inputFormat": "First line: n (size of array) and k (number of stacks). Next lines: operations for each stack (push/pop followed by stack number) with values if applicable.",
        "outputFormat": "For each pop operation, print the popped element and stack number on a new line.",
        "sampleInput": "6 2\npush 1 10\npush 2 20\npop 1\npop 2",
        "sampleOutput": "10 1\n20 2"
      },
      "testCases": [
        {
          "input": "6 2\npush 1 10\npush 2 20\npop 1\npop 2",
          "expectedOutput": "10 1\n20 2",
          "description": "Basic operations on two stacks"
        },
        {
          "input": "8 3\npush 1 1\npush 2 2\npush 3 3\npop 1\npop 2\npop 3",
          "expectedOutput": "1 1\n2 2\n3 3",
          "description": "Operations on three stacks"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to implement LRU cache using stack.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Implement an LRU (Least Recently Used) cache using a stack to track the most recently used items and a hash map for O(1) access.",
        "inputFormat": "First line: capacity of cache. Next lines: operations (get/put) with key and value if applicable.",
        "outputFormat": "For each get operation, print the value or -1 if not found. For put operations, print \"Added\" or \"Updated\".",
        "sampleInput": "2\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2",
        "sampleOutput": "Added\nAdded\n1\nAdded\n-1"
      },
      "testCases": [
        {
          "input": "2\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2",
          "expectedOutput": "Added\nAdded\n1\nAdded\n-1",
          "description": "Basic LRU cache operations"
        },
        {
          "input": "1\nput 1 1\nget 1\nput 1 2\nget 1",
          "expectedOutput": "Added\n1\nUpdated\n2",
          "description": "Cache update operation"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to implement a special stack that returns min in O(1) time and O(1) space.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Implement a special stack that can return the minimum element in O(1) time and uses only O(1) extra space by storing the difference between current element and minimum element.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMin) and value if applicable.",
        "outputFormat": "For each pop/getMin operation, print the result on a new line.",
        "sampleInput": "5\npush 3\npush 5\ngetMin\npush 2\ngetMin",
        "sampleOutput": "3\n2"
      },
      "testCases": [
        {
          "input": "5\npush 3\npush 5\ngetMin\npush 2\ngetMin",
          "expectedOutput": "3\n2",
          "description": "Basic operations with min tracking"
        },
        {
          "input": "6\npush 10\npush 5\npush 15\ngetMin\npop\ngetMin",
          "expectedOutput": "5\n5",
          "description": "Push, pop, and getMin operations"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to find the Next Greater Element for every element in an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given an array, print the Next Greater Element (NGE) for every element. The Next Greater Element for an element x is the first greater element on the right side of x in the array. Elements for which no greater element exist, consider the next greater element as -1.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the Next Greater Element for each element, space-separated.",
        "sampleInput": "4\n4 5 2 25",
        "sampleOutput": "5 25 25 -1"
      },
      "testCases": [
        {
          "input": "4\n4 5 2 25",
          "expectedOutput": "5 25 25 -1",
          "description": "Basic monotonic stack"
        },
        {
          "input": "4\n13 7 6 12",
          "expectedOutput": "-1 12 12 -1",
          "description": "Random order elements"
        },
        {
          "input": "4\n1 2 3 4",
          "expectedOutput": "2 3 4 -1",
          "description": "Sorted ascending"
        },
        {
          "input": "4\n4 3 2 1",
          "expectedOutput": "-1 -1 -1 -1",
          "description": "Sorted descending"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to find the celebrity in a party.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "In a party of N people, only one person is a celebrity. A celebrity is a person who is known to everyone but does not know anyone at the party. You are given a square matrix M of size N x N where M[i][j] = 1 means ith person knows jth person and M[i][j] = 0 means ith person does not know jth person. Find the celebrity. If no celebrity exists, print -1.",
        "inputFormat": "First line: N (number of people). Next N lines: N space-separated integers representing the matrix M.",
        "outputFormat": "Print the index of the celebrity (0-indexed) or -1 if no celebrity is present.",
        "sampleInput": "3\n0 1 0\n0 0 0\n0 1 0",
        "sampleOutput": "1"
      },
      "testCases": [
        {
          "input": "3\n0 1 0\n0 0 0\n0 1 0",
          "expectedOutput": "1",
          "description": "Celebrity is person 1"
        },
        {
          "input": "3\n0 1 0\n0 0 1\n1 0 0",
          "expectedOutput": "-1",
          "description": "No celebrity"
        },
        {
          "input": "2\n0 1\n0 0",
          "expectedOutput": "1",
          "description": "Simple two-person case"
        }
      ]
    }
  ],
  "queue": [
    {
      "id": 1,
      "title": "Write a program to demonstrate basic queue operations.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a queue with basic operations: enqueue (add to rear), dequeue (remove from front), and peek (view front element without removing).",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue/peek) and value if applicable.",
        "outputFormat": "For each dequeue/peek operation, print the result on a new line.",
        "sampleInput": "5\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30\npeek",
        "sampleOutput": "10\n30"
      },
      "testCases": [
        {
          "input": "5\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30\npeek",
          "expectedOutput": "10\n20",
          "description": "Basic enqueue, dequeue, and peek operations"
        },
        {
          "input": "2\nenqueue 5\ndequeue",
          "expectedOutput": "5",
          "description": "Single element enqueue and dequeue"
        },
        {
          "input": "3\nenqueue 1\nenqueue 2\ndequeue",
          "expectedOutput": "1",
          "description": "Multiple enqueues then dequeue"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to check whether a queue is empty or full.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement functions to check if a queue is empty (no elements) or full (reached capacity).",
        "inputFormat": "First line: capacity of queue. Second line: n (number of elements to enqueue). Third line: n space-separated integers to enqueue. Fourth line: m (number of dequeues).",
        "outputFormat": "Print \"Empty\" if queue is empty after dequeues, \"Full\" if queue is full after enqueues, or \"Neither\" otherwise.",
        "sampleInput": "3\n2\n10 20\n1",
        "sampleOutput": "Neither"
      },
      "testCases": [
        {
          "input": "3\n2\n10 20\n1",
          "expectedOutput": "Neither",
          "description": "Queue neither empty nor full"
        },
        {
          "input": "2\n2\n10 20\n2",
          "expectedOutput": "Empty",
          "description": "Queue becomes empty after dequeues"
        },
        {
          "input": "2\n3\n10 20 30\n0",
          "expectedOutput": "Full",
          "description": "Queue becomes full after enqueues"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to find the size of a queue.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a function to return the current number of elements in the queue.",
        "inputFormat": "First line: n (number of elements to enqueue). Second line: n space-separated integers to enqueue.",
        "outputFormat": "Print the size of the queue.",
        "sampleInput": "3\n10 20 30",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "3\n10 20 30",
          "expectedOutput": "3",
          "description": "Three elements enqueued"
        },
        {
          "input": "0",
          "expectedOutput": "0",
          "description": "Empty queue"
        },
        {
          "input": "1\n5",
          "expectedOutput": "1",
          "description": "Single element"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to display all elements of a queue.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a function to display all elements in the queue from front to rear without modifying the queue.",
        "inputFormat": "First line: n (number of elements). Second line: n space-separated integers to enqueue.",
        "outputFormat": "Print all elements from front to rear, space-separated.",
        "sampleInput": "3\n10 20 30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "3\n10 20 30",
          "expectedOutput": "10 20 30",
          "description": "Three elements"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "0",
          "expectedOutput": "",
          "description": "Empty queue"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to implement a queue using array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a queue using a fixed-size array with front and rear pointers to track positions.",
        "inputFormat": "First line: capacity of queue. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "3\n3\nenqueue 10\nenqueue 20\ndequeue",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "3\n3\nenqueue 10\nenqueue 20\ndequeue",
          "expectedOutput": "10",
          "description": "Basic operations within capacity"
        },
        {
          "input": "2\n3\nenqueue 10\nenqueue 20\nenqueue 30",
          "expectedOutput": "",
          "description": "Queue overflow"
        },
        {
          "input": "2\n1\ndequeue",
          "expectedOutput": "",
          "description": "Queue underflow"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to implement a queue using linked list.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a queue using a linked list where each node contains data and a pointer to the next node. Maintain front and rear pointers.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "3\nenqueue 10\nenqueue 20\ndequeue",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "3\nenqueue 10\nenqueue 20\ndequeue",
          "expectedOutput": "10",
          "description": "Basic operations"
        },
        {
          "input": "2\nenqueue 5\ndequeue",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "4\nenqueue 1\nenqueue 2\ndequeue\ndequeue",
          "expectedOutput": "1\n2",
          "description": "Multiple operations"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to handle queue overflow and underflow.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a queue that handles overflow (when queue is full) and underflow (when queue is empty) conditions appropriately.",
        "inputFormat": "First line: capacity of queue. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each operation, print the result or \"Queue Overflow\"/\"Queue Underflow\" if applicable.",
        "sampleInput": "2\n4\nenqueue 10\nenqueue 20\nenqueue 30\ndequeue",
        "sampleOutput": "\n\nQueue Overflow\n10"
      },
      "testCases": [
        {
          "input": "2\n4\nenqueue 10\nenqueue 20\nenqueue 30\ndequeue",
          "expectedOutput": "Queue Overflow\n10",
          "description": "Overflow and successful dequeue"
        },
        {
          "input": "1\n3\nenqueue 10\ndequeue\ndequeue",
          "expectedOutput": "10\nQueue Underflow",
          "description": "Underflow after dequeue"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to implement dynamic queue.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a queue that can grow dynamically when it becomes full, using array resizing or linked list.",
        "inputFormat": "First line: initial capacity. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "2\n4\nenqueue 10\nenqueue 20\nenqueue 30\ndequeue",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "2\n4\nenqueue 10\nenqueue 20\nenqueue 30\ndequeue",
          "expectedOutput": "10",
          "description": "Queue expands dynamically"
        },
        {
          "input": "1\n2\nenqueue 5\ndequeue",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "2\n4\nenqueue 1\nenqueue 2\nenqueue 3\ndequeue",
          "expectedOutput": "1",
          "description": "Multiple elements"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to implement circular queue using array.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a circular queue using an array where the rear wraps around to the beginning when it reaches the end.",
        "inputFormat": "First line: capacity of queue. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "3\n4\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "3\n4\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30",
          "expectedOutput": "10",
          "description": "Basic circular queue operations"
        },
        {
          "input": "2\n3\nenqueue 1\nenqueue 2\nenqueue 3",
          "expectedOutput": "",
          "description": "Queue overflow"
        },
        {
          "input": "2\n1\ndequeue",
          "expectedOutput": "",
          "description": "Queue underflow"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to enqueue and dequeue elements in circular queue.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement enqueue and dequeue operations for a circular queue, handling wrap-around correctly.",
        "inputFormat": "First line: capacity of queue. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "3\n5\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30\ndequeue",
        "sampleOutput": "10\n30"
      },
      "testCases": [
        {
          "input": "3\n5\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30\ndequeue",
          "expectedOutput": "10\n20",
          "description": "Multiple operations with wrap-around"
        },
        {
          "input": "2\n2\nenqueue 5\ndequeue",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "3\n4\nenqueue 1\nenqueue 2\ndequeue\ndequeue",
          "expectedOutput": "1\n2",
          "description": "Multiple dequeues"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to check full and empty conditions in circular queue.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement functions to check if a circular queue is full or empty based on front and rear pointers.",
        "inputFormat": "First line: capacity of queue. Second line: n (number of enqueues). Third line: n space-separated integers to enqueue. Fourth line: m (number of dequeues).",
        "outputFormat": "Print \"Full\" if queue is full after enqueues, \"Empty\" if empty after dequeues, or \"Neither\" otherwise.",
        "sampleInput": "3\n2\n10 20\n2",
        "sampleOutput": "Empty"
      },
      "testCases": [
        {
          "input": "3\n2\n10 20\n2",
          "expectedOutput": "Empty",
          "description": "Queue becomes empty"
        },
        {
          "input": "3\n3\n10 20 30\n0",
          "expectedOutput": "Full",
          "description": "Queue becomes full"
        },
        {
          "input": "3\n1\n10\n0",
          "expectedOutput": "Neither",
          "description": "Queue neither full nor empty"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to implement deque using array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a double-ended queue (deque) using an array that supports insertion and deletion from both ends.",
        "inputFormat": "First line: capacity of deque. Second line: n (number of operations). Next n lines: each line contains an operation (insertFront/insertRear/deleteFront/deleteRear) and value if applicable.",
        "outputFormat": "For each delete operation, print the deleted element on a new line.",
        "sampleInput": "3\n4\ninsertFront 10\ninsertRear 20\ndeleteFront\ndeleteRear",
        "sampleOutput": "10\n20"
      },
      "testCases": [
        {
          "input": "3\n4\ninsertFront 10\ninsertRear 20\ndeleteFront\ndeleteRear",
          "expectedOutput": "10\n20",
          "description": "Basic deque operations"
        },
        {
          "input": "2\n2\ninsertFront 5\ndeleteFront",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "3\n3\ninsertFront 1\ninsertFront 2\ndeleteRear",
          "expectedOutput": "1",
          "description": "Insert at front, delete from rear"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to insert element at front of deque.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a function to insert an element at the front of a deque.",
        "inputFormat": "First line: n (number of existing elements). Second line: n space-separated integers. Third line: value to insert at front.",
        "outputFormat": "Print all elements of the deque from front to rear, space-separated.",
        "sampleInput": "2\n10 20\n5",
        "sampleOutput": "5 10 20"
      },
      "testCases": [
        {
          "input": "2\n10 20\n5",
          "expectedOutput": "5 10 20",
          "description": "Insert at front of non-empty deque"
        },
        {
          "input": "0\n5",
          "expectedOutput": "5",
          "description": "Insert at front of empty deque"
        },
        {
          "input": "1\n10\n5",
          "expectedOutput": "5 10",
          "description": "Insert at front of single-element deque"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to insert element at rear of deque.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a function to insert an element at the rear of a deque.",
        "inputFormat": "First line: n (number of existing elements). Second line: n space-separated integers. Third line: value to insert at rear.",
        "outputFormat": "Print all elements of the deque from front to rear, space-separated.",
        "sampleInput": "2\n10 20\n30",
        "sampleOutput": "10 20 30"
      },
      "testCases": [
        {
          "input": "2\n10 20\n30",
          "expectedOutput": "10 20 30",
          "description": "Insert at rear of non-empty deque"
        },
        {
          "input": "0\n5",
          "expectedOutput": "5",
          "description": "Insert at rear of empty deque"
        },
        {
          "input": "1\n10\n20",
          "expectedOutput": "10 20",
          "description": "Insert at rear of single-element deque"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to delete element from front of deque.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a function to delete an element from the front of a deque.",
        "inputFormat": "First line: n (number of elements). Second line: n space-separated integers.",
        "outputFormat": "Print all elements of the deque from front to rear after deletion, space-separated.",
        "sampleInput": "3\n10 20 30",
        "sampleOutput": "20 30"
      },
      "testCases": [
        {
          "input": "3\n10 20 30",
          "expectedOutput": "20 30",
          "description": "Delete from front of three-element deque"
        },
        {
          "input": "1\n10",
          "expectedOutput": "",
          "description": "Delete from front of single-element deque"
        },
        {
          "input": "2\n10 20",
          "expectedOutput": "20",
          "description": "Delete from front of two-element deque"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to delete element from rear of deque.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a function to delete an element from the rear of a deque.",
        "inputFormat": "First line: n (number of elements). Second line: n space-separated integers.",
        "outputFormat": "Print all elements of the deque from front to rear after deletion, space-separated.",
        "sampleInput": "3\n10 20 30",
        "sampleOutput": "10 20"
      },
      "testCases": [
        {
          "input": "3\n10 20 30",
          "expectedOutput": "10 20",
          "description": "Delete from rear of three-element deque"
        },
        {
          "input": "1\n10",
          "expectedOutput": "",
          "description": "Delete from rear of single-element deque"
        },
        {
          "input": "2\n10 20",
          "expectedOutput": "10",
          "description": "Delete from rear of two-element deque"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to implement priority queue using array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a priority queue using an array where elements are inserted based on their priority and highest priority element is dequeued first.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value/priority if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "4\nenqueue 10 2\nenqueue 20 1\ndequeue\nenqueue 30 3",
        "sampleOutput": "30"
      },
      "testCases": [
        {
          "input": "4\nenqueue 10 2\nenqueue 20 1\ndequeue\nenqueue 30 3",
          "expectedOutput": "30",
          "description": "Basic priority queue operations"
        },
        {
          "input": "2\nenqueue 5 1\ndequeue",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "3\nenqueue 1 1\nenqueue 2 2\ndequeue",
          "expectedOutput": "2",
          "description": "Multiple elements with different priorities"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to insert element based on priority.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Insert an element into a priority queue at the correct position based on its priority value.",
        "inputFormat": "First line: n (number of existing elements). Next n lines: each line contains value and priority. Next line: new value and priority to insert.",
        "outputFormat": "Print all elements of the priority queue in order of priority (highest first), space-separated.",
        "sampleInput": "2\n10 2\n20 1\n30 3",
        "sampleOutput": "30 10 20"
      },
      "testCases": [
        {
          "input": "2\n10 2\n20 1\n30 3",
          "expectedOutput": "30 10 20",
          "description": "Insert with highest priority"
        },
        {
          "input": "1\n10 1\n5 2",
          "expectedOutput": "5 10",
          "description": "Insert with higher priority than existing"
        },
        {
          "input": "2\n10 3\n20 2\n5 1",
          "expectedOutput": "10 20 5",
          "description": "Insert with lowest priority"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to delete element with highest priority.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Remove and return the element with the highest priority from a priority queue.",
        "inputFormat": "First line: n (number of elements). Next n lines: each line contains value and priority.",
        "outputFormat": "Print the deleted element with highest priority.",
        "sampleInput": "3\n10 2\n20 1\n30 3",
        "sampleOutput": "30"
      },
      "testCases": [
        {
          "input": "3\n10 2\n20 1\n30 3",
          "expectedOutput": "30",
          "description": "Delete highest priority element"
        },
        {
          "input": "1\n10 1",
          "expectedOutput": "10",
          "description": "Single element"
        },
        {
          "input": "2\n10 1\n20 2",
          "expectedOutput": "20",
          "description": "Two elements with different priorities"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to implement priority queue using heap.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a priority queue using a max-heap where the highest priority element is always at the root.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (insert/extractMax) and value if applicable.",
        "outputFormat": "For each extractMax operation, print the extracted element on a new line.",
        "sampleInput": "4\ninsert 10\ninsert 20\nextractMax\ninsert 30",
        "sampleOutput": "20"
      },
      "testCases": [
        {
          "input": "4\ninsert 10\ninsert 20\nextractMax\ninsert 30",
          "expectedOutput": "20",
          "description": "Basic heap operations"
        },
        {
          "input": "2\ninsert 5\nextractMax",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "3\ninsert 1\ninsert 2\nextractMax",
          "expectedOutput": "2",
          "description": "Multiple elements"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to simulate CPU scheduling using priority queue.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Simulate CPU scheduling using a priority queue where processes with higher priority are executed first.",
        "inputFormat": "First line: n (number of processes). Next n lines: each line contains process ID and priority. Last line: number of time slices.",
        "outputFormat": "Print the execution order of processes, space-separated.",
        "sampleInput": "3\nP1 2\nP2 1\nP3 3\n2",
        "sampleOutput": "P3 P1"
      },
      "testCases": [
        {
          "input": "3\nP1 2\nP2 1\nP3 3\n2",
          "expectedOutput": "P3 P1",
          "description": "Two time slices"
        },
        {
          "input": "2\nP1 1\nP2 2\n1",
          "expectedOutput": "P2",
          "description": "Single time slice"
        },
        {
          "input": "3\nP1 3\nP2 2\nP3 1\n3",
          "expectedOutput": "P1 P2 P3",
          "description": "All processes executed"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to implement queue using two stacks.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Implement a queue using two stacks where enqueue is O(1) and dequeue is O(n).",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "3\nenqueue 10\nenqueue 20\ndequeue",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "3\nenqueue 10\nenqueue 20\ndequeue",
          "expectedOutput": "10",
          "description": "Basic queue operations"
        },
        {
          "input": "2\nenqueue 5\ndequeue",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "4\nenqueue 1\nenqueue 2\ndequeue\ndequeue",
          "expectedOutput": "1\n2",
          "description": "Multiple operations"
        }
      ]
    },
    {
      "id": 23,
      "title": "Write a program to implement queue using one stack.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Implement a queue using a single stack where both enqueue and dequeue operations are O(n).",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "3\nenqueue 10\nenqueue 20\ndequeue",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "3\nenqueue 10\nenqueue 20\ndequeue",
          "expectedOutput": "10",
          "description": "Basic queue operations"
        },
        {
          "input": "2\nenqueue 5\ndequeue",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "4\nenqueue 1\nenqueue 2\ndequeue\ndequeue",
          "expectedOutput": "1\n2",
          "description": "Multiple operations"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to demonstrate enqueue and dequeue using stack.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Demonstrate how to implement enqueue and dequeue operations using stack(s).",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.",
        "outputFormat": "For each dequeue operation, print the dequeued element on a new line.",
        "sampleInput": "3\nenqueue 10\nenqueue 20\ndequeue",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "3\nenqueue 10\nenqueue 20\ndequeue",
          "expectedOutput": "10",
          "description": "Basic operations"
        },
        {
          "input": "2\nenqueue 5\ndequeue",
          "expectedOutput": "5",
          "description": "Single element"
        },
        {
          "input": "4\nenqueue 1\nenqueue 2\ndequeue\ndequeue",
          "expectedOutput": "1\n2",
          "description": "Multiple operations"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to find maximum element in every sliding window.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find the maximum element in every sliding window of size k in an array using a deque for efficient computation.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).",
        "outputFormat": "Print the maximum element for each window, space-separated.",
        "sampleInput": "8\n2 9 3 8 1 7 12 6\n3",
        "sampleOutput": "9 9 8 8 12 12"
      },
      "testCases": [
        {
          "input": "8\n2 9 3 8 1 7 12 6\n3",
          "expectedOutput": "9 9 8 8 12 12",
          "description": "Standard case"
        },
        {
          "input": "4\n1 2 3 4\n2",
          "expectedOutput": "2 3 4",
          "description": "Increasing sequence"
        },
        {
          "input": "5\n4 3 2 1 5\n2",
          "expectedOutput": "4 3 2 5",
          "description": "Decreasing then increasing"
        }
      ]
    },
    {
      "id": 26,
      "title": "Write a program to find minimum element in every sliding window.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find the minimum element in every sliding window of size k in an array using a deque for efficient computation.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).",
        "outputFormat": "Print the minimum element for each window, space-separated.",
        "sampleInput": "8\n2 9 3 8 1 7 12 6\n3",
        "sampleOutput": "2 3 1 1 1 6"
      },
      "testCases": [
        {
          "input": "8\n2 9 3 8 1 7 12 6\n3",
          "expectedOutput": "2 3 1 1 1 6",
          "description": "Standard case"
        },
        {
          "input": "4\n4 3 2 1\n2",
          "expectedOutput": "3 2 1",
          "description": "Decreasing sequence"
        },
        {
          "input": "5\n1 2 3 4 5\n2",
          "expectedOutput": "1 2 3 4",
          "description": "Increasing sequence"
        }
      ]
    },
    {
      "id": 27,
      "title": "Write a program to find sum of elements in every sliding window.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Calculate the sum of elements in every sliding window of size k in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).",
        "outputFormat": "Print the sum of elements for each window, space-separated.",
        "sampleInput": "8\n2 9 3 8 1 7 12 6\n3",
        "sampleOutput": "14 20 12 16 20 25"
      },
      "testCases": [
        {
          "input": "8\n2 9 3 8 1 7 12 6\n3",
          "expectedOutput": "14 20 12 16 20 25",
          "description": "Standard case"
        },
        {
          "input": "4\n1 2 3 4\n2",
          "expectedOutput": "3 5 7",
          "description": "Increasing sequence"
        },
        {
          "input": "5\n4 3 2 1 5\n2",
          "expectedOutput": "7 5 3 6",
          "description": "Mixed sequence"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to find first negative number in every window.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find the first negative number in every sliding window of size k in an array.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).",
        "outputFormat": "Print the first negative number for each window, or 0 if none exists, space-separated.",
        "sampleInput": "8\n-2 -9 3 8 -1 7 12 -6\n3",
        "sampleOutput": "-2 -9 -1 -1 -1 -6"
      },
      "testCases": [
        {
          "input": "8\n-2 -9 3 8 -1 7 12 -6\n3",
          "expectedOutput": "-2 -9 -1 -1 -1 -6",
          "description": "Standard case with negatives"
        },
        {
          "input": "4\n1 2 3 4\n2",
          "expectedOutput": "0 0 0",
          "description": "All positive numbers"
        },
        {
          "input": "5\n-1 -2 -3 -4 -5\n2",
          "expectedOutput": "-1 -2 -3 -4",
          "description": "All negative numbers"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to find sliding window maximum using deque.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find the maximum element in every sliding window of size k using a deque to maintain potential candidates.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).",
        "outputFormat": "Print the maximum element for each window, space-separated.",
        "sampleInput": "8\n2 9 3 8 1 7 12 6\n3",
        "sampleOutput": "9 9 8 8 12 12"
      },
      "testCases": [
        {
          "input": "8\n2 9 3 8 1 7 12 6\n3",
          "expectedOutput": "9 9 8 8 12 12",
          "description": "Standard case"
        },
        {
          "input": "4\n1 2 3 4\n2",
          "expectedOutput": "2 3 4",
          "description": "Increasing sequence"
        },
        {
          "input": "5\n4 3 2 1 5\n2",
          "expectedOutput": "4 3 2 5",
          "description": "Decreasing then increasing"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to find the first non-repeating character in a stream.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given an input stream of characters, find the first non-repeating character each time a new character is inserted into the stream. If at any point there is no non-repeating character, print '#' instead.",
        "inputFormat": "A single string representing the stream of characters.",
        "outputFormat": "Print the first non-repeating character after each insertion, as a single concatenated string.",
        "sampleInput": "aabc",
        "sampleOutput": "a#bb"
      },
      "testCases": [
        {
          "input": "aabc",
          "expectedOutput": "a#bb",
          "description": "Stream with duplicates"
        },
        {
          "input": "aac",
          "expectedOutput": "a#c",
          "description": "Short stream with duplicate"
        },
        {
          "input": "abcd",
          "expectedOutput": "aaaa",
          "description": "All distinct stream"
        }
      ]
    }
  ],
  "hashing": [
    {
      "id": 1,
      "title": "Write a program to demonstrate hashing using key-value pairs.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a simple hash table that stores key-value pairs and demonstrates basic insertion and retrieval operations.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (insert/get) followed by key and value if applicable.",
        "outputFormat": "For each get operation, print the value or \"Not Found\" if key doesn't exist.",
        "sampleInput": "4\ninsert apple 10\ninsert banana 20\nget apple\nget orange",
        "sampleOutput": "10\nNot Found"
      },
      "testCases": [
        {
          "input": "4\ninsert apple 10\ninsert banana 20\nget apple\nget orange",
          "expectedOutput": "10\nNot Found",
          "description": "Basic insert and get operations"
        },
        {
          "input": "2\ninsert x 100\nget x",
          "expectedOutput": "100",
          "description": "Single insert and get"
        },
        {
          "input": "3\ninsert a 1\ninsert b 2\nget c",
          "expectedOutput": "Not Found",
          "description": "Get non-existent key"
        }
      ]
    },
    {
      "id": 2,
      "title": "Write a program to store and retrieve elements using hashing.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a hash table that can store elements with keys and retrieve them efficiently using hashing.",
        "inputFormat": "First line: n (number of operations). Next n lines: each line contains an operation (put/get) followed by key and value if applicable.",
        "outputFormat": "For each get operation, print the value or \"Not Found\".",
        "sampleInput": "5\nput 1 10\nput 2 20\nget 1\nget 3\nput 3 30",
        "sampleOutput": "10\nNot Found"
      },
      "testCases": [
        {
          "input": "5\nput 1 10\nput 2 20\nget 1\nget 3\nput 3 30",
          "expectedOutput": "10\nNot Found",
          "description": "Basic put and get operations"
        },
        {
          "input": "2\nput x 100\nget x",
          "expectedOutput": "100",
          "description": "Single put and get"
        },
        {
          "input": "4\nput a 1\nput b 2\nput a 3\nget a",
          "expectedOutput": "3",
          "description": "Overwrite existing key"
        }
      ]
    },
    {
      "id": 3,
      "title": "Write a program to handle collisions using chaining.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a hash table that handles collisions by storing multiple items in the same bucket using linked lists (chaining).",
        "inputFormat": "First line: size of hash table. Second line: n (number of operations). Next n lines: each line contains an operation (insert/search) followed by key and value if applicable.",
        "outputFormat": "For each search operation, print the value or \"Not Found\".",
        "sampleInput": "5\n6\ninsert 1 10\ninsert 6 20\nsearch 1\nsearch 6\ninsert 11 30\nsearch 11",
        "sampleOutput": "10\n20\n30"
      },
      "testCases": [
        {
          "input": "5\n6\ninsert 1 10\ninsert 6 20\nsearch 1\nsearch 6\ninsert 11 30\nsearch 11",
          "expectedOutput": "10\n20\n30",
          "description": "Collisions handled by chaining"
        },
        {
          "input": "3\n3\ninsert 1 10\ninsert 4 20\nsearch 1",
          "expectedOutput": "10",
          "description": "No collisions"
        },
        {
          "input": "2\n3\ninsert 1 10\nsearch 2",
          "expectedOutput": "Not Found",
          "description": "Search for non-existent key"
        }
      ]
    },
    {
      "id": 4,
      "title": "Write a program to handle collisions using open addressing.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a hash table that handles collisions by finding the next available slot using linear probing (open addressing).",
        "inputFormat": "First line: size of hash table. Second line: n (number of operations). Next n lines: each line contains an operation (insert/search) followed by key and value if applicable.",
        "outputFormat": "For each search operation, print the value or \"Not Found\".",
        "sampleInput": "5\n6\ninsert 1 10\ninsert 6 20\nsearch 1\nsearch 6\ninsert 11 30\nsearch 11",
        "sampleOutput": "10\n20\n30"
      },
      "testCases": [
        {
          "input": "5\n6\ninsert 1 10\ninsert 6 20\nsearch 1\nsearch 6\ninsert 11 30\nsearch 11",
          "expectedOutput": "10\n20\n30",
          "description": "Collisions handled by open addressing"
        },
        {
          "input": "3\n3\ninsert 1 10\ninsert 2 20\nsearch 1",
          "expectedOutput": "10",
          "description": "No collisions"
        },
        {
          "input": "2\n2\ninsert 1 10\nsearch 2",
          "expectedOutput": "Not Found",
          "description": "Search for non-existent key"
        }
      ]
    },
    {
      "id": 5,
      "title": "Write a program to implement simple hash table.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Implement a basic hash table with insert, search, and delete operations using a simple hash function.",
        "inputFormat": "First line: size of hash table. Second line: n (number of operations). Next n lines: each line contains an operation (insert/search/delete) followed by key and value if applicable.",
        "outputFormat": "For each search operation, print the value or \"Not Found\". For delete, print \"Deleted\" or \"Not Found\".",
        "sampleInput": "5\n6\ninsert 1 10\ninsert 2 20\nsearch 1\ndelete 2\nsearch 2\ninsert 3 30",
        "sampleOutput": "10\nDeleted\nNot Found"
      },
      "testCases": [
        {
          "input": "5\n6\ninsert 1 10\ninsert 2 20\nsearch 1\ndelete 2\nsearch 2\ninsert 3 30",
          "expectedOutput": "10\nDeleted\nNot Found",
          "description": "Basic operations with collision handling"
        },
        {
          "input": "3\n3\ninsert 1 10\nsearch 1\ndelete 1",
          "expectedOutput": "10\nDeleted",
          "description": "Single element operations"
        },
        {
          "input": "2\n2\ninsert 1 10\ndelete 2",
          "expectedOutput": "Not Found",
          "description": "Delete non-existent key"
        }
      ]
    },
    {
      "id": 6,
      "title": "Write a program to count frequency of elements in an array using hashing.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Use a hash table to count the frequency of each element in an array efficiently.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print each element followed by its frequency, one per line, sorted by element value.",
        "sampleInput": "6\n10 20 10 30 20 10",
        "sampleOutput": "10 3\n20 2\n30 1"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 10",
          "expectedOutput": "10 3\n20 2\n30 1",
          "description": "Array with duplicates"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1 1\n2 1\n3 1",
          "description": "All unique elements"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "5 5",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 7,
      "title": "Write a program to count frequency of characters in a string using hashing.",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Use a hash table to count the frequency of each character in a string efficiently.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print each character followed by its frequency, one per line, sorted by character.",
        "sampleInput": "geeksforgeeks",
        "sampleOutput": "e 4\ng 2\nk 2\nr 1\ns 2\nf 1\no 1"
      },
      "testCases": [
        {
          "input": "geeksforgeeks",
          "expectedOutput": "e 4\ng 2\nk 2\nr 1\ns 2\nf 1\no 1",
          "description": "String with repeated characters"
        },
        {
          "input": "abcdef",
          "expectedOutput": "a 1\nb 1\nc 1\nd 1\ne 1\nf 1",
          "description": "All unique characters"
        },
        {
          "input": "aaaaa",
          "expectedOutput": "a 5",
          "description": "All characters same"
        }
      ]
    },
    {
      "id": 8,
      "title": "Write a program to find element with maximum frequency.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the element with the highest frequency in an array using hashing to count frequencies.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the element with maximum frequency. If multiple elements have the same maximum frequency, print the first one encountered.",
        "sampleInput": "6\n10 20 10 30 20 10",
        "sampleOutput": "10"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 10",
          "expectedOutput": "10",
          "description": "Element with highest frequency"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1",
          "description": "All elements have same frequency"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "5",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 9,
      "title": "Write a program to find element with minimum frequency.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the element with the lowest frequency in an array using hashing to count frequencies.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the element with minimum frequency. If multiple elements have the same minimum frequency, print the first one encountered.",
        "sampleInput": "6\n10 20 10 30 20 10",
        "sampleOutput": "30"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 10",
          "expectedOutput": "30",
          "description": "Element with lowest frequency"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1",
          "description": "All elements have same frequency"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "5",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 10,
      "title": "Write a program to print elements sorted by frequency.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Print all elements in an array sorted by their frequency in descending order using hashing to count frequencies.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print elements sorted by frequency (descending) and then by value (ascending), space-separated.",
        "sampleInput": "6\n10 20 10 30 20 10",
        "sampleOutput": "10 10 10 20 20 30"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 10",
          "expectedOutput": "10 10 10 20 20 30",
          "description": "Elements sorted by frequency"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1 2 3",
          "description": "All elements have same frequency"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "5 5 5 5 5",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 11,
      "title": "Write a program to find duplicate elements in an array using hashing.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find all duplicate elements in an array using hashing to track seen elements.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print all duplicate elements in the order they are first duplicated, space-separated. If no duplicates, print \"No duplicates\".",
        "sampleInput": "6\n10 20 10 30 20 10",
        "sampleOutput": "10 20"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 10",
          "expectedOutput": "10 20",
          "description": "Array with duplicates"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "No duplicates",
          "description": "All unique elements"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "5",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 12,
      "title": "Write a program to find duplicate characters in a string.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find all duplicate characters in a string using hashing to track character counts.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print all duplicate characters in the order they first appear, space-separated. If no duplicates, print \"No duplicates\".",
        "sampleInput": "geeksforgeeks",
        "sampleOutput": "e g k s"
      },
      "testCases": [
        {
          "input": "geeksforgeeks",
          "expectedOutput": "e g k s",
          "description": "String with duplicate characters"
        },
        {
          "input": "abcdef",
          "expectedOutput": "No duplicates",
          "description": "All unique characters"
        },
        {
          "input": "aaaaa",
          "expectedOutput": "a",
          "description": "All characters same"
        }
      ]
    },
    {
      "id": 13,
      "title": "Write a program to count number of duplicate elements.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Count the total number of duplicate elements in an array using hashing.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the count of duplicate elements (each duplicate pair counts as one).",
        "sampleInput": "6\n10 20 10 30 20 10",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 10",
          "expectedOutput": "2",
          "description": "Two distinct duplicates"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "0",
          "description": "No duplicates"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "1",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 14,
      "title": "Write a program to check if an array contains duplicates.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Check if an array contains any duplicate elements using hashing for efficient lookup.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print \"Yes\" if duplicates exist, otherwise print \"No\".",
        "sampleInput": "6\n10 20 10 30 20 10",
        "sampleOutput": "Yes"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 10",
          "expectedOutput": "Yes",
          "description": "Array with duplicates"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "No",
          "description": "All unique elements"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "Yes",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 15,
      "title": "Write a program to find first non-repeating element in an array.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the first element in an array that doesn't repeat using hashing to track frequencies and first occurrences.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the first non-repeating element or \"None\" if all elements repeat.",
        "sampleInput": "6\n10 20 10 30 20 40",
        "sampleOutput": "30"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 40",
          "expectedOutput": "30",
          "description": "First non-repeating element"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1",
          "description": "All elements unique"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "None",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 16,
      "title": "Write a program to find first non-repeating character in a string.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the first character in a string that doesn't repeat using hashing to track frequencies and first occurrences.",
        "inputFormat": "First line: a string.",
        "outputFormat": "Print the first non-repeating character or \"None\" if all characters repeat.",
        "sampleInput": "geeksforgeeks",
        "sampleOutput": "f"
      },
      "testCases": [
        {
          "input": "geeksforgeeks",
          "expectedOutput": "f",
          "description": "First non-repeating character"
        },
        {
          "input": "abcdef",
          "expectedOutput": "a",
          "description": "All characters unique"
        },
        {
          "input": "aabbcc",
          "expectedOutput": "None",
          "description": "All characters repeat"
        }
      ]
    },
    {
      "id": 17,
      "title": "Write a program to find all non-repeating elements.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find all elements in an array that appear exactly once using hashing to count frequencies.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print all non-repeating elements in the order they appear, space-separated. If none, print \"None\".",
        "sampleInput": "6\n10 20 10 30 20 40",
        "sampleOutput": "30 40"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 40",
          "expectedOutput": "30 40",
          "description": "Non-repeating elements"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "1 2 3",
          "description": "All elements unique"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "None",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 18,
      "title": "Write a program to find index of first non-repeating element.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the index of the first element in an array that doesn't repeat using hashing to track frequencies and first occurrences.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers.",
        "outputFormat": "Print the index (0-based) of the first non-repeating element or -1 if all elements repeat.",
        "sampleInput": "6\n10 20 10 30 20 40",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 40",
          "expectedOutput": "3",
          "description": "Index of first non-repeating element"
        },
        {
          "input": "3\n1 2 3",
          "expectedOutput": "0",
          "description": "All elements unique"
        },
        {
          "input": "5\n5 5 5 5 5",
          "expectedOutput": "-1",
          "description": "All elements same"
        }
      ]
    },
    {
      "id": 19,
      "title": "Write a program to check if there exists a pair with given sum.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Check if there exists any pair of elements in an array that sum to a given value using hashing for efficient lookup.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum.",
        "outputFormat": "Print \"Yes\" if such a pair exists, otherwise print \"No\".",
        "sampleInput": "5\n10 20 30 40 50\n50",
        "sampleOutput": "Yes"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "Yes",
          "description": "Pair exists"
        },
        {
          "input": "4\n1 2 3 4\n10",
          "expectedOutput": "No",
          "description": "No pair exists"
        },
        {
          "input": "3\n5 5 10\n10",
          "expectedOutput": "Yes",
          "description": "Pair with same elements"
        }
      ]
    },
    {
      "id": 20,
      "title": "Write a program to find indices of two numbers with given sum.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find the indices of two elements in an array that sum to a given value using hashing to store complements.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum.",
        "outputFormat": "Print the indices (0-based) of the two elements, space-separated. If multiple pairs exist, print the first one found.",
        "sampleInput": "5\n10 20 30 40 50\n50",
        "sampleOutput": "0 3"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "0 3",
          "description": "Indices of pair"
        },
        {
          "input": "4\n1 2 3 4\n10",
          "expectedOutput": "No pair",
          "description": "No pair exists"
        },
        {
          "input": "3\n5 5 10\n10",
          "expectedOutput": "0 1",
          "description": "Pair with same elements"
        }
      ]
    },
    {
      "id": 21,
      "title": "Write a program to find all pairs with given sum.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find all unique pairs of elements in an array that sum to a given value using hashing to track seen elements.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum.",
        "outputFormat": "Print all unique pairs (smaller index first), one pair per line with indices space-separated. If no pairs, print \"No pairs\".",
        "sampleInput": "5\n10 20 30 40 50\n50",
        "sampleOutput": "0 3\n1 2"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "0 3\n1 2",
          "description": "All unique pairs"
        },
        {
          "input": "4\n1 2 3 4\n10",
          "expectedOutput": "No pairs",
          "description": "No pairs exist"
        },
        {
          "input": "6\n10 20 10 30 20 40\n40",
          "expectedOutput": "0 3\n1 4\n2 3",
          "description": "Multiple pairs including duplicates"
        }
      ]
    },
    {
      "id": 22,
      "title": "Write a program to solve Two Sum using hashing.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given an array of integers and a target sum, find all unique pairs that sum to the target using hashing for efficient lookup.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum.",
        "outputFormat": "Print all unique pairs (sorted in ascending order), one pair per line with values space-separated. If no pairs, print \"No pairs\".",
        "sampleInput": "5\n10 20 30 40 50\n50",
        "sampleOutput": "10 40\n20 30"
      },
      "testCases": [
        {
          "input": "5\n10 20 30 40 50\n50",
          "expectedOutput": "10 40\n20 30",
          "description": "All unique pairs"
        },
        {
          "input": "4\n1 2 3 4\n10",
          "expectedOutput": "No pairs",
          "description": "No pairs exist"
        },
        {
          "input": "3\n5 5 10\n10",
          "expectedOutput": "5 5",
          "description": "Pair with duplicates"
        }
      ]
    },
    {
      "id": 23,
      "title": "Two Sum with Duplicates",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given an array that may contain duplicates, find all unique pairs that sum to a target value using hashing while avoiding duplicate pairs in the result.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum.",
        "outputFormat": "Print all unique pairs (sorted in ascending order), one pair per line with values space-separated. If no pairs, print \"No pairs\".",
        "sampleInput": "6\n10 20 10 30 20 40\n50",
        "sampleOutput": "10 40\n20 30"
      },
      "testCases": [
        {
          "input": "6\n10 20 10 30 20 40\n50",
          "expectedOutput": "10 40\n20 30",
          "description": "Unique pairs despite duplicates"
        },
        {
          "input": "4\n1 2 3 4\n10",
          "expectedOutput": "No pairs",
          "description": "No pairs exist"
        },
        {
          "input": "4\n5 5 5 10\n10",
          "expectedOutput": "5 5",
          "description": "Pair with duplicates"
        }
      ]
    },
    {
      "id": 24,
      "title": "Write a program to find subarray with sum equal to K.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find a contiguous subarray that sums to a given value K using hashing to store prefix sums.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum K.",
        "outputFormat": "Print the start and end indices (0-based) of the subarray, space-separated. If no subarray exists, print \"No subarray\".",
        "sampleInput": "5\n10 2 -2 -20 10\n-10",
        "sampleOutput": "0 3"
      },
      "testCases": [
        {
          "input": "5\n10 2 -2 -20 10\n-10",
          "expectedOutput": "0 3",
          "description": "Subarray found"
        },
        {
          "input": "4\n1 2 3 4\n100",
          "expectedOutput": "No subarray",
          "description": "No subarray exists"
        },
        {
          "input": "3\n1 2 3\n6",
          "expectedOutput": "0 2",
          "description": "Entire array sums to target"
        }
      ]
    },
    {
      "id": 25,
      "title": "Write a program to count number of subarrays with sum equal to K.",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Count the number of contiguous subarrays that sum to a given value K using hashing to store prefix sum frequencies.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum K.",
        "outputFormat": "Print the count of subarrays that sum to K.",
        "sampleInput": "5\n10 2 -2 -20 10\n-10",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "5\n10 2 -2 -20 10\n-10",
          "expectedOutput": "3",
          "description": "Multiple subarrays found"
        },
        {
          "input": "4\n1 2 3 4\n100",
          "expectedOutput": "0",
          "description": "No subarrays found"
        },
        {
          "input": "3\n1 2 3\n6",
          "expectedOutput": "1",
          "description": "Only one subarray found"
        }
      ]
    },
    {
      "id": 26,
      "title": "Find Subarrays with Sum K",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find all contiguous subarrays that sum to a given value K using hashing to store prefix sums.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum K.",
        "outputFormat": "Print all subarrays (start and end indices, 0-based), one per line. If no subarrays exist, print \"No subarrays\".",
        "sampleInput": "5\n10 -10 2 8 10\n10",
        "sampleOutput": "0 0\n0 3\n2 3\n1 4\n4 4"
      },
      "testCases": [
        {
          "input": "5\n10 -10 2 8 10\n10",
          "expectedOutput": "0 0\n0 3\n2 3\n1 4\n4 4",
          "description": "Multiple subarrays found"
        },
        {
          "input": "4\n1 2 3 4\n100",
          "expectedOutput": "No subarrays",
          "description": "No subarrays found"
        },
        {
          "input": "3\n1 2 3\n6",
          "expectedOutput": "0 2",
          "description": "Only one subarray found"
        }
      ]
    },
    {
      "id": 27,
      "title": "Subarray with Given Sum",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Find a contiguous subarray that sums to a given value using hashing to store prefix sums.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum.",
        "outputFormat": "Print the start and end indices (0-based) of the subarray, space-separated. If no subarray exists, print \"No subarray\".",
        "sampleInput": "5\n1 4 20 3 10\n33",
        "sampleOutput": "2 4"
      },
      "testCases": [
        {
          "input": "5\n1 4 20 3 10\n33",
          "expectedOutput": "2 4",
          "description": "Subarray found"
        },
        {
          "input": "4\n1 2 3 4\n100",
          "expectedOutput": "No subarray",
          "description": "No subarray exists"
        },
        {
          "input": "3\n1 2 3\n6",
          "expectedOutput": "0 2",
          "description": "Entire array sums to target"
        }
      ]
    },
    {
      "id": 28,
      "title": "Write a program to find longest subarray with given sum.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find a contiguous subarray that sums to a given value using hashing to store prefix sums.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum.",
        "outputFormat": "Print the start and end indices (0-based) of the subarray, space-separated. If no subarray exists, print \"No subarray\".",
        "sampleInput": "5\n1 4 20 3 10\n33",
        "sampleOutput": "2 4"
      },
      "testCases": [
        {
          "input": "5\n1 4 20 3 10\n33",
          "expectedOutput": "2 4",
          "description": "Subarray found"
        },
        {
          "input": "4\n1 2 3 4\n100",
          "expectedOutput": "No subarray",
          "description": "No subarray exists"
        },
        {
          "input": "3\n1 2 3\n6",
          "expectedOutput": "0 2",
          "description": "Entire array sums to target"
        }
      ]
    },
    {
      "id": 29,
      "title": "Write a program to find length of longest subarray with sum K.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find the length of the longest contiguous subarray that sums to a given value K using hashing to store prefix sums.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum K.",
        "outputFormat": "Print the length of the longest subarray that sums to K. If no subarray exists, print 0.",
        "sampleInput": "8\n10 5 2 7 1 9 4 3\n15",
        "sampleOutput": "4"
      },
      "testCases": [
        {
          "input": "8\n10 5 2 7 1 9 4 3\n15",
          "expectedOutput": "4",
          "description": "Length of longest subarray"
        },
        {
          "input": "4\n1 2 3 4\n100",
          "expectedOutput": "0",
          "description": "No subarray exists"
        },
        {
          "input": "5\n1 2 3 4 5\n15",
          "expectedOutput": "5",
          "description": "Entire array sums to target"
        }
      ]
    },
    {
      "id": 30,
      "title": "Write a program to print longest subarray with given sum.",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Find a contiguous subarray that sums to a given value using hashing to store prefix sums.",
        "inputFormat": "First line: n (size of array). Second line: n space-separated integers. Third line: target sum.",
        "outputFormat": "Print the start and end indices (0-based) of the subarray, space-separated. If no subarray exists, print \"No subarray\".",
        "sampleInput": "5\n1 4 20 3 10\n33",
        "sampleOutput": "2 4"
      },
      "testCases": [
        {
          "input": "5\n1 4 20 3 10\n33",
          "expectedOutput": "2 4",
          "description": "Subarray found"
        },
        {
          "input": "4\n1 2 3 4\n100",
          "expectedOutput": "No subarray",
          "description": "No subarray exists"
        },
        {
          "input": "3\n1 2 3\n6",
          "expectedOutput": "0 2",
          "description": "Entire array sums to target"
        }
      ]
    }
  ],
  "heap": [
    {
      "id": 1,
      "title": "Check if Array Represents Min-Heap",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Given an array of N integers, check if it satisfies the properties of a min-heap. A min-heap is a complete binary tree where the value of each node is greater than or equal to the value of its parent node. The root is at index 0, and for any node at index i, its left child is at 2*i + 1 and right child is at 2*i + 2.",
        "inputFormat": "The first line contains N (size of the array). The second line contains N space-separated integers representing the array.",
        "outputFormat": "Print 'True' if the array represents a min-heap, otherwise print 'False'.",
        "sampleInput": "5\n1 3 5 4 6",
        "sampleOutput": "True"
      },
      "testCases": [
        {
          "input": "5\n1 3 5 4 6",
          "expectedOutput": "True",
          "description": "Valid min-heap"
        },
        {
          "input": "5\n5 3 1 4 6",
          "expectedOutput": "False",
          "description": "Invalid min-heap"
        },
        {
          "input": "1\n10",
          "expectedOutput": "True",
          "description": "Single element heap"
        }
      ]
    },
    {
      "id": 2,
      "title": "K-th Largest Element in an Array",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Find the K-th largest element in an unsorted array of N integers. Note that it is the K-th largest element in the sorted order, not the K-th distinct element.",
        "inputFormat": "The first line contains N and K separated by a space. The second line contains N space-separated integers representing the array.",
        "outputFormat": "Print the K-th largest element of the array.",
        "sampleInput": "6 2\n3 2 1 5 6 4",
        "sampleOutput": "5"
      },
      "testCases": [
        {
          "input": "6 2\n3 2 1 5 6 4",
          "expectedOutput": "5",
          "description": "Standard case with distinct elements"
        },
        {
          "input": "9 4\n3 2 3 1 2 4 5 5 6",
          "expectedOutput": "4",
          "description": "Array with duplicate elements"
        },
        {
          "input": "1 1\n100",
          "expectedOutput": "100",
          "description": "Single element array"
        }
      ]
    },
    {
      "id": 3,
      "title": "K-th Smallest Element in an Array",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Given an array of N integers and a number K, find the K-th smallest element in the array.",
        "inputFormat": "The first line contains N and K separated by a space. The second line contains N space-separated integers.",
        "outputFormat": "Print the K-th smallest element.",
        "sampleInput": "6 3\n7 10 4 3 20 15",
        "sampleOutput": "7"
      },
      "testCases": [
        {
          "input": "6 3\n7 10 4 3 20 15",
          "expectedOutput": "7",
          "description": "Standard unsorted array"
        },
        {
          "input": "5 1\n9 3 2 7 6",
          "expectedOutput": "2",
          "description": "Find minimum element"
        },
        {
          "input": "5 5\n9 3 2 7 6",
          "expectedOutput": "9",
          "description": "Find maximum element"
        }
      ]
    },
    {
      "id": 4,
      "title": "Last Stone Weight",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "You are given an array of integers representing stone weights. Each turn, you choose the two heaviest stones and smash them together. If their weights x and y (x <= y) are equal, both are destroyed. Otherwise, the stone of weight x is destroyed, and the stone of weight y has new weight y - x. At the end of the game, there is at most one stone left. Return the weight of the last remaining stone, or 0 if no stones are left.",
        "inputFormat": "The first line contains N (number of stones). The second line contains N space-separated integers representing the stone weights.",
        "outputFormat": "Print the weight of the last stone, or 0 if no stones remain.",
        "sampleInput": "6\n2 7 4 1 8 1",
        "sampleOutput": "1"
      },
      "testCases": [
        {
          "input": "6\n2 7 4 1 8 1",
          "expectedOutput": "1",
          "description": "Standard stones smashing"
        },
        {
          "input": "1\n5",
          "expectedOutput": "5",
          "description": "Single stone"
        },
        {
          "input": "2\n2 2",
          "expectedOutput": "0",
          "description": "Equal weight stones"
        }
      ]
    },
    {
      "id": 5,
      "title": "Height of a Heap",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Given a complete binary tree (heap) represented as an array of size N, calculate its height (number of levels or maximum edges from root to leaf). The height of a single node tree is 0.",
        "inputFormat": "A single integer N.",
        "outputFormat": "Print the height of the heap.",
        "sampleInput": "7",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "7",
          "expectedOutput": "2",
          "description": "Fully complete binary tree"
        },
        {
          "input": "1",
          "expectedOutput": "0",
          "description": "Single node tree"
        },
        {
          "input": "15",
          "expectedOutput": "3",
          "description": "4 levels complete tree"
        },
        {
          "input": "8",
          "expectedOutput": "3",
          "description": "Partially filled last level"
        }
      ]
    },
    {
      "id": 6,
      "title": "Find K Largest Elements",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Given an array of N integers, find the K largest elements and output them in sorted descending order.",
        "inputFormat": "The first line contains N and K separated by a space. The second line contains N space-separated integers representing the array.",
        "outputFormat": "Print K space-separated integers representing the largest elements in descending order.",
        "sampleInput": "5 2\n12 5 787 1 23",
        "sampleOutput": "787 23"
      },
      "testCases": [
        {
          "input": "5 2\n12 5 787 1 23",
          "expectedOutput": "787 23",
          "description": "Standard array elements"
        },
        {
          "input": "7 3\n1 23 12 9 30 2 50",
          "expectedOutput": "50 30 23",
          "description": "Descending order validation"
        }
      ]
    },
    {
      "id": 7,
      "title": "Nearly Sorted Array",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Given an array of N elements, where each element is at most K places away from its sorted position, sort the array efficiently using a min-heap.",
        "inputFormat": "The first line contains N and K separated by a space. The second line contains N space-separated integers representing the K-sorted array.",
        "outputFormat": "Print the sorted array as N space-separated integers.",
        "sampleInput": "6 3\n2 6 3 12 56 8",
        "sampleOutput": "2 3 6 8 12 56"
      },
      "testCases": [
        {
          "input": "6 3\n2 6 3 12 56 8",
          "expectedOutput": "2 3 6 8 12 56",
          "description": "6 elements nearly sorted"
        },
        {
          "input": "5 2\n3 1 4 2 5",
          "expectedOutput": "1 2 3 4 5",
          "description": "5 elements nearly sorted"
        }
      ]
    },
    {
      "id": 8,
      "title": "Construct a Max-Heap",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Given an unsorted array of N elements, perform heapify operations to build a max-heap and print the array representation of the max-heap.",
        "inputFormat": "The first line contains N. The second line contains N space-separated integers.",
        "outputFormat": "Print N space-separated integers representing the max-heap.",
        "sampleInput": "6\n1 3 5 4 6 13",
        "sampleOutput": "13 6 5 4 3 1"
      },
      "testCases": [
        {
          "input": "6\n1 3 5 4 6 13",
          "expectedOutput": "13 6 5 4 3 1",
          "description": "Convert to max heap"
        },
        {
          "input": "5\n4 10 3 5 1",
          "expectedOutput": "10 5 3 4 1",
          "description": "Another unsorted array"
        }
      ]
    },
    {
      "id": 9,
      "title": "Extract Max from Max-Heap",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Given a max-heap of N elements, extract the maximum element, reconstruct the max-heap, and output the maximum element followed by the new heap. If the heap becomes empty, output -1 on the second line.",
        "inputFormat": "The first line contains N. The second line contains N space-separated integers representing a valid max-heap.",
        "outputFormat": "The first line should contain the extracted maximum value. The second line should contain the remaining elements of the max-heap, space-separated. If the heap becomes empty, output -1 on the second line.",
        "sampleInput": "5\n10 8 5 4 6",
        "sampleOutput": "10\n8 6 5 4"
      },
      "testCases": [
        {
          "input": "5\n10 8 5 4 6",
          "expectedOutput": "10\n8 6 5 4",
          "description": "Standard max heap extract"
        },
        {
          "input": "1\n20",
          "expectedOutput": "20\n-1",
          "description": "Single element heap extract"
        }
      ]
    },
    {
      "id": 10,
      "title": "K-th Largest in Stream",
      "difficulty": "Easy",
      "solved": false,
      "details": {
        "explanation": "Given an integer K and a stream of N integers, find the K-th largest element after each insertion. If there are fewer than K elements in the stream, output -1.",
        "inputFormat": "The first line contains K and N separated by a space. The second line contains N space-separated integers representing the stream.",
        "outputFormat": "Print N space-separated integers representing the K-th largest element after each insertion.",
        "sampleInput": "3 6\n10 20 11 70 50 40",
        "sampleOutput": "-1 -1 10 11 20 40"
      },
      "testCases": [
        {
          "input": "3 6\n10 20 11 70 50 40",
          "expectedOutput": "-1 -1 10 11 20 40",
          "description": "Stream processing"
        },
        {
          "input": "4 4\n4 3 2 1",
          "expectedOutput": "-1 -1 -1 1",
          "description": "Reverse sorted stream"
        }
      ]
    },
    {
      "id": 11,
      "title": "Merge K Sorted Arrays",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given K sorted arrays of size N each, merge them into a single sorted array of size K*N.",
        "inputFormat": "The first line contains K and N. The next K lines each contain N space-separated integers.",
        "outputFormat": "Print the merged sorted array as space-separated integers.",
        "sampleInput": "3 4\n1 5 6 8\n2 4 10 12\n3 7 9 11",
        "sampleOutput": "1 2 3 4 5 6 7 8 9 10 11 12"
      },
      "testCases": [
        {
          "input": "3 4\n1 5 6 8\n2 4 10 12\n3 7 9 11",
          "expectedOutput": "1 2 3 4 5 6 7 8 9 10 11 12",
          "description": "Three sorted arrays"
        },
        {
          "input": "2 2\n1 3\n2 4",
          "expectedOutput": "1 2 3 4",
          "description": "Two small sorted arrays"
        }
      ]
    },
    {
      "id": 12,
      "title": "Top K Frequent Elements",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given an integer array of size N, return the K most frequent elements. Output the elements in descending order of frequency. If two elements have the same frequency, the smaller element should come first.",
        "inputFormat": "The first line contains N and K. The second line contains N space-separated integers.",
        "outputFormat": "Print K space-separated integers representing the top K frequent elements.",
        "sampleInput": "6 2\n1 1 1 2 2 3",
        "sampleOutput": "1 2"
      },
      "testCases": [
        {
          "input": "6 2\n1 1 1 2 2 3",
          "expectedOutput": "1 2",
          "description": "Standard frequency check"
        },
        {
          "input": "5 2\n4 4 5 5 6",
          "expectedOutput": "4 5",
          "description": "Equal frequency tie-breaker check"
        }
      ]
    },
    {
      "id": 13,
      "title": "Sort Characters By Frequency",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given a string, sort it in decreasing order based on the frequency of characters. If frequencies are equal, keep alphabetical order.",
        "inputFormat": "A single line containing the string.",
        "outputFormat": "Print the sorted string.",
        "sampleInput": "tree",
        "sampleOutput": "eert"
      },
      "testCases": [
        {
          "input": "tree",
          "expectedOutput": "eert",
          "description": "Standard string"
        },
        {
          "input": "cccaaa",
          "expectedOutput": "aaaccc",
          "description": "Equal frequency alphabetically sorted"
        }
      ]
    },
    {
      "id": 14,
      "title": "K Closest Points to Origin",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given coordinates of N points on a 2D plane, find the K closest points to the origin (0, 0) using Euclidean distance. Output the points sorted by distance. If two points have the same distance, sort by X coordinate, then Y coordinate.",
        "inputFormat": "The first line contains N and K. The next N lines each contain two integers x and y representing coordinates of a point.",
        "outputFormat": "Print K lines, each containing the x and y coordinates of a point separated by a space.",
        "sampleInput": "3 2\n3 3\n5 -1\n-2 4",
        "sampleOutput": "3 3\n-2 4"
      },
      "testCases": [
        {
          "input": "3 2\n3 3\n5 -1\n-2 4",
          "expectedOutput": "3 3\n-2 4",
          "description": "Standard coordinate points"
        },
        {
          "input": "2 1\n1 3\n-2 2",
          "expectedOutput": "-2 2",
          "description": "Closer point selection"
        }
      ]
    },
    {
      "id": 15,
      "title": "Reorganize String",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given a string S, rearrange the characters of S so that any two adjacent characters are not the same. If it is not possible, return 'Not Possible'.",
        "inputFormat": "A single line containing the string S.",
        "outputFormat": "Print the reorganized string, or 'Not Possible'.",
        "sampleInput": "aab",
        "sampleOutput": "aba"
      },
      "testCases": [
        {
          "input": "aab",
          "expectedOutput": "aba",
          "description": "Possible rearrangement"
        },
        {
          "input": "aaab",
          "expectedOutput": "Not Possible",
          "description": "Impossible rearrangement"
        }
      ]
    },
    {
      "id": 16,
      "title": "Minimum Cost to Connect Ropes",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given N ropes of different lengths, connect them into a single rope. The cost to connect two ropes is equal to the sum of their lengths. Find the minimum cost to connect all ropes.",
        "inputFormat": "The first line contains N. The second line contains N space-separated integers representing the lengths of ropes.",
        "outputFormat": "Print the minimum cost.",
        "sampleInput": "4\n4 3 2 6",
        "sampleOutput": "29"
      },
      "testCases": [
        {
          "input": "4\n4 3 2 6",
          "expectedOutput": "29",
          "description": "Standard ropes connection"
        },
        {
          "input": "5\n4 2 7 6 9",
          "expectedOutput": "62",
          "description": "Five ropes connection"
        }
      ]
    },
    {
      "id": 17,
      "title": "K-th Smallest Element in a Sorted Matrix",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given an N x N matrix where each of the rows and columns are sorted in ascending order, find the K-th smallest element in the matrix.",
        "inputFormat": "The first line contains N and K separated by a space. The next N lines each contain N space-separated integers.",
        "outputFormat": "Print the K-th smallest element.",
        "sampleInput": "3 8\n1 5 9\n10 11 13\n12 13 15",
        "sampleOutput": "13"
      },
      "testCases": [
        {
          "input": "3 8\n1 5 9\n10 11 13\n12 13 15",
          "expectedOutput": "13",
          "description": "Standard 3x3 matrix"
        },
        {
          "input": "1 1\n-5",
          "expectedOutput": "-5",
          "description": "Single element matrix"
        }
      ]
    },
    {
      "id": 18,
      "title": "Find K Closest Elements",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given a sorted integer array, an integer K, and a target value X, find the K closest elements to X in the array. Return the result in sorted ascending order.",
        "inputFormat": "The first line contains N, K, and X separated by space. The second line contains N space-separated integers representing the sorted array.",
        "outputFormat": "Print K space-separated integers in sorted ascending order.",
        "sampleInput": "5 4 3\n1 2 3 4 5",
        "sampleOutput": "1 2 3 4"
      },
      "testCases": [
        {
          "input": "5 4 3\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4",
          "description": "Target in matrix range"
        },
        {
          "input": "5 4 -1\n1 2 3 4 5",
          "expectedOutput": "1 2 3 4",
          "description": "Target outside matrix range"
        }
      ]
    },
    {
      "id": 19,
      "title": "Task Scheduler",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "Given a char array of tasks representing tasks a CPU needs to do, and a cooling interval n. Find the least number of units of times that the CPU will take to finish all the given tasks.",
        "inputFormat": "The first line contains N and n. The second line contains N space-separated task characters.",
        "outputFormat": "Print the minimum units of time required.",
        "sampleInput": "6 2\nA A A B B B",
        "sampleOutput": "8"
      },
      "testCases": [
        {
          "input": "6 2\nA A A B B B",
          "expectedOutput": "8",
          "description": "Cooling period with idle times"
        },
        {
          "input": "6 0\nA A A B B B",
          "expectedOutput": "6",
          "description": "No cooling period"
        }
      ]
    },
    {
      "id": 20,
      "title": "Furthest Building You Can Reach",
      "difficulty": "Medium",
      "solved": false,
      "details": {
        "explanation": "You are given an integer array heights representing the heights of buildings, some bricks, and some ladders. You start at building 0 and move to building i+1. If the next building's height is less than or equal to the current building's height, you do not need bricks or ladders. If it is greater, you can use either one ladder or (h[i+1] - h[i]) bricks. Return the furthest building index (0-indexed) you can reach.",
        "inputFormat": "The first line contains N, bricks, and ladders. The second line contains N space-separated integers.",
        "outputFormat": "Print the furthest building index reachable.",
        "sampleInput": "7 4 1\n4 2 7 6 9 14 12",
        "sampleOutput": "4"
      },
      "testCases": [
        {
          "input": "7 4 1\n4 2 7 6 9 14 12",
          "expectedOutput": "4",
          "description": "Multiple steps with bricks and ladders"
        },
        {
          "input": "4 10 1\n4 12 2 73",
          "expectedOutput": "2",
          "description": "Limited bricks and ladders"
        }
      ]
    },
    {
      "id": 21,
      "title": "Find Median from Data Stream",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Design a data structure that supports adding numbers from a data stream and finding the median. Find the running median after each of the N integers in the stream. Format all medians to one decimal place.",
        "inputFormat": "The first line contains N. The next N lines each contain a single integer.",
        "outputFormat": "Print N lines, each representing the running median formatted with one decimal place.",
        "sampleInput": "3\n2\n3\n4",
        "sampleOutput": "2.0\n2.5\n3.0"
      },
      "testCases": [
        {
          "input": "3\n2\n3\n4",
          "expectedOutput": "2.0\n2.5\n3.0",
          "description": "3 elements stream"
        },
        {
          "input": "2\n10\n1",
          "expectedOutput": "10.0\n5.5",
          "description": "2 elements stream"
        }
      ]
    },
    {
      "id": 22,
      "title": "Sliding Window Median",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given an array of size N and window size K, return the median of each sliding window of size K. Format medians with one decimal place.",
        "inputFormat": "The first line contains N and K. The second line contains N space-separated integers.",
        "outputFormat": "Print space-separated medians formatted with one decimal place.",
        "sampleInput": "8 3\n1 3 -1 -3 5 3 6 7",
        "sampleOutput": "1.0 -1.0 -1.0 3.0 5.0 6.0"
      },
      "testCases": [
        {
          "input": "8 3\n1 3 -1 -3 5 3 6 7",
          "expectedOutput": "1.0 -1.0 -1.0 3.0 5.0 6.0",
          "description": "Standard sliding window"
        },
        {
          "input": "4 2\n1 2 3 4",
          "expectedOutput": "1.5 2.5 3.5",
          "description": "Even window size"
        }
      ]
    },
    {
      "id": 23,
      "title": "Merge K Sorted Lists",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given K sorted lists of varying sizes, merge them into a single sorted list.",
        "inputFormat": "The first line contains K. The next K lines each start with M (size of the list) followed by M space-separated sorted integers.",
        "outputFormat": "Print the merged sorted list as space-separated integers.",
        "sampleInput": "3\n3 1 4 5\n3 1 3 4\n2 2 6",
        "sampleOutput": "1 1 2 3 4 4 5 6"
      },
      "testCases": [
        {
          "input": "3\n3 1 4 5\n3 1 3 4\n2 2 6",
          "expectedOutput": "1 1 2 3 4 4 5 6",
          "description": "Three sorted lists"
        },
        {
          "input": "2\n0\n1 5",
          "expectedOutput": "5",
          "description": "Empty list merged with active list"
        }
      ]
    },
    {
      "id": 24,
      "title": "Rearrange String K Distance Apart",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given a string S and an integer K, rearrange S such that the same characters are at least distance K from each other. If it is not possible, return 'Not Possible'.",
        "inputFormat": "The first line contains the string S. The second line contains integer K.",
        "outputFormat": "Print the rearranged string or 'Not Possible'.",
        "sampleInput": "aabbcc\n3",
        "sampleOutput": "abcabc"
      },
      "testCases": [
        {
          "input": "aabbcc\n3",
          "expectedOutput": "abcabc",
          "description": "Rearrange possible"
        },
        {
          "input": "aaadbbcc\n2",
          "expectedOutput": "abacadcb",
          "description": "Rearrange other possible"
        },
        {
          "input": "aaabc\n3",
          "expectedOutput": "Not Possible",
          "description": "Rearrange impossible"
        }
      ]
    },
    {
      "id": 25,
      "title": "Smallest Range Covering Elements from K Lists",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given K sorted lists of integers, find the smallest range [a, b] that includes at least one number from each of the K lists. If there are multiple ranges of the same size, choose the one with the smaller starting value.",
        "inputFormat": "The first line contains K. The next K lines each start with M (size of the list) followed by M space-separated integers.",
        "outputFormat": "Print the start and end of the range separated by a space.",
        "sampleInput": "3\n5 4 10 15 24 26\n5 0 9 12 20 20\n4 5 18 22 30",
        "sampleOutput": "20 24"
      },
      "testCases": [
        {
          "input": "3\n5 4 10 15 24 26\n5 0 9 12 20 20\n4 5 18 22 30",
          "expectedOutput": "20 24",
          "description": "Standard distinct lists"
        },
        {
          "input": "3\n3 1 2 3\n3 1 2 3\n3 1 2 3",
          "expectedOutput": "1 1",
          "description": "Identical elements lists"
        }
      ]
    },
    {
      "id": 26,
      "title": "K-th Smallest Sum of a Matrix with Sorted Rows",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given an M x N matrix with sorted rows and an integer K, return the K-th smallest sum of a matrix.",
        "inputFormat": "The first line contains M, N, and K. The next M lines each contain N sorted integers.",
        "outputFormat": "Print the K-th smallest sum.",
        "sampleInput": "3 3 7\n1 3 11\n2 4 6\n5 6 7",
        "sampleOutput": "17"
      },
      "testCases": [
        {
          "input": "3 3 7\n1 3 11\n2 4 6\n5 6 7",
          "expectedOutput": "17",
          "description": "Find 7th smallest sum"
        },
        {
          "input": "2 2 1\n1 2\n3 4",
          "expectedOutput": "4",
          "description": "Find minimum sum"
        }
      ]
    },
    {
      "id": 27,
      "title": "Swim in Rising Water",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given an N x N grid where each cell represents elevation. You start at (0,0) and swim to (N-1, N-1). At time t, you can swim anywhere in the grid if the elevation of the cells is at most t. Return the least time to swim.",
        "inputFormat": "The first line contains N. The next N lines each contain N integers.",
        "outputFormat": "Print the least time.",
        "sampleInput": "2\n0 2\n1 3",
        "sampleOutput": "3"
      },
      "testCases": [
        {
          "input": "2\n0 2\n1 3",
          "expectedOutput": "3",
          "description": "2x2 grid path"
        },
        {
          "input": "5\n0 1 2 3 4\n24 23 22 21 5\n12 13 14 15 16\n11 17 18 19 20\n10 9 8 7 6",
          "expectedOutput": "16",
          "description": "5x5 grid path"
        }
      ]
    },
    {
      "id": 28,
      "title": "Minimum Number of Refueling Stops",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "A car travels from 0 to target. It starts with startFuel. There are N gas stations, each at a certain position with a certain capacity. Return the minimum number of refueling stops to reach target. If unreachable, return -1.",
        "inputFormat": "The first line contains target and startFuel. The second line contains N. The next N lines each contain position and capacity.",
        "outputFormat": "Print the minimum refueling stops.",
        "sampleInput": "100 10\n4\n10 60\n20 30\n30 30\n60 40",
        "sampleOutput": "2"
      },
      "testCases": [
        {
          "input": "100 10\n4\n10 60\n20 30\n30 30\n60 40",
          "expectedOutput": "2",
          "description": "Reachable with stops"
        },
        {
          "input": "100 1\n0",
          "expectedOutput": "-1",
          "description": "Unreachable case"
        }
      ]
    },
    {
      "id": 29,
      "title": "Trapping Rain Water II",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given a 2D elevation map of size M x N, find the volume of water it can trap after raining.",
        "inputFormat": "The first line contains M and N. The next M lines each contain N integers.",
        "outputFormat": "Print the volume of water trapped.",
        "sampleInput": "3 6\n12 13 1 12 13 14\n13 4 13 12 1 13\n14 13 13 13 13 14",
        "sampleOutput": "14"
      },
      "testCases": [
        {
          "input": "3 6\n12 13 1 12 13 14\n13 4 13 12 1 13\n14 13 13 13 13 14",
          "expectedOutput": "14",
          "description": "Trapped water in matrix elevations"
        },
        {
          "input": "3 3\n3 3 3\n3 1 3\n3 3 3",
          "expectedOutput": "2",
          "description": "Simple pit of water"
        }
      ]
    },
    {
      "id": 30,
      "title": "Maximum Performance of a Team",
      "difficulty": "Hard",
      "solved": false,
      "details": {
        "explanation": "Given N engineers' speed and efficiency, choose at most K engineers to maximize team performance (sum of speeds * minimum efficiency). Output the maximum performance modulo 10^9 + 7.",
        "inputFormat": "The first line contains N and K. The second line contains N speeds. The third line contains N efficiencies.",
        "outputFormat": "Print the maximum performance modulo 10^9 + 7.",
        "sampleInput": "6 2\n2 10 3 1 5 8\n5 4 3 9 7 2",
        "sampleOutput": "60"
      },
      "testCases": [
        {
          "input": "6 2\n2 10 3 1 5 8\n5 4 3 9 7 2",
          "expectedOutput": "60",
          "description": "Max performance team"
        },
        {
          "input": "6 3\n2 10 3 1 5 8\n5 4 3 9 7 2",
          "expectedOutput": "68",
          "description": "Max performance larger team"
        }
      ]
    }
  ]
};