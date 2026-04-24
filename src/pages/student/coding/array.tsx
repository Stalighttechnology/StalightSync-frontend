// =============================================
// Arrays Problems: Problem Details, Test Cases, and Code Hints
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
  if (lowerTitle.includes('read and print a 1d array')) {
    return {
      explanation: 'Write a program to read a 1D array and print its elements.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array elements separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '1 2 3 4 5'
    };
  }

  if (lowerTitle.includes('read and print a 2d array')) {
    return {
      explanation: 'Write a program to read a 2D array (matrix) and print it.',
      inputFormat: 'First line: rows and columns. Next lines: matrix elements row-wise.',
      outputFormat: 'Print the matrix row-wise with elements separated by spaces.',
      sampleInput: '2 3\n1 2 3\n4 5 6',
      sampleOutput: '1 2 3\n4 5 6'
    };
  }

  if (lowerTitle.includes('find the size of a 1d array')) {
    return {
      explanation: 'Write a program to find and print the size of a 1D array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the size of the array.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '5'
    };
  }

  if (lowerTitle.includes('read a matrix and print it row-wise')) {
    return {
      explanation: 'Write a program to read a matrix and print it row-wise.',
      inputFormat: 'First line: rows and columns. Next lines: matrix elements row-wise.',
      outputFormat: 'Print the matrix row-wise with elements separated by spaces.',
      sampleInput: '2 3\n1 2 3\n4 5 6',
      sampleOutput: '1 2 3\n4 5 6'
    };
  }

  if (lowerTitle.includes('read a matrix and print it column-wise')) {
    return {
      explanation: 'Write a program to read a matrix and print it column-wise.',
      inputFormat: 'First line: rows and columns. Next lines: matrix elements row-wise.',
      outputFormat: 'Print the matrix column-wise with elements separated by spaces.',
      sampleInput: '2 3\n1 2 3\n4 5 6',
      sampleOutput: '1 4\n2 5\n3 6'
    };
  }

  if (lowerTitle.includes('traverse an array using a loop')) {
    return {
      explanation: 'Write a program to traverse a 1D array using a loop and print its elements.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array elements separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '1 2 3 4 5'
    };
  }

  if (lowerTitle.includes('traverse an array in reverse order')) {
    return {
      explanation: 'Write a program to traverse a 1D array in reverse order and print its elements.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array elements in reverse order separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '5 4 3 2 1'
    };
  }

  if (lowerTitle.includes('print array elements at even indices')) {
    return {
      explanation: 'Write a program to print array elements at even indices (0-based).',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print elements at even indices separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '1 3 5'
    };
  }

  if (lowerTitle.includes('print array elements at odd indices')) {
    return {
      explanation: 'Write a program to print array elements at odd indices (0-based).',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print elements at odd indices separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '2 4'
    };
  }

  if (lowerTitle.includes('traverse a 2d array')) {
    return {
      explanation: 'Write a program to traverse a 2D array and print its elements row-wise.',
      inputFormat: 'First line: rows and columns. Next lines: matrix elements row-wise.',
      outputFormat: 'Print the matrix elements row-wise with elements separated by spaces.',
      sampleInput: '2 3\n1 2 3\n4 5 6',
      sampleOutput: '1 2 3\n4 5 6'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('calculate the sum of array elements')) {
    return {
      explanation: 'Write a program to calculate the sum of all elements in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sum of array elements.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '15'
    };
  }

  if (lowerTitle.includes('insert an element at a specific position in an array')) {
    return {
      explanation: 'Write a program to insert an element at a specific position in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: element to insert and position separated by space.',
      outputFormat: 'Print the array after insertion with elements separated by spaces.',
      sampleInput: '5\n1 2 3 4 5\n99 2',
      sampleOutput: '1 99 2 3 4 5'
    };
  }

  if (lowerTitle.includes('calculate the average of array elements')) {
    return {
      explanation: 'Write a program to calculate the average of all elements in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the average of array elements with 2 decimal places.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '3.00'
    };
  }

  if (lowerTitle.includes('find the sum of even elements')) {
    return {
      explanation: 'Write a program to find the sum of even elements in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sum of even elements.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '6'
    };
  }

  if (lowerTitle.includes('find the sum of odd elements')) {
    return {
      explanation: 'Write a program to find the sum of odd elements in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sum of odd elements.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '9'
    };
  }

  if (lowerTitle.includes('find the sum of elements at even indices')) {
    return {
      explanation: 'Write a program to find the sum of elements at even indices (0-based).',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sum of elements at even indices.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '9'
    };
  }

  if (lowerTitle.includes('reverse an array using two pointers ')) {
    return {
      explanation: 'Write a program to reverse an array using an extra array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the reversed array elements separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '5 4 3 2 1'
    };
  }

  if (lowerTitle.includes('reverse an array in-place')) {
    return {
      explanation: 'Write a program to reverse an array in-place (without using extra space).',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the reversed array elements separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '5 4 3 2 1'
    };
  }

  if (lowerTitle.includes('reverse a sub-part of an array')) {
    return {
      explanation: 'Write a program to reverse a sub-part of an array from index l to r.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: l and r (indices to reverse).',
      outputFormat: 'Print the array after reversing the sub-part, elements separated by spaces.',
      sampleInput: '5\n1 2 3 4 5\n1 3',
      sampleOutput: '1 4 3 2 5'
    };
  }

  if (lowerTitle.includes('reverse an array using two pointers')) {
    return {
      explanation: 'Write a program to reverse an array using two pointers.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the reversed array elements separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '5 4 3 2 1'
    };
  }

  if (lowerTitle.includes('move all zeros to the end of the array')) {
    return {
      explanation: 'Write a program to move all zeros to the end of the array while maintaining the order of non-zero elements.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array after moving zeros to the end, elements separated by spaces.',
      sampleInput: '5\n1 0 2 0 3',
      sampleOutput: '1 2 3 0 0'
    };
  }

  if (lowerTitle.includes('maintain order while moving zeros')) {
    return {
      explanation: 'Write a program to move all zeros to the end of the array while maintaining the relative order of non-zero elements.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array after moving zeros to the end, elements separated by spaces.',
      sampleInput: '5\n1 0 2 0 3',
      sampleOutput: '1 2 3 0 0'
    };
  }

  if (lowerTitle.includes('count zeros and non-zeros in an array')) {
    return {
      explanation: 'Write a program to count the number of zeros and non-zeros in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the count of zeros and non-zeros separated by space.',
      sampleInput: '5\n1 0 2 0 3',
      sampleOutput: '2 3'
    };
  }

  if (lowerTitle.includes('remove duplicates from a sorted array')) {
    return {
      explanation: 'Write a program to remove duplicates from a sorted array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers in sorted order.',
      outputFormat: 'Print the array after removing duplicates, elements separated by spaces.',
      sampleInput: '5\n1 1 2 2 3',
      sampleOutput: '1 2 3'
    };
  }

  if (lowerTitle.includes('remove duplicates from an unsorted array')) {
    return {
      explanation: 'Write a program to remove duplicates from an unsorted array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array after removing duplicates, elements separated by spaces.',
      sampleInput: '5\n1 2 1 3 2',
      sampleOutput: '1 2 3'
    };
  }

  if (lowerTitle.includes('count unique elements in an array')) {
    return {
      explanation: 'Write a program to count the number of unique elements in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the count of unique elements.',
      sampleInput: '5\n1 2 1 3 2',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('print only unique elements')) {
    return {
      explanation: 'Write a program to print only the unique elements in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the unique elements separated by spaces.',
      sampleInput: '5\n1 2 1 3 2',
      sampleOutput: '1 2 3'
    };
  }

  if (lowerTitle.includes('count frequency of each element')) {
    return {
      explanation: 'Write a program to count the frequency of each element in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print each element and its frequency, one per line in the format "element: frequency".',
      sampleInput: '5\n1 2 1 3 2',
      sampleOutput: '1: 2\n2: 2\n3: 1'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('remove duplicates using two pointers')) {
    return {
      explanation: 'Write a program to remove duplicates from a sorted array using two pointers.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers in sorted order.',
      outputFormat: 'Print the array after removing duplicates, elements separated by spaces.',
      sampleInput: '5\n1 1 2 2 3',
      sampleOutput: '1 2 3'
    };
  }

  if (lowerTitle.includes('segregate even and odd numbers')) {
    return {
      explanation: 'Write a program to segregate even and odd numbers in an array (all evens first, then odds).',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array after segregation, elements separated by spaces.',
      sampleInput: '5\n1 2 3 4 5',
      sampleOutput: '2 4 1 3 5'
    };
  }

  if (lowerTitle.includes('segregate 0s and 1s')) {
    return {
      explanation: 'Write a program to segregate 0s and 1s in an array (all 0s first, then 1s).',
      inputFormat: 'First line: n (size of array). Second line: n space-separated 0s and 1s.',
      outputFormat: 'Print the array after segregation, elements separated by spaces.',
      sampleInput: '5\n0 1 0 1 0',
      sampleOutput: '0 0 0 1 1'
    };
  }

  if (lowerTitle.includes('find maximum subarray sum')) {
    return {
      explanation: 'Write a program to find the maximum subarray sum using Kadane\'s algorithm.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the maximum subarray sum.',
      sampleInput: '5\n-2 -3 4 -1 -2',
      sampleOutput: '4'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this array problem by writing efficient code that passes all test cases.',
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

  // Easy Problems
  if (lowerTitle.includes('read and print a 1d array')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Basic case' },
      { input: '3\n-1 0 1', expectedOutput: '-1 0 1', description: 'With negative and zero' },
      { input: '1\n10', expectedOutput: '10', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('read and print a 2d array')) {
    return [
      { input: '2 3\n1 2 3\n4 5 6', expectedOutput: '1 2 3\n4 5 6', description: 'Basic 2D array' },
      { input: '1 1\n7', expectedOutput: '7', description: 'Single element matrix' }
    ];
  }

  if (lowerTitle.includes('find the size of a 1d array')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '5', description: 'Basic case' },
      { input: '1\n10', expectedOutput: '1', description: 'Single element' },
      { input: '0\n', expectedOutput: '0', description: 'Empty array' }
    ];
  }

  if (lowerTitle.includes('read a matrix and print it row-wise')) {
    return [
      { input: '2 3\n1 2 3\n4 5 6', expectedOutput: '1 2 3\n4 5 6', description: 'Basic matrix' },
      { input: '1 1\n7', expectedOutput: '7', description: 'Single element matrix' }
    ];
  }

  if (lowerTitle.includes('read a matrix and print it column-wise')) {
    return [
      { input: '2 3\n1 2 3\n4 5 6', expectedOutput: '1 4\n2 5\n3 6', description: 'Basic matrix' },
      { input: '1 1\n7', expectedOutput: '7', description: 'Single element matrix' }
    ];
  }

  if (lowerTitle.includes('traverse an array using a loop')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Basic traversal' },
      { input: '3\n-1 0 1', expectedOutput: '-1 0 1', description: 'With negative and zero' }
    ];
  }

  if (lowerTitle.includes('traverse an array in reverse order')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', description: 'Basic reverse traversal' },
      { input: '3\n-1 0 1', expectedOutput: '1 0 -1', description: 'With negative and zero' }
    ];
  }

  if (lowerTitle.includes('print array elements at even indices')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '1 3 5', description: 'Basic case' },
      { input: '4\n10 20 30 40', expectedOutput: '10 30', description: 'Even length array' }
    ];
  }

  if (lowerTitle.includes('print array elements at odd indices')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '2 4', description: 'Basic case' },
      { input: '4\n10 20 30 40', expectedOutput: '20 40', description: 'Even length array' }
    ];
  }

  if (lowerTitle.includes('traverse a 2d array')) {
    return [
      { input: '2 3\n1 2 3\n4 5 6', expectedOutput: '1 2 3\n4 5 6', description: 'Basic 2D traversal' },
      { input: '1 1\n7', expectedOutput: '7', description: 'Single element matrix' }
    ];
  }

  // Medium Problems
  if (lowerTitle.includes('calculate the sum of array elements')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '15', description: 'Basic sum' },
      { input: '3\n-1 0 1', expectedOutput: '0', description: 'With negative and zero' },
      { input: '1\n10', expectedOutput: '10', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('calculate the average of array elements')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '3.00', description: 'Basic average' },
      { input: '3\n-1 0 1', expectedOutput: '0.00', description: 'With negative and zero' },
      { input: '1\n10', expectedOutput: '10.00', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('insert an element at a specific position in an array')) {
    return [
      { input: '5\n1 2 3 4 5\n99 2', expectedOutput: '1 99 2 3 4 5', description: 'Insert at position 2 (1-based)' },
      { input: '3\n10 20 30\n15 0', expectedOutput: '15 10 20 30', description: 'Insert at beginning' },
      { input: '4\n1 2 3 4\n5 4', expectedOutput: '1 2 3 4 5', description: 'Insert at end' }
    ];
  }

  if (lowerTitle.includes('find the sum of even elements')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '6', description: 'Basic even sum' },
      { input: '4\n2 4 6 8', expectedOutput: '20', description: 'All even elements' },
      { input: '3\n1 3 5', expectedOutput: '0', description: 'No even elements' }
    ];
  }

  if (lowerTitle.includes('find the sum of odd elements')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '9', description: 'Basic odd sum' },
      { input: '4\n1 3 5 7', expectedOutput: '16', description: 'All odd elements' },
      { input: '3\n2 4 6', expectedOutput: '0', description: 'No odd elements' }
    ];
  }

  if (lowerTitle.includes('find the sum of elements at even indices')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '9', description: 'Basic even indices sum' },
      { input: '4\n10 20 30 40', expectedOutput: '40', description: 'Even length array' }
    ];
  }

  if (lowerTitle.includes('reverse an array using an extra array')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', description: 'Basic reverse' },
      { input: '3\n-1 0 1', expectedOutput: '1 0 -1', description: 'With negative and zero' }
    ];
  }

  if (lowerTitle.includes('reverse an array in-place')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', description: 'Basic in-place reverse' },
      { input: '3\n-1 0 1', expectedOutput: '1 0 -1', description: 'With negative and zero' }
    ];
  }

  if (lowerTitle.includes('reverse a sub-part of an array')) {
    return [
      { input: '5\n1 2 3 4 5\n1 3', expectedOutput: '1 4 3 2 5', description: 'Reverse middle elements' },
      { input: '4\n1 2 3 4\n0 3', expectedOutput: '4 3 2 1', description: 'Reverse entire array' }
    ];
  }

  if (lowerTitle.includes('reverse') && lowerTitle.includes('two pointers')) {
   return [
     { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', description: 'Basic two-pointer reverse' },
     { input: '3\n-1 0 1', expectedOutput: '1 0 -1', description: 'With negative and zero' }
    ];
  }

  if (lowerTitle.includes('move all zeros to the end of the array')) {
    return [
      { input: '5\n1 0 2 0 3', expectedOutput: '1 2 3 0 0', description: 'Basic zero movement' },
      { input: '4\n0 0 1 2', expectedOutput: '1 2 0 0', description: 'Multiple leading zeros' }
    ];
  }

  if (lowerTitle.includes('maintain order while moving zeros')) {
    return [
      { input: '5\n1 0 2 0 3', expectedOutput: '1 2 3 0 0', description: 'Basic zero movement with order' },
      { input: '4\n0 0 1 2', expectedOutput: '1 2 0 0', description: 'Multiple leading zeros' }
    ];
  }

  if (lowerTitle.includes('count zeros and non-zeros in an array')) {
    return [
      { input: '5\n1 0 2 0 3', expectedOutput: '2 3', description: 'Basic zero count' },
      { input: '4\n0 0 0 1', expectedOutput: '3 1', description: 'Mostly zeros' }
    ];
  }

  if (lowerTitle.includes('remove duplicates from a sorted array')) {
    return [
      { input: '5\n1 1 2 2 3', expectedOutput: '1 2 3', description: 'Basic duplicate removal' },
      { input: '3\n1 2 3', expectedOutput: '1 2 3', description: 'No duplicates' }
    ];
  }

  if (lowerTitle.includes('remove duplicates from an unsorted array')) {
    return [
      { input: '5\n1 2 1 3 2', expectedOutput: '1 2 3', description: 'Basic unsorted duplicate removal' },
      { input: '3\n1 2 3', expectedOutput: '1 2 3', description: 'No duplicates' }
    ];
  }

  if (lowerTitle.includes('count unique elements in an array')) {
    return [
      { input: '5\n1 2 1 3 2', expectedOutput: '3', description: 'Basic unique count' },
      { input: '3\n1 2 3', expectedOutput: '3', description: 'All unique' }
    ];
  }

  if (lowerTitle.includes('print only unique elements')) {
    return [
      { input: '5\n1 2 1 3 2', expectedOutput: '1 2 3', description: 'Basic unique elements' },
      { input: '3\n1 2 3', expectedOutput: '1 2 3', description: 'All unique' }
    ];
  }

  if (lowerTitle.includes('count frequency of each element')) {
    return [
      { input: '5\n1 2 1 3 2', expectedOutput: '1: 2\n2: 2\n3: 1', description: 'Basic frequency count' },
      { input: '3\n1 2 3', expectedOutput: '1: 1\n2: 1\n3: 1', description: 'All unique elements' }
    ];
  }

  // Hard Problems
  if (lowerTitle.includes('remove duplicates using two pointers')) {
    return [
      { input: '5\n1 1 2 2 3', expectedOutput: '1 2 3', description: 'Basic two-pointer duplicate removal' },
      { input: '3\n1 2 3', expectedOutput: '1 2 3', description: 'No duplicates' }
    ];
  }

  if (lowerTitle.includes('segregate even and odd numbers')) {
    return [
      { input: '5\n1 2 3 4 5', expectedOutput: '2 4 1 3 5', description: 'Basic even-odd segregation' },
      { input: '4\n1 3 5 7', expectedOutput: '1 3 5 7', description: 'All odd elements' }
    ];
  }

  if (lowerTitle.includes('segregate 0s and 1s')) {
    return [
      { input: '5\n0 1 0 1 0', expectedOutput: '0 0 0 1 1', description: 'Basic 0-1 segregation' },
      { input: '4\n1 1 1 0', expectedOutput: '0 1 1 1', description: 'Mostly 1s' }
    ];
  }

  if (lowerTitle.includes('find maximum subarray sum')) {
    return [
      { input: '5\n-2 -3 4 -1 -2', expectedOutput: '4', description: 'Basic maximum subarray' },
      { input: '4\n1 2 3 4', expectedOutput: '10', description: 'All positive elements' }
    ];
  }

  // Default test cases
  return [
    { input: '1', expectedOutput: '1', description: 'Sample input 1' },
    { input: '2', expectedOutput: '2', description: 'Sample input 2' }
  ];
};

