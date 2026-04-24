// =============================================
// 30 Questions: Conditional and Loops Problems
// Default Code for Python and JavaScript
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

  // Conditional Problems
  if (lowerTitle.includes('swap two numbers')) {
    return {
      explanation: 'Write a program that reads two integers separated by a space, swaps their values using a temporary variable, and prints the swapped values.',
      inputFormat: 'Two integers separated by a single space.',
      outputFormat: 'Print the two integers after swapping, separated by a single space. No extra spaces or newlines.',
      sampleInput: '5 10',
      sampleOutput: '10 5'
    };
  }

  if (lowerTitle.includes('check whether a number is positive or negative')) {
    return {
      explanation: 'Write a program that reads an integer and determines whether it is positive, negative, or zero.',
      inputFormat: 'A single integer.',
      outputFormat: 'Print "Positive" if the number is greater than 0, "Negative" if less than 0, or "Zero" if equal to 0.',
      sampleInput: '5',
      sampleOutput: 'Positive'
    };
  }

  if (lowerTitle.includes('check whether a number is even or odd')) {
    return {
      explanation: 'Write a program that reads an integer and determines whether it is even or odd.',
      inputFormat: 'A single integer.',
      outputFormat: 'Print "Even" if the number is divisible by 2, otherwise print "Odd".',
      sampleInput: '4',
      sampleOutput: 'Even'
    };
  }

  if (lowerTitle.includes('find largest of two numbers')) {
    return {
      explanation: 'Write a program that reads two integers and finds the largest among them.',
      inputFormat: 'Two integers separated by a space.',
      outputFormat: 'Print the largest number.',
      sampleInput: '5 10',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('check whether a character is vowel or consonant')) {
    return {
      explanation: 'Write a program that reads a character and determines whether it is a vowel or consonant.',
      inputFormat: 'A single character.',
      outputFormat: 'Print "Vowel" if the character is a, e, i, o, u, A, E, I, O, U, otherwise "Consonant".',
      sampleInput: 'a',
      sampleOutput: 'Vowel'
    };
  }

  if (lowerTitle.includes('check whether a number is divisible by 5 and 11')) {
    return {
      explanation: 'Write a program that reads an integer and checks if it is divisible by both 5 and 11.',
      inputFormat: 'A single integer.',
      outputFormat: 'Print "Divisible" if divisible by both 5 and 11, otherwise "Not Divisible".',
      sampleInput: '55',
      sampleOutput: 'Divisible'
    };
  }

  if (lowerTitle.includes('calculate grade based on marks')) {
    return {
      explanation: 'Write a program that reads marks and calculates grade: 90-100:A, 80-89:B, 70-79:C, 60-69:D, below 60:F.',
      inputFormat: 'A single integer representing marks (0-100).',
      outputFormat: 'Print the grade (A, B, C, D, or F).',
      sampleInput: '85',
      sampleOutput: 'B'
    };
  }

  if (lowerTitle.includes('calculate electricity bill')) {
    return {
    explanation: 'Write a program to calculate the electricity bill based on the number of units consumed. The billing uses progressive slabs: the first 50 units are charged at $0.50 per unit, the next 100 units (51–150) are charged at $0.75 per unit, the next 100 units (151–250) are charged at $1.20 per unit, and any units above 250 are charged at $1.50 per unit.',
    inputFormat: 'A single integer representing the total number of units consumed.',
    outputFormat: 'Print the total electricity bill amount with exactly 2 decimal places.',
    sampleInput: '100',
    sampleOutput: '62.50'
    };
  }

  if (lowerTitle.includes('simple calculator using switch')) {
    return {
      explanation: 'Write a program that reads two numbers and operator (+, -, *, /) and performs calculation using switch.',
      inputFormat: 'Two integers and a character operator separated by spaces.',
      outputFormat: 'Print the result of the operation.',
      sampleInput: '10 5 +',
      sampleOutput: '15'
    };
  }

  if (lowerTitle.includes('display day of the week using switch')) {
    return {
      explanation: 'Write a program that reads number (1-7) and displays day name using switch.',
      inputFormat: 'A single integer (1-7).',
      outputFormat: 'Print the day name.',
      sampleInput: '1',
      sampleOutput: 'Monday'
    };
  }

  if (lowerTitle.includes('display month name using switch')) {
    return {
      explanation: 'Write a program that reads an integer (1-12) and displays the month name using switch.',
      inputFormat: 'A single integer (1-12).',
      outputFormat: 'Print the month name.',
      sampleInput: '3',
      sampleOutput: 'March'
    };
  }

  if (lowerTitle.includes('menu-driven program using switch')) {
   return {
     explanation:
      'Write a program that performs a calculation based on a menu choice using a switch statement. Menu options: 1.Add 2.Subtract 3.Multiply 4.Divide 5.Exit. If the choice is 1–4, read two numbers and perform the operation. If the choice is 5, print "Exiting the program.". If the choice is invalid, print "Invalid choice. Please try again.".',

     inputFormat:
      'First line: menu choice (1–5). If choice is 1–4, the next two lines contain the numbers.',

     outputFormat:
      'For choices 1–4 print "Result: X". For choice 5 print "Exiting the program.". For invalid choice print "Invalid choice. Please try again.".',

     sampleInput: '3\n5\n4',
     sampleOutput: 'Result: 20'
    };
  }


  // Loop Problems
  if (lowerTitle.includes('print numbers from 1 to n')) {
    return {
      explanation: 'Write a program that reads n and prints numbers from 1 to n.',
      inputFormat: 'A single integer n.',
      outputFormat: 'Print numbers from 1 to n separated by spaces.',
      sampleInput: '5',
      sampleOutput: '1 2 3 4 5'
    };
  }

  if (lowerTitle.includes('print even numbers between 1 and n')) {
    return {
      explanation: 'Write a program that reads n and prints even numbers between 1 and n.',
      inputFormat: 'A single integer n.',
      outputFormat: 'Print even numbers separated by spaces.',
      sampleInput: '10',
      sampleOutput: '2 4 6 8 10'
    };
  }

  if (lowerTitle.includes('print multiplication table')) {
    return {
      explanation: 'Write a program that reads an integer n and prints its multiplication table up to 10. Each line should be in the format "n x i = result".',
      inputFormat: 'A single integer n.',
      outputFormat: 'Print 10 lines, each in the format "n x i = result", where i ranges from 1 to 10.',
      sampleInput: '5',
      sampleOutput: '5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25\n5 x 6 = 30\n5 x 7 = 35\n5 x 8 = 40\n5 x 9 = 45\n5 x 10 = 50'
    };
}

  if (lowerTitle.includes('calculate factorial')) {
    return {
      explanation: 'Write a program that reads n and calculates factorial using for loop.',
      inputFormat: 'A single integer n (0 ≤ n ≤ 12).',
      outputFormat: 'Print the factorial of n.',
      sampleInput: '5',
      sampleOutput: '120'
    };
  }

  if (lowerTitle.includes('calculate sum of first n natural numbers')) {
    return {
      explanation: 'Write a program that reads n and calculates sum of first n natural numbers.',
      inputFormat: 'A single integer n.',
      outputFormat: 'Print the sum.',
      sampleInput: '5',
      sampleOutput: '15'
    };
  }

  if (lowerTitle.includes('reverse a number using while loop')) {
    return {
      explanation: 'Write a program that reads a number and reverses its digits using while loop.',
      inputFormat: 'A single integer.',
      outputFormat: 'Print the reversed number.',
      sampleInput: '123',
      sampleOutput: '321'
    };
  }

  if (lowerTitle.includes('check whether a number is palindrome')) {
    return {
      explanation: 'Write a program that reads a number and checks if it is palindrome.',
      inputFormat: 'A single integer.',
      outputFormat: 'Print "Palindrome" or "Not Palindrome".',
      sampleInput: '121',
      sampleOutput: 'Palindrome'
    };
  }

  if (lowerTitle.includes('check whether a number is armstrong number')) {
    return {
      explanation: 'Write a program that reads a number and checks if it is Armstrong number.',
      inputFormat: 'A single integer.',
      outputFormat: 'Print "Armstrong" or "Not Armstrong".',
      sampleInput: '153',
      sampleOutput: 'Armstrong'
    };
  }

  if (lowerTitle.includes('count digits in a number')) {
    return {
      explanation: 'Write a program that reads a number and counts its digits.',
      inputFormat: 'A single integer.',
      outputFormat: 'Print the count of digits.',
      sampleInput: '12345',
      sampleOutput: '5'
    };
  }

  if (lowerTitle.includes('find sum of digits of a number')) {
    return {
      explanation: 'Write a program that reads a number and calculates sum of its digits.',
      inputFormat: 'A single integer.',
      outputFormat: 'Print the sum of digits.',
      sampleInput: '123',
      sampleOutput: '6'
    };
  }

  if (lowerTitle.includes('demonstrate do-while loop')) {
    return {
      explanation: 'Write a program that demonstrates do-while loop by printing numbers 1 to 5.',
      inputFormat: 'No input required.',
      outputFormat: 'Print numbers from 1 to 5.',
      sampleInput: '',
      sampleOutput: '1 2 3 4 5'
    };
  }

  if (lowerTitle.includes('display menu until user chooses exit')) {
    return {
     explanation: 'Write a program that repeatedly reads a menu choice and performs an operation until the user chooses exit. If the choice is 1, read two integers and print their sum. If the choice is 3, exit the program.',
     inputFormat: 'Multiple lines of input. Each iteration starts with a choice. If the choice is 1, the next line contains two integers separated by space.',
     outputFormat: 'Print the result of the operation. When the user chooses exit, print "Exiting...".',
     sampleInput: '1\n10 5\n3',
     sampleOutput: '15'
    };
  }

  if (lowerTitle.includes('demonstrate do-while loop')) {
    return {
     explanation: 'Write a program that demonstrates a do-while loop. Print a message indicating the start of the demonstration, then print "Iteration 1" to "Iteration 5", and finally print "Loop completed".',
     inputFormat: 'No input required.',
     outputFormat: 'First print the demonstration message, then print five iterations on separate lines, and finally print "Loop completed".',
     sampleInput: '-',
     sampleOutput: 'Demonstrating do-while loop equivalent:\nIteration 1\nIteration 2\nIteration 3\nIteration 4\nIteration 5\nLoop completed'
    };
  }

  if (lowerTitle.includes('check if a number is prime')) {
    return {
      explanation: 'Write a program that reads a number and checks if it is prime.',
      inputFormat: 'A single integer n (> 1).',
      outputFormat: 'Print "Prime" or "Not Prime".',
      sampleInput: '7',
      sampleOutput: 'Prime'
    };
  }

  if (lowerTitle.includes('generate fibonacci series')) {
    return {
      explanation: 'Write a program that reads n and prints first n Fibonacci numbers.',
      inputFormat: 'A single integer n.',
      outputFormat: 'Print Fibonacci numbers separated by spaces.',
      sampleInput: '5',
      sampleOutput: '0 1 1 2 3'
    };
  }

  if (lowerTitle.includes('find gcd of two numbers')) {
    return {
      explanation: 'Write a program that reads two numbers and finds their GCD.',
      inputFormat: 'Two integers separated by space.',
      outputFormat: 'Print the GCD.',
      sampleInput: '12 18',
      sampleOutput: '6'
    };
  }

  if (lowerTitle.includes('convert temperature from celsius to fahrenheit')) {
    return {
      explanation: 'Write a program that converts Celsius to Fahrenheit.',
      inputFormat: 'A floating-point number representing Celsius.',
      outputFormat: 'Print Fahrenheit with 2 decimal places.',
      sampleInput: '25',
      sampleOutput: '77.00'
    };
  }

  if (lowerTitle.includes('find largest element in an array')) {
    return {
      explanation: 'Write a program that reads n integers and finds the largest element.',
      inputFormat: 'First line: n. Second line: n integers.',
      outputFormat: 'Print the largest element.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '5'
    };
  }

  if (lowerTitle.includes('find the sum of all elements in an array')) {
    return {
      explanation: 'Write a program that reads n integers and calculates their sum.',
      inputFormat: 'First line: n. Second line: n integers.',
      outputFormat: 'Print the sum.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '15'
    };
  }

  if (lowerTitle.includes('validate user input using do-while')) {
   return {
     explanation: 'Write a program that repeatedly asks the user to enter a number between 1 and 10. Continue asking until the user enters a valid number.',
     inputFormat: 'Multiple integers entered one per line.',
     outputFormat: 'Print "Valid input" once the user enters a number between 1 and 10.',
     sampleInput: '15\n0\n7',
     sampleOutput: 'Valid input'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this coding problem by writing efficient code that passes all test cases.',
    inputFormat: 'See sample input for format.',
    outputFormat: 'See sample output for format.',
    sampleInput: 'Sample input',
    sampleOutput: 'Sample output'
  };
};

// =============================================
// 2. Test Cases
// =============================================

const getTestCasesForProblem = (title: string): TestCase[] => {
  const lowerTitle = title.toLowerCase();

  // Conditional Problems
  if (lowerTitle.includes('validate user input using do-while')) {
   return [
     { input: '15\n0\n7', expectedOutput: 'Valid input', description: 'User enters invalid numbers before entering a valid number' },
     { input: '5', expectedOutput: 'Valid input', description: 'User enters a valid number on the first attempt' },
     { input: '20\n-3\n10', expectedOutput: 'Valid input', description: 'User enters numbers outside range before valid input' }
    ];
  }

  if (lowerTitle.includes('check whether a number is positive or negative')) {
    return [
      { input: '5', expectedOutput: 'Positive', description: 'Positive number' },
      { input: '-3', expectedOutput: 'Negative', description: 'Negative number' },
      { input: '0', expectedOutput: 'Zero', description: 'Zero' },
      { input: '100', expectedOutput: 'Positive', description: 'Large positive' }
    ];
  }

  if (lowerTitle.includes('check whether a number is even or odd')) {
    return [
      { input: '4', expectedOutput: 'Even', description: 'Even number' },
      { input: '7', expectedOutput: 'Odd', description: 'Odd number' },
      { input: '0', expectedOutput: 'Even', description: 'Zero' },
      { input: '100', expectedOutput: 'Even', description: 'Large even' }
    ];
  }

  if (lowerTitle.includes('find largest of two numbers')) {
    return [
      { input: '5 10', expectedOutput: '10', description: 'First number larger' },
      { input: '15 7', expectedOutput: '15', description: 'Second number larger' },
      { input: '5 5', expectedOutput: '5', description: 'Equal numbers' },
      { input: '-3 2', expectedOutput: '2', description: 'Negative and positive' }
    ];
  }

  if (lowerTitle.includes('check whether a character is vowel or consonant')) {
    return [
      { input: 'a', expectedOutput: 'Vowel', description: 'Lowercase vowel' },
      { input: 'B', expectedOutput: 'Consonant', description: 'Uppercase consonant' },
      { input: 'e', expectedOutput: 'Vowel', description: 'Another vowel' },
      { input: 'z', expectedOutput: 'Consonant', description: 'Another consonant' }
    ];
  }

  if (lowerTitle.includes('check whether a number is divisible by 5 and 11')) {
    return [
      { input: '55', expectedOutput: 'Divisible', description: 'Divisible by both' },
      { input: '5', expectedOutput: 'Not Divisible', description: 'Only divisible by 5' },
      { input: '11', expectedOutput: 'Not Divisible', description: 'Only divisible by 11' },
      { input: '22', expectedOutput: 'Not Divisible', description: 'Not divisible by either' }
    ];
  }

  if (lowerTitle.includes('calculate grade based on marks')) {
    return [
      { input: '95', expectedOutput: 'A', description: 'Grade A' },
      { input: '85', expectedOutput: 'B', description: 'Grade B' },
      { input: '75', expectedOutput: 'C', description: 'Grade C' },
      { input: '65', expectedOutput: 'D', description: 'Grade D' },
      { input: '45', expectedOutput: 'F', description: 'Grade F' }
    ];
  }

  if (lowerTitle.includes('calculate electricity bill')) {
    return [
      { input: '50', expectedOutput: '25.00', description: '50 units' },
      { input: '100', expectedOutput: '62.50', description: '100 units' },
      { input: '200', expectedOutput: '160.00', description: '200 units' },
      { input: '300', expectedOutput: '295.00', description: '300 units' }
    ];
  }

  if (lowerTitle.includes('simple calculator using switch')) {
    return [
      { input: '10 5 +', expectedOutput: '15', description: 'Addition' },
      { input: '10 5 -', expectedOutput: '5', description: 'Subtraction' },
      { input: '10 5 *', expectedOutput: '50', description: 'Multiplication' },
      { input: '10 5 /', expectedOutput: '2', description: 'Division' }
    ];
  }

  if (lowerTitle.includes('display day of the week using switch')) {
    return [
      { input: '1', expectedOutput: 'Monday', description: 'Day 1' },
      { input: '5', expectedOutput: 'Friday', description: 'Day 5' },
      { input: '7', expectedOutput: 'Sunday', description: 'Day 7' },
    ];
  }

  if (lowerTitle.includes('display month name using switch')) {
    return [  
      { input: '1', expectedOutput: 'January', description: "January month" },
      { input: '5', expectedOutput: 'May', description: "May month" },
      { input: '12', expectedOutput: 'December', description: "December month" },
      { input: '7', expectedOutput: 'July', description: "July month" },
      {input: '2', expectedOutput: 'February', description: "February month" }

    ]
  }

 if (lowerTitle.includes('menu-driven program using switch testcases')) {
   return [
    {
      input: '1\n10\n5',
      expectedOutput: 'Result: 15',
      description: 'Addition'
    },
    {
      input: '2\n20\n8',
      expectedOutput: 'Result: 12',
      description: 'Subtraction'
    },
    {
      input: '3\n7\n6',
      expectedOutput: 'Result: 42',
      description: 'Multiplication'
    },
    {
      input: '4\n15\n3',
      expectedOutput: 'Result: 5',
      description: 'Division'
    },
    {
      input: '5',
      expectedOutput: 'Exiting the program.',
      description: 'Exit option'
    },
    {
      input: '0',
      expectedOutput: 'Invalid choice. Please try again.',
      description: 'Choice below valid range'
    },
    {
      input: '6',
      expectedOutput: 'Invalid choice. Please try again.',
      description: 'Choice above valid range'
    }
   ];
 }
  // Loop Problems
  if (lowerTitle.includes('print numbers from 1 to n')) {
    return [
      { input: '5', expectedOutput: '1 2 3 4 5', description: 'N = 5' },
      { input: '3', expectedOutput: '1 2 3', description: 'N = 3' },
      { input: '1', expectedOutput: '1', description: 'N = 1' }
    ];
  }

  if (lowerTitle.includes('print even numbers between 1 and n')) {
    return [
      { input: '10', expectedOutput: '2 4 6 8 10', description: 'N = 10' },
      { input: '5', expectedOutput: '2 4', description: 'N = 5' },
      { input: '1', expectedOutput: '', description: 'N = 1 (no even numbers)' }
    ];
  }

  if (lowerTitle.includes('print multiplication table')) {
    return [
      {
         input: '5',
         expectedOutput: '5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25\n5 x 6 = 30\n5 x 7 = 35\n5 x 8 = 40\n5 x 9 = 45\n5 x 10 = 50',
         description: 'Table of 5'
      },
      {
       input: '3',
       expectedOutput: '3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15\n3 x 6 = 18\n3 x 7 = 21\n3 x 8 = 24\n3 x 9 = 27\n3 x 10 = 30',
       description: 'Table of 3'
      },
     {
       input: '7',
       expectedOutput: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70',
       description: 'Table of 7'
      }
    ];
  }

  if (lowerTitle.includes('calculate factorial')) {
    return [
      { input: '5', expectedOutput: '120', description: 'Factorial of 5' },
      { input: '0', expectedOutput: '1', description: 'Factorial of 0' },
      { input: '1', expectedOutput: '1', description: 'Factorial of 1' },
      { input: '3', expectedOutput: '6', description: 'Factorial of 3' }
    ];
  }

  if (lowerTitle.includes('calculate sum of first n natural numbers')) {
    return [
      { input: '5', expectedOutput: '15', description: 'Sum of first 5 numbers' },
      { input: '10', expectedOutput: '55', description: 'Sum of first 10 numbers' },
      { input: '1', expectedOutput: '1', description: 'Sum of first 1 number' }
    ];
  }

  if (lowerTitle.includes('reverse a number using while loop')) {
    return [
      { input: '123', expectedOutput: '321', description: 'Reverse 123' },
      { input: '100', expectedOutput: '1', description: 'Reverse 100' },
      { input: '5', expectedOutput: '5', description: 'Reverse single digit' }
    ];
  }

  if (lowerTitle.includes('check whether a number is palindrome')) {
    return [
      { input: '121', expectedOutput: 'Palindrome', description: 'Palindrome number' },
      { input: '123', expectedOutput: 'Not Palindrome', description: 'Not palindrome' },
      { input: '1', expectedOutput: 'Palindrome', description: 'Single digit' }
    ];
  }

  if (lowerTitle.includes('check whether a number is armstrong number')) {
    return [
      { input: '153', expectedOutput: 'Armstrong', description: 'Armstrong number' },
      { input: '123', expectedOutput: 'Not Armstrong', description: 'Not Armstrong number' },
      { input: '1', expectedOutput: 'Armstrong', description: 'Single digit Armstrong' }
    ];
  }

  if (lowerTitle.includes('count digits in a number')) {
    return [
      { input: '123', expectedOutput: '3', description: '3 digits' },
      { input: '1000', expectedOutput: '4', description: '4 digits' },
      { input: '0', expectedOutput: '1', description: 'Zero has 1 digit' }
    ];
  }

  if (lowerTitle.includes('find sum of digits of a number')) {
    return [
      { input: '123', expectedOutput: '6', description: 'Sum of 1+2+3' },
      { input: '100', expectedOutput: '1', description: 'Sum of 1+0+0' },
      { input: '5', expectedOutput: '5', description: 'Single digit' }
    ];
  }

  if (lowerTitle.includes('demonstrate do-while loop')) {
    return [
      {
        input: '',
        expectedOutput:'\n1\n2\n3\n4\n5',
        description: 'Do-while demonstration'
      }
    ];
  }

  if (lowerTitle.includes('display menu until user chooses exit')) {
   return [
     {
       input: '1\n10 5\n3',
       expectedOutput: '15',
       description: 'Addition then exit'
      }
    ];
  }

  if (lowerTitle.includes('validate user input using do-while loop')) {
    return [
      { input: '5', expectedOutput: 'You entered: 5\nInput validation completed', description: 'Valid input' },
      { input: '-3\n7', expectedOutput: 'Please enter a positive number.\nYou entered: 7\nInput validation completed', description: 'Invalid then valid input' }
    ];
  }

  if (lowerTitle.includes('check if a number is prime')) {
    return [
      { input: '7', expectedOutput: 'Prime', description: 'Prime number' },
      { input: '4', expectedOutput: 'Not Prime', description: 'Not prime number' },
      { input: '1', expectedOutput: 'Not Prime', description: '1 is not prime' },
      { input: '2', expectedOutput: 'Prime', description: '2 is prime' }
    ];
  }

  if (lowerTitle.includes('generate fibonacci series')) {
    return [
      { input: '5', expectedOutput: '0 1 1 2 3', description: 'First 5 fibonacci numbers' },
      { input: '8', expectedOutput: '0 1 1 2 3 5 8 13', description: 'First 8 fibonacci numbers' },
      { input: '1', expectedOutput: '0', description: 'First 1 fibonacci number' }
    ];
  }

  if (lowerTitle.includes('find gcd of two numbers')) {
    return [
      { input: '12 18', expectedOutput: '6', description: 'GCD of 12 and 18' },
      { input: '7 5', expectedOutput: '1', description: 'GCD of 7 and 5' },
      { input: '100 75', expectedOutput: '25', description: 'GCD of 100 and 75' }
    ];
  }

  if (lowerTitle.includes('convert temperature from celsius to fahrenheit')) {
    return [
      { input: '0', expectedOutput: '32.00', description: '0°C to Fahrenheit' },
      { input: '100', expectedOutput: '212.00', description: '100°C to Fahrenheit' },
      { input: '25', expectedOutput: '77.00', description: '25°C to Fahrenheit' }
    ];
  }

  if (lowerTitle.includes('find largest element in an array')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '5', description: 'Basic case' },
      { input: '4\n-1 -2 -3 -4', expectedOutput: '-1', description: 'Negative numbers' },
      { input: '1\n10', expectedOutput: '10', description: 'Single element' },
      { input: '3\n5 5 5', expectedOutput: '5', description: 'All same' }
    ];
  }

  if (lowerTitle.includes('find the sum of all elements in an array')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '15', description: 'Basic case' },
      { input: '4\n-1 -2 -3 -4', expectedOutput: '-10', description: 'Negative numbers' },
      { input: '1\n10', expectedOutput: '10', description: 'Single element' },
      { input: '3\n0 0 0', expectedOutput: '0', description: 'All zeros' }
    ];
  }

  // Default test cases
  return [
    { input: '1', expectedOutput: '1', description: 'Sample input 1' },
    { input: '2', expectedOutput: '2', description: 'Sample input 2' },
    { input: '3', expectedOutput: '3', description: 'Sample input 3' },
    { input: '4', expectedOutput: '4', description: 'Sample input 4' }
  ];
};

// =============================================
// 3. Default Code Hints
// =============================================

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase();

  if (language === 'python') {
    // Conditional Problems
    if (lowerTitle.includes('swap two numbers')) {
      return `# To swap two numbers, take two inputs, use a temporary variable to hold one value, then swap and print.`;
    }

    if (lowerTitle.includes('check whether a number is positive or negative')) {
      return `# Take a number as input, use if-elif-else to check if it's positive, negative, or zero.`;
    }

    if (lowerTitle.includes('check whether a number is even or odd')) {
      return `# Take a number as input, use the modulus operator (%) to check if it's even or odd.`;
    }

    if (lowerTitle.includes('find largest of two numbers')) {
      return `# Take two numbers as input, use an if-else statement to compare and print the larger one.`;
    }

    if (lowerTitle.includes('check whether a character is vowel or consonant')) {
      return `# Take a character as input, check if it's in the set {'a', 'e', 'i', 'o', 'u'} (case-insensitive).`;
    }

    if (lowerTitle.includes('check whether a number is divisible by 5 and 11')) {
      return `# Take a number as input, use the modulus operator to check divisibility by both 5 and 11.`;
    }

    if (lowerTitle.includes('calculate grade based on marks')) {
      return `# Take marks as input, use if-elif-else to assign grades based on ranges (e.g., 90+ for 'A').`;
    }

    if (lowerTitle.includes('calculate electricity bill')) {
      return `# Take units as input, use if-elif-else to calculate bill based on slab rates, and add 20% surcharge.`;
    }

    if (lowerTitle.includes('simple calculator using switch')) {
      return `# Take two numbers and an operator as input, use if-elif-else to perform the operation.`;
    }

    if (lowerTitle.includes('display day of the week using switch')) {
      return `# Take a number (1-7) as input, use if-elif-else to print the corresponding day.`;
    }

    // Loop Problems
    if (lowerTitle.includes('print numbers from 1 to n')) {
      return `# Take 'n' as input, use a for loop to print numbers from 1 to n.`;
    }

    if (lowerTitle.includes('print even numbers between 1 and n')) {
      return `# Take 'n' as input, use a for loop with step 2 to print even numbers.`;
    }

    if (lowerTitle.includes('print multiplication table')) {
      return `# Take a number as input, use a for loop to print its multiplication table up to 10.`;
    }

    if (lowerTitle.includes('calculate factorial')) {
      return `# Take a number as input, use a for loop to calculate the product of all numbers from 1 to n.`;
    }

    if (lowerTitle.includes('calculate sum of first n natural numbers')) {
      return `# Use the formula n*(n+1)/2 to calculate the sum, or iterate from 1 to n.`;
    }

    if (lowerTitle.includes('reverse a number using while loop')) {
      return `# Take a number as input, use a while loop to extract digits and build the reversed number.`;
    }

    if (lowerTitle.includes('check whether a number is palindrome')) {
      return `# Take a number as input, reverse it using a while loop, and compare with the original.`;
    }

    if (lowerTitle.includes('check whether a number is armstrong number')) {
      return `# Take a number as input, calculate the sum of each digit raised to the power of the number of digits.`;
    }

    if (lowerTitle.includes('count digits in a number')) {
      return `# Take a number as input, use a while loop to count digits by repeatedly dividing by 10.`;
    }

    if (lowerTitle.includes('find sum of digits of a number')) {
      return `# Take a number as input, use a while loop to extract and sum each digit.`;
    }

    if (lowerTitle.includes('demonstrate do-while loop')) {
      return `# Use a while loop with a condition checked at the end to simulate a do-while loop.`;
    }

    if (lowerTitle.includes('display menu until user chooses exit')) {
      return `# Use a while loop to display a menu and take user input until the exit option is chosen.`;
    }

    if (lowerTitle.includes('validate user input using do-while loop')) {
      return `# Use a while loop to repeatedly ask for input until a valid (e.g., positive) number is entered.`;
    }

    if (lowerTitle.includes('check if a number is prime')) {
      return `# Take a number as input, check divisibility from 2 to sqrt(n) to determine if it's prime.`;
    }

    if (lowerTitle.includes('generate fibonacci series')) {
      return `# Take 'n' as input, use a loop to generate the series where each number is the sum of the previous two.`;
    }

    if (lowerTitle.includes('find gcd of two numbers')) {
      return `# Use the Euclidean algorithm: repeatedly replace the larger number by its remainder when divided by the smaller.`;
    }

    if (lowerTitle.includes('convert temperature from celsius to fahrenheit')) {
      return `# Take Celsius as input, apply the formula (C × 9/5) + 32 to convert to Fahrenheit.`;
    }

    if (lowerTitle.includes('find largest element in an array')) {
      return `# Take an array as input, iterate through it to find the maximum element.`;
    }

    if (lowerTitle.includes('find the sum of all elements in an array')) {
      return `# Take an array as input, use a loop or the sum() function to calculate the total.`;
    }
  }

  // Add similar comments for JavaScript if needed
  return `# No default code available for this problem.`;
};



// =============================================
// Exports (if needed)
// =============================================

export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};