// =============================================
// 3. Default Code Hints
// =============================================

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase();
  const comment = language === 'python' ? '#' : '//';

  if (language === 'python') {
    // Easy Problems
    if (lowerTitle.includes('read and print a 1d array')) {
      return `${comment} Read the size of the array, then the array elements. Print the elements space-separated.`;
    }

    if (lowerTitle.includes('read and print a 2d array')) {
      return `${comment} Read the number of rows and columns, then each row. Print the matrix row-wise.`;
    }

    if (lowerTitle.includes('find the size of a 1d array')) {
      return `${comment} Read the size of the array, then the array elements. Print the size (length) of the array.`;
    }

    if (lowerTitle.includes('read a matrix and print it row-wise')) {
      return `${comment} Read the matrix dimensions, then each row. Print the matrix row by row.`;
    }

    if (lowerTitle.includes('read a matrix and print it column-wise')) {
      return `${comment} Read the matrix dimensions, then each row. Print the matrix column by column.`;
    }

    if (lowerTitle.includes('traverse an array using a loop')) {
      return `${comment} Read the array size and elements. Use a for loop to print each element.`;
    }

    if (lowerTitle.includes('traverse an array in reverse order')) {
      return `${comment} Read the array size and elements. Use a loop to print elements from last to first.`;
    }

    if (lowerTitle.includes('print array elements at even indices')) {
      return `${comment} Read the array size and elements. Print elements at indices 0, 2, 4, etc.`;
    }

    if (lowerTitle.includes('print array elements at odd indices')) {
      return `${comment} Read the array size and elements. Print elements at indices 1, 3, 5, etc.`;
    }

    if (lowerTitle.includes('traverse a 2d array')) {
      return `${comment} Read the matrix dimensions and elements. Use nested loops to print each element.`;
    }

    // Medium Problems
    if (lowerTitle.includes('calculate the sum of array elements')) {
      return `${comment} Read the array size and elements. Use a loop or the sum() function to calculate the total.`;
    }

    if (lowerTitle.includes('calculate the average of array elements')) {
      return `${comment} Read the array size and elements. Calculate the sum and divide by the number of elements.`;
    }

    if (lowerTitle.includes('insert an element at a specific position in an array')) {
      return `${comment} Read the array, the element, and the position. Use list.insert() to add the element at the specified index.`;
    }

    if (lowerTitle.includes('find the sum of even elements')) {
      return `${comment} Read the array size and elements. Sum only the elements that are even.`;
    }

    if (lowerTitle.includes('find the sum of odd elements')) {
      return `${comment} Read the array size and elements. Sum only the elements that are odd.`;
    }

    if (lowerTitle.includes('find the sum of elements at even indices')) {
      return `${comment} Read the array size and elements. Sum elements at indices 0, 2, 4, etc.`;
    }

    if (lowerTitle.includes('reverse an array using an extra array')) {
      return `${comment} Read the array size and elements. Create a new array with elements in reverse order.`;
    }

    if (lowerTitle.includes('reverse an array in-place')) {
      return `${comment} Read the array size and elements. Use two pointers to swap elements from both ends until the middle is reached.`;
    }

    if (lowerTitle.includes('reverse a sub-part of an array')) {
      return `${comment} Read the array, start, and end indices. Use two pointers to reverse the sub-array in-place.`;
    }

    if (lowerTitle.includes('reverse array using two pointers')) {
      return `${comment} Read the array size and elements. Use two pointers to swap elements from both ends until the middle is reached.`;
    }

    if (lowerTitle.includes('move all zeros to the end of the array')) {
      return `${comment} Read the array size and elements. Move all non-zero elements to the front, then fill the rest with zeros.`;
    }

    if (lowerTitle.includes('maintain order while moving zeros')) {
      return `${comment} Read the array size and elements. Move all non-zero elements to the front, then fill the rest with zeros, preserving order.`;
    }

    if (lowerTitle.includes('count zeros and non-zeros in an array')) {
      return `${comment} Read the array size and elements. Count the number of zeros and non-zeros.`;
    }

    if (lowerTitle.includes('remove duplicates from a sorted array')) {
      return `${comment} Read the array size and elements. Traverse the array and skip duplicates.`;
    }

    if (lowerTitle.includes('remove duplicates from an unsorted array')) {
      return `${comment} Read the array size and elements. Use a set to track seen elements and build a new array without duplicates.`;
    }

    if (lowerTitle.includes('count unique elements in an array')) {
      return `${comment} Read the array size and elements. Use a set to count unique elements.`;
    }

    if (lowerTitle.includes('print only unique elements')) {
      return `${comment} Read the array size and elements. Use a set to track seen elements and print only the first occurrence of each.`;
    }

    if (lowerTitle.includes('count frequency of each element')) {
      return `${comment} Read the array size and elements. Use a dictionary to count the frequency of each element.`;
    }

    // Hard Problems
    if (lowerTitle.includes('remove duplicates using two pointers')) {
      return `${comment} Read the array size and elements. Use two pointers to skip duplicates in a sorted array.`;
    }

    if (lowerTitle.includes('segregate even and odd numbers')) {
      return `${comment} Read the array size and elements. Separate even and odd numbers, then combine them.`;
    }

    if (lowerTitle.includes('segregate 0s and 1s')) {
      return `${comment} Read the array size and elements. Separate 0s and 1s, then combine them.`;
    }

    if (lowerTitle.includes('find maximum subarray sum')) {
      return `${comment} Read the array size and elements. Use Kadane's algorithm to find the maximum subarray sum.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems
    if (lowerTitle.includes('read and print a 1d array')) {
      return `${comment} Read the size of the array, then the array elements. Print the elements space-separated.`;
    }

    if (lowerTitle.includes('read and print a 2d array')) {
      return `${comment} Read the number of rows and columns, then each row. Print the matrix row-wise.`;
    }

    if (lowerTitle.includes('find the size of a 1d array')) {
      return `${comment} Read the size of the array, then the array elements. Print the size (length) of the array.`;
    }

    if (lowerTitle.includes('read a matrix and print it row-wise')) {
      return `${comment} Read the matrix dimensions, then each row. Print the matrix row by row.`;
    }

    if (lowerTitle.includes('read a matrix and print it column-wise')) {
      return `${comment} Read the matrix dimensions, then each row. Print the matrix column by column.`;
    }

    if (lowerTitle.includes('traverse an array using a loop')) {
      return `${comment} Read the array size and elements. Use a for loop to print each element.`;
    }

    if (lowerTitle.includes('traverse an array in reverse order')) {
      return `${comment} Read the array size and elements. Use a loop to print elements from last to first.`;
    }

    if (lowerTitle.includes('print array elements at even indices')) {
      return `${comment} Read the array size and elements. Print elements at indices 0, 2, 4, etc.`;
    }

    if (lowerTitle.includes('print array elements at odd indices')) {
      return `${comment} Read the array size and elements. Print elements at indices 1, 3, 5, etc.`;
    }

    if (lowerTitle.includes('insert an element at a specific position in an array')) {
      return `${comment} Read the array, the element, and the position. Use array.splice() to insert the element at the specified index.`;
    }

    if (lowerTitle.includes('traverse a 2d array')) {
      return `${comment} Read the matrix dimensions and elements. Use nested loops to print each element.`;
    }

    // Medium Problems
    if (lowerTitle.includes('calculate the sum of array elements')) {
      return `${comment} Read the array size and elements. Use array.reduce() to calculate the total.`;
    }

    if (lowerTitle.includes('calculate the average of array elements')) {
      return `${comment} Read the array size and elements. Calculate the sum and divide by the number of elements.`;
    }

    if (lowerTitle.includes('find the sum of even elements')) {
      return `${comment} Read the array size and elements. Filter even elements and sum them.`;
    }

    if (lowerTitle.includes('find the sum of odd elements')) {
      return `${comment} Read the array size and elements. Filter odd elements and sum them.`;
    }

    if (lowerTitle.includes('find the sum of elements at even indices')) {
      return `${comment} Read the array size and elements. Sum elements at indices 0, 2, 4, etc.`;
    }

    if (lowerTitle.includes('reverse an array using an extra array')) {
      return `${comment} Read the array size and elements. Create a new array with elements in reverse order.`;
    }

    if (lowerTitle.includes('reverse an array in-place')) {
      return `${comment} Read the array size and elements. Use two pointers to swap elements from both ends until the middle is reached.`;
    }

    if (lowerTitle.includes('reverse a sub-part of an array')) {
      return `${comment} Read the array, start, and end indices. Use two pointers to reverse the sub-array in-place.`;
    }

    if (lowerTitle.includes('reverse array using two pointers')) {
      return `${comment} Read the array size and elements. Use two pointers to swap elements from both ends until the middle is reached.`;
    }

    if (lowerTitle.includes('move all zeros to the end of the array')) {
      return `${comment} Read the array size and elements. Move all non-zero elements to the front, then fill the rest with zeros.`;
    }

    if (lowerTitle.includes('maintain order while moving zeros')) {
      return `${comment} Read the array size and elements. Move all non-zero elements to the front, then fill the rest with zeros, preserving order.`;
    }

    if (lowerTitle.includes('count zeros and non-zeros in an array')) {
      return `${comment} Read the array size and elements. Count the number of zeros and non-zeros.`;
    }

    if (lowerTitle.includes('remove duplicates from a sorted array')) {
      return `${comment} Read the array size and elements. Traverse the array and skip duplicates.`;
    }

    if (lowerTitle.includes('remove duplicates from an unsorted array')) {
      return `${comment} Read the array size and elements. Use a Set to track seen elements and build a new array without duplicates.`;
    }

    if (lowerTitle.includes('count unique elements in an array')) {
      return `${comment} Read the array size and elements. Use a Set to count unique elements.`;
    }

    if (lowerTitle.includes('print only unique elements')) {
      return `${comment} Read the array size and elements. Use a Set to track seen elements and print only the first occurrence of each.`;
    }

    if (lowerTitle.includes('count frequency of each element')) {
      return `${comment} Read the array size and elements. Use an object to count the frequency of each element.`;
    }

    // Hard Problems
    if (lowerTitle.includes('remove duplicates using two pointers')) {
      return `${comment} Read the array size and elements. Use two pointers to skip duplicates in a sorted array.`;
    }

    if (lowerTitle.includes('segregate even and odd numbers')) {
      return `${comment} Read the array size and elements. Separate even and odd numbers, then combine them.`;
    }

    if (lowerTitle.includes('segregate 0s and 1s')) {
      return `${comment} Read the array size and elements. Separate 0s and 1s, then combine them.`;
    }

    if (lowerTitle.includes('find maximum subarray sum')) {
      return `${comment} Read the array size and elements. Use Kadane's algorithm to find the maximum subarray sum.`;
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
