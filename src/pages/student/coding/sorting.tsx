// =============================================
// Sorting Problems: Problem Details, Test Cases, and Code Hints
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
// 2. Problem Details
// =============================================

const getProblemDetails = (title: string): ProblemDetails => {
  const lowerTitle = title.toLowerCase();

  // Easy Problems - Bubble Sort
  if (lowerTitle.includes('sort an array using bubble sort')) {
    return {
      explanation: 'Implement Bubble Sort algorithm to sort an array in ascending order by repeatedly swapping adjacent elements if they are in wrong order.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '10 13 14 29 37'
    };
  }

  if (lowerTitle.includes('optimize bubble sort by stopping early')) {
    return {
      explanation: 'Implement optimized Bubble Sort that stops early if no swaps are made in a pass, indicating the array is already sorted.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '10 13 14 29 37'
    };
  }

  if (lowerTitle.includes('count number of swaps in bubble sort')) {
    return {
      explanation: 'Implement Bubble Sort and count the total number of swaps performed during the sorting process.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the number of swaps made during sorting.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '4'
    };
  }

  if (lowerTitle.includes('count number of passes in bubble sort')) {
    return {
      explanation: 'Implement Bubble Sort and count the number of complete passes made through the array during sorting.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the number of passes made during sorting.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('sort array in descending order using bubble sort')) {
    return {
      explanation: 'Modify Bubble Sort to sort the array in descending order by changing the comparison condition.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array in descending order, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '37 29 14 13 10'
    };
  }

  // Easy Problems - Selection Sort
  if (lowerTitle.includes('sort an array using selection sort')) {
    return {
      explanation: 'Implement Selection Sort by repeatedly finding the minimum element from unsorted part and putting it at the beginning.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '10 13 14 29 37'
    };
  }

  if (lowerTitle.includes('count number of swaps in selection sort')) {
    return {
      explanation: 'Implement Selection Sort and count the number of swaps performed during the sorting process.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the number of swaps made during sorting.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('find minimum element in each pass')) {
    return {
      explanation: 'Implement Selection Sort and print the minimum element found in each pass of the algorithm.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the minimum element found in each pass, one per line.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '10\n13\n14\n29'
    };
  }

  if (lowerTitle.includes('sort array in descending order using selection sort')) {
    return {
      explanation: 'Modify Selection Sort to sort the array in descending order by finding the maximum element in each pass.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array in descending order, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '37 29 14 13 10'
    };
  }

  // Easy Problems - Insertion Sort
  if (lowerTitle.includes('sort an array using insertion sort')) {
    return {
      explanation: 'Implement Insertion Sort by building the final sorted array one element at a time by inserting each new element into its proper position.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '10 13 14 29 37'
    };
  }

  if (lowerTitle.includes('count number of shifts in insertion sort')) {
    return {
      explanation: 'Implement Insertion Sort and count the number of shifts (element movements) performed during the sorting process.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the number of shifts made during sorting.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '6'
    };
  }

  if (lowerTitle.includes('sort nearly sorted array using insertion sort')) {
    return {
      explanation: 'Use Insertion Sort to sort an array that is already nearly sorted (each element is at most k positions away from its sorted position).',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers (nearly sorted).',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n10 13 14 29 12',
      sampleOutput: '10 12 13 14 29'
    };
  }

  if (lowerTitle.includes('sort array in descending order using insertion sort')) {
    return {
      explanation: 'Modify Insertion Sort to sort the array in descending order by changing the comparison condition.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array in descending order, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '37 29 14 13 10'
    };
  }

  // Easy Problems - Merge Sort
  if (lowerTitle.includes('sort an array using merge sort') || lowerTitle.includes('implement merge sort using recursion')) {
    return {
      explanation: 'Implement Merge Sort algorithm that divides the array into two halves, sorts them recursively, and then merges the two sorted halves.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '10 13 14 29 37'
    };
  }

  // Medium Problems - Counting Sort
  if (lowerTitle.includes('sort an array using counting sort')) {
    return {
      explanation: 'Implement Counting Sort for non-negative integers by counting the number of objects having distinct key values and using arithmetic to determine positions.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated non-negative integers.',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n4 2 2 8 3 3 1',
      sampleOutput: '1 2 2 3 3 4 8'
    };
  }

  if (lowerTitle.includes('sort array containing negative numbers using counting sort')) {
    return {
      explanation: 'Extend Counting Sort to handle negative numbers by finding the range of values and adjusting indices accordingly.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers (may include negatives).',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '8\n-5 3 2 -1 0 -4 1 2',
      sampleOutput: '-5 -4 -1 0 1 2 2 3'
    };
  }

  if (lowerTitle.includes('find frequency of elements using counting sort')) {
    return {
      explanation: 'Use Counting Sort approach to count frequencies of each element in the array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print each element followed by its frequency, one per line.',
      sampleInput: '5\n29 10 14 10 37',
      sampleOutput: '10 2\n14 1\n29 1\n37 1'
    };
  }

  if (lowerTitle.includes('sort characters of a string using counting sort')) {
    return {
      explanation: 'Implement Counting Sort to sort characters in a string based on their ASCII values.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print the sorted string.',
      sampleInput: 'geeksforgeeks',
      sampleOutput: 'eeeefggkkorss'
    };
  }

  // Medium Problems - Heap Sort
  if (lowerTitle.includes('implement heap sort')) {
    return {
      explanation: 'Implement Heap Sort by first building a max heap from the array and then repeatedly extracting the maximum element from the heap.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '10 13 14 29 37'
    };
  }

  if (lowerTitle.includes('build max heap from an array')) {
    return {
      explanation: 'Convert an array into a max heap where the value of each node is greater than or equal to the values of its children.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array representation of the max heap, space-separated.',
      sampleInput: '5\n4 10 3 5 1',
      sampleOutput: '10 5 3 1 4'
    };
  }

  if (lowerTitle.includes('build min heap from an array')) {
    return {
      explanation: 'Convert an array into a min heap where the value of each node is less than or equal to the values of its children.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the array representation of the min heap, space-separated.',
      sampleInput: '5\n4 10 3 5 1',
      sampleOutput: '1 3 4 10 5'
    };
  }

  if (lowerTitle.includes('sort array using heap sort')) {
    return {
      explanation: 'Implement Heap Sort by first building a max heap and then repeatedly extracting the maximum element.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array, space-separated.',
      sampleInput: '5\n29 10 14 37 13',
      sampleOutput: '10 13 14 29 37'
    };
  }

  if (lowerTitle.includes('find k largest elements using heap')) {
    return {
      explanation: 'Use a min heap to find the K largest elements in an array efficiently.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: k (number of largest elements to find).',
      outputFormat: 'Print the K largest elements in descending order, space-separated.',
      sampleInput: '6\n7 10 4 3 20 15\n3',
      sampleOutput: '20 15 10'
    };
  }

  if (lowerTitle.includes('demonstrate stable sorting')) {
    return {
      explanation: 'Implement a stable sorting algorithm (like Bubble Sort or Insertion Sort) and demonstrate that it maintains the relative order of equal elements.',
      inputFormat: 'First line: n (size of array). Second line: n pairs of (value, original_index) to track stability.',
      outputFormat: 'Print the sorted array showing that equal elements maintain their original order.',
      sampleInput: '5\n(29,0) (10,1) (14,2) (14,3) (37,4)',
      sampleOutput: '(10,1) (14,2) (14,3) (29,0) (37,4)'
    };
  }

  if (lowerTitle.includes('demonstrate unstable sorting')) {
    return {
      explanation: 'Implement an unstable sorting algorithm (like Selection Sort or Heap Sort) and demonstrate that it may change the relative order of equal elements.',
      inputFormat: 'First line: n (size of array). Second line: n pairs of (value, original_index) to track stability.',
      outputFormat: 'Print the sorted array showing that equal elements may not maintain their original order.',
      sampleInput: '5\n(29,0) (10,1) (14,2) (14,3) (37,4)',
      sampleOutput: '(10,1) (14,3) (14,2) (29,0) (37,4)'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('remove duplicates in-place from sorted array')) {
    return {
      explanation: 'Remove duplicates from a sorted array in-place and return the new length of the array without duplicates.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers.',
      outputFormat: 'First line: new length of array. Second line: array with duplicates removed, space-separated.',
      sampleInput: '5\n1 1 2 2 3',
      sampleOutput: '3\n1 2 3'
    };
  }

  if (lowerTitle.includes('sort array based on absolute difference')) {
    return {
      explanation: 'Sort an array based on the absolute difference between each element and a given value.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: x (value for absolute difference).',
      outputFormat: 'Print the sorted array based on absolute difference with x, space-separated.',
      sampleInput: '5\n10 5 3 9 2\n7',
      sampleOutput: '9 7 5 3 2'
    };
  }

  if (lowerTitle.includes('sort array of pairs based on second element')) {
    return {
      explanation: 'Sort an array of pairs based on the second element of each pair.',
      inputFormat: 'First line: n (number of pairs). Next n lines: two space-separated integers representing each pair.',
      outputFormat: 'Print the sorted pairs, one per line with elements space-separated.',
      sampleInput: '3\n5 10\n3 20\n7 5',
      sampleOutput: '7 5\n5 10\n3 20'
    };
  }

  if (lowerTitle.includes('sort strings based on length')) {
    return {
      explanation: 'Sort an array of strings based on their lengths in ascending order.',
      inputFormat: 'First line: n (number of strings). Next n lines: one string per line.',
      outputFormat: 'Print the sorted strings, one per line.',
      sampleInput: '3\ngeeksforgeeks\ngeeks\nforgeeks',
      sampleOutput: 'geeks\nforgeeks\ngeeksforgeeks'
    };
  }

  if (lowerTitle.includes('sort strings lexicographically')) {
    return {
      explanation: 'Sort an array of strings in lexicographical (dictionary) order.',
      inputFormat: 'First line: n (number of strings). Next n lines: one string per line.',
      outputFormat: 'Print the sorted strings, one per line.',
      sampleInput: '3\ngeeksforgeeks\ngeeks\nforgeeks',
      sampleOutput: 'forgeeks\ngeeks\ngeeksforgeeks'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this sorting problem by writing efficient code that passes all test cases.',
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

  // Bubble Sort Test Cases
  if (lowerTitle.includes('sort an array using bubble sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '10 13 14 29 37', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('optimize bubble sort by stopping early')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '10 13 14 29 37', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted (should stop early)' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('count number of swaps in bubble sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '5', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '0', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '10', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '0', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('count number of passes in bubble sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '3', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1', description: 'Already sorted (should stop after first pass)' },
      { input: '5\n5 4 3 2 1', expectedOutput: '4', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '1', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('sort array in descending order using bubble sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '37 29 14 13 10', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', description: 'Already ascending' },
      { input: '5\n5 4 3 2 1', expectedOutput: '5 4 3 2 1', description: 'Already descending' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  // Selection Sort Test Cases
  if (lowerTitle.includes('sort an array using selection sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '10 13 14 29 37', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('count number of swaps in selection sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '2', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '0', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '2', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '0', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('find minimum element in each pass')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '10\n13\n14\n29', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1\n2\n3\n4', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1\n2\n3\n4', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '', description: 'Single element (no passes needed)' }
    ];
  }

  if (lowerTitle.includes('sort array in descending order using selection sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '37 29 14 13 10', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', description: 'Already ascending' },
      { input: '5\n5 4 3 2 1', expectedOutput: '5 4 3 2 1', description: 'Already descending' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  // Insertion Sort Test Cases
  if (lowerTitle.includes('sort an array using insertion sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '10 13 14 29 37', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('count number of shifts in insertion sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '5', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '0', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '10', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '0', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('sort nearly sorted array using insertion sort')) {
    return [
      { input: '5\n10 13 14 29 12', expectedOutput: '10 12 13 14 29', description: 'Nearly sorted' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 3 4 2 1', expectedOutput: '1 2 3 4 5', description: 'Less sorted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('sort array in descending order using insertion sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '37 29 14 13 10', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', description: 'Already ascending' },
      { input: '5\n5 4 3 2 1', expectedOutput: '5 4 3 2 1', description: 'Already descending' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  // Merge Sort Test Cases
  if (lowerTitle.includes('sort an array using merge sort') || lowerTitle.includes('implement merge sort using recursion')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '10 13 14 29 37', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '8\n12 11 13 5 6 7 1 2', expectedOutput: '1 2 5 6 7 11 12 13', description: 'Larger random array' }
    ];
  }

  // Counting Sort Test Cases
  if (lowerTitle.includes('sort an array using counting sort')) {
    return [
      { input: '7\n4 2 2 8 3 3 1', expectedOutput: '1 2 2 3 3 4 8', description: 'Random array with duplicates' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('sort array containing negative numbers using counting sort')) {
    return [
      { input: '8\n-5 3 2 -1 0 -4 1 2', expectedOutput: '-5 -4 -1 0 1 2 2 3', description: 'Array with negatives' },
      { input: '5\n-2 -1 0 1 2', expectedOutput: '-2 -1 0 1 2', description: 'Already sorted with negatives' },
      { input: '5\n2 1 0 -1 -2', expectedOutput: '-2 -1 0 1 2', description: 'Reverse sorted with negatives' },
      { input: '1\n0', expectedOutput: '0', description: 'Single element (zero)' }
    ];
  }

  if (lowerTitle.includes('find frequency of elements using counting sort')) {
    return [
      { input: '5\n29 10 14 10 37', expectedOutput: '10 2\n14 1\n29 1\n37 1', description: 'Random array' },
      { input: '5\n1 1 2 2 3', expectedOutput: '1 2\n2 2\n3 1', description: 'Array with duplicates' },
      { input: '3\n5 5 5', expectedOutput: '5 3', description: 'All elements same' },
      { input: '1\n7', expectedOutput: '7 1', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('sort characters of a string using counting sort')) {
    return [
      { input: 'geeksforgeeks', expectedOutput: 'eeeefggkkorss', description: 'String with repeated characters' },
      { input: 'abcdef', expectedOutput: 'abcdef', description: 'Already sorted string' },
      { input: 'fedcba', expectedOutput: 'abcdef', description: 'Reverse sorted string' },
      { input: 'a', expectedOutput: 'a', description: 'Single character' }
    ];
  }

  // Heap Sort Test Cases
  if (lowerTitle.includes('implement heap sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '10 13 14 29 37', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '8\n12 11 13 5 6 7 1 2', expectedOutput: '1 2 5 6 7 11 12 13', description: 'Larger random array' }
    ];
  }

  if (lowerTitle.includes('build max heap from an array')) {
    return [
      { input: '5\n4 10 3 5 1', expectedOutput: '10 5 3 1 4', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '5 4 3 2 1', description: 'Already reverse sorted' },
      { input: '1\n7', expectedOutput: '7', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('build min heap from an array')) {
    return [
      { input: '5\n4 10 3 5 1', expectedOutput: '1 3 4 10 5', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 5 4', description: 'Reverse sorted' },
      { input: '1\n7', expectedOutput: '7', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('sort array using heap sort')) {
    return [
      { input: '5\n29 10 14 37 13', expectedOutput: '10 13 14 29 37', description: 'Random array' },
      { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' },
      { input: '5\n5 4 3 2 1', expectedOutput: '1 2 3 4 5', description: 'Reverse sorted' },
      { input: '8\n12 11 13 5 6 7 1 2', expectedOutput: '1 2 5 6 7 11 12 13', description: 'Larger random array' }
    ];
  }

  if (lowerTitle.includes('find k largest elements using heap')) {
    return [
      { input: '6\n7 10 4 3 20 15\n3', expectedOutput: '20 15 10', description: 'Find top 3 largest' },
      { input: '5\n1 2 3 4 5\n2', expectedOutput: '5 4', description: 'Find top 2 largest' },
      { input: '5\n5 4 3 2 1\n5', expectedOutput: '5 4 3 2 1', description: 'Find all elements' },
      { input: '3\n10 20 30\n1', expectedOutput: '30', description: 'Find top 1 largest' }
    ];
  }

  if (lowerTitle.includes('demonstrate stable sorting')) {
    return [
      { input: '5\n(29,0) (10,1) (14,2) (14,3) (37,4)', expectedOutput: '(10,1) (14,2) (14,3) (29,0) (37,4)', description: 'Maintains order of equal elements' },
      { input: '3\n(1,0) (1,1) (1,2)', expectedOutput: '(1,0) (1,1) (1,2)', description: 'All elements equal' },
      { input: '4\n(5,0) (3,1) (5,2) (1,3)', expectedOutput: '(1,3) (3,1) (5,0) (5,2)', description: 'Multiple duplicates' },
      { input: '1\n(7,0)', expectedOutput: '(7,0)', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('demonstrate unstable sorting')) {
    return [
      { input: '5\n(29,0) (10,1) (14,2) (14,3) (37,4)', expectedOutput: '(10,1) (14,3) (14,2) (29,0) (37,4)', description: 'Order of equal elements may change' },
      { input: '3\n(1,0) (1,1) (1,2)', expectedOutput: '(1,0) (1,1) (1,2)', description: 'All elements equal (order may vary)' },
      { input: '4\n(5,0) (3,1) (5,2) (1,3)', expectedOutput: '(1,3) (3,1) (5,2) (5,0)', description: 'Multiple duplicates (order may vary)' },
      { input: '1\n(7,0)', expectedOutput: '(7,0)', description: 'Single element' }
    ];
  }

  // Hard Problems Test Cases
  if (lowerTitle.includes('remove duplicates in-place from sorted array')) {
    return [
      { input: '5\n1 1 2 2 3', expectedOutput: '3\n1 2 3', description: 'Array with duplicates' },
      { input: '5\n1 2 3 4 5', expectedOutput: '5\n1 2 3 4 5', description: 'No duplicates' },
      { input: '3\n2 2 2', expectedOutput: '1\n2', description: 'All elements same' },
      { input: '1\n5', expectedOutput: '1\n5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('sort array based on absolute difference')) {
    return [
      { input: '5\n10 5 3 9 2\n7', expectedOutput: '5 9 10 3 2', description: 'Sort by absolute difference from 7' },
      { input: '4\n1 2 3 4\n5', expectedOutput: '4 3 2 1', description: 'All elements less than target' },
      { input: '4\n8 9 10 11\n5', expectedOutput: '9 8 11 10', description: 'All elements greater than target' },
      { input: '3\n5 5 5\n5', expectedOutput: '5 5 5', description: 'All elements equal to target' }
    ];
  }

  if (lowerTitle.includes('sort array of pairs based on second element')) {
    return [
     { input: '3\n5 10\n3 20\n7 5', expectedOutput: '7 5\n5 10\n3 20', description: 'Sort by second element ascending' },
     { input: '2\n1 5\n2 3', expectedOutput: '2 3\n1 5', description: 'Needs sorting by second element' },
     { input: '3\n1 10\n2 5\n3 10', expectedOutput: '2 5\n1 10\n3 10', description: 'Tie in second elements' },
     {input: '1\n5 10', expectedOutput: '5 10', description: 'Single pair' }
    ];
  }

  if (lowerTitle.includes('sort strings based on length')) {
    return [
      { input: '3\ngeeksforgeeks\ngeeks\nforgeeks', expectedOutput: 'geeks\nforgeeks\ngeeksforgeeks', description: 'Sort by length ascending' },
      { input: '2\na\nbb', expectedOutput: 'a\nbb', description: 'Already sorted by length' },
      { input: '3\naaa\nbb\nc', expectedOutput: 'c\nbb\naaa', description: 'Reverse sorted by length' },
      { input: '1\nhello', expectedOutput: 'hello', description: 'Single string' }
    ];
  }

  if (lowerTitle.includes('sort strings lexicographically')) {
    return [
      { input: '3\ngeeksforgeeks\ngeeks\nforgeeks', expectedOutput: 'forgeeks\ngeeks\ngeeksforgeeks', description: 'Lexicographical order' },
      { input: '3\naaa\nbbb\nccc', expectedOutput: 'aaa\nbbb\nccc', description: 'Already sorted' },
      { input: '3\nccc\nbbb\naaa', expectedOutput: 'aaa\nbbb\nccc', description: 'Reverse sorted' },
      { input: '1\nhello', expectedOutput: 'hello', description: 'Single string' }
    ];
  }

  // Default test cases
  return [
    { input: '5\n29 10 14 37 13', expectedOutput: '10 13 14 29 37', description: 'Sample bubble sort' },
    { input: '5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5', description: 'Already sorted' }
  ];
};

// =============================================
// 4. Code Hints - Clear instructions
// =============================================

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase();
  const comment = language === 'python' ? '#' : '//';

  if (language === 'python') {
    // Bubble Sort Hints
    if (lowerTitle.includes('sort an array using bubble sort')) {
      return `${comment} Use nested loops to repeatedly compare and swap adjacent elements if they are in wrong order.`;
    }

    if (lowerTitle.includes('optimize bubble sort by stopping early')) {
      return `${comment} Add a flag to detect if any swaps were made in a pass and stop if no swaps occur.`;
    }

    if (lowerTitle.includes('count number of swaps in bubble sort')) {
      return `${comment} Initialize a counter and increment it each time elements are swapped.`;
    }

    if (lowerTitle.includes('count number of passes in bubble sort')) {
      return `${comment} Count each complete outer loop iteration as one pass.`;
    }

    if (lowerTitle.includes('sort array in descending order using bubble sort')) {
      return `${comment} Modify the comparison to swap when current element is smaller than next element.`;
    }

    // Selection Sort Hints
    if (lowerTitle.includes('sort an array using selection sort')) {
      return `${comment} For each position, find the minimum element in the unsorted part and swap it with the current position.`;
    }

    if (lowerTitle.includes('count number of swaps in selection sort')) {
      return `${comment} Count each time the minimum element is swapped with the current position.`;
    }

    if (lowerTitle.includes('find minimum element in each pass')) {
      return `${comment} In each pass, track and print the minimum element found before swapping.`;
    }

    if (lowerTitle.includes('sort array in descending order using selection sort')) {
      return `${comment} Find the maximum element in each pass instead of the minimum.`;
    }

    // Insertion Sort Hints
    if (lowerTitle.includes('sort an array using insertion sort')) {
      return `${comment} Build the sorted array one element at a time by inserting each new element into its correct position.`;
    }

    if (lowerTitle.includes('count number of shifts in insertion sort')) {
      return `${comment} Count each time an element is moved to make space for the current element.`;
    }

    if (lowerTitle.includes('sort nearly sorted array using insertion sort')) {
      return `${comment} Insertion sort works well for nearly sorted arrays with few elements out of place.`;
    }

    if (lowerTitle.includes('sort array in descending order using insertion sort')) {
      return `${comment} Modify the insertion logic to place elements in descending order.`;
    }

    // Merge Sort Hints
    if (lowerTitle.includes('sort an array using merge sort') || lowerTitle.includes('implement merge sort using recursion')) {
      return `${comment} Divide the array into halves, recursively sort each half, then merge the sorted halves.`;
    }

    // Counting Sort Hints
    if (lowerTitle.includes('sort an array using counting sort')) {
      return `${comment} Count the frequency of each element, then place elements in order based on their counts.`;
    }

    if (lowerTitle.includes('sort array containing negative numbers using counting sort')) {
      return `${comment} Find the range of values including negatives, then adjust indices accordingly when counting.`;
    }

    if (lowerTitle.includes('find frequency of elements using counting sort')) {
      return `${comment} Use counting sort approach to count occurrences of each unique element.`;
    }

    if (lowerTitle.includes('sort characters of a string using counting sort')) {
      return `${comment} Count character frequencies, then build the sorted string from the counts.`;
    }

    // Heap Sort Hints
    if (lowerTitle.includes('implement heap sort')) {
      return `${comment} Build a max heap from the array, then repeatedly extract the maximum element.`;
    }

    if (lowerTitle.includes('build max heap from an array')) {
      return `${comment} Start from the last non-leaf node and heapify each node in reverse order.`;
    }

    if (lowerTitle.includes('build min heap from an array')) {
      return `${comment} Similar to max heap but ensure parent nodes are smaller than children.`;
    }

    if (lowerTitle.includes('sort array using heap sort')) {
      return `${comment} First build a max heap, then repeatedly swap root with last element and heapify.`;
    }

    if (lowerTitle.includes('find k largest elements using heap')) {
      return `${comment} Use a min heap of size k to keep track of the largest elements.`;
    }

    if (lowerTitle.includes('demonstrate stable sorting')) {
      return `${comment} Use an algorithm like insertion sort that maintains relative order of equal elements.`;
    }

    if (lowerTitle.includes('demonstrate unstable sorting')) {
      return `${comment} Use an algorithm like selection sort that may change relative order of equal elements.`;
    }

    // Hard Problems Hints
    if (lowerTitle.includes('remove duplicates in-place from sorted array')) {
      return `${comment} Use two pointers - one to track unique elements and another to iterate through the array.`;
    }

    if (lowerTitle.includes('sort array based on absolute difference')) {
      return `${comment} Sort using a custom comparator that compares absolute differences from the target value.`;
    }

    if (lowerTitle.includes('sort array of pairs based on second element')) {
      return `${comment} Use a custom sort key that extracts the second element of each pair.`;
    }

    if (lowerTitle.includes('sort strings based on length')) {
      return `${comment} Use the length of strings as the key for sorting.`;
    }

    if (lowerTitle.includes('sort strings lexicographically')) {
      return `${comment} Use the default string comparison which compares lexicographical order.`;
    }
  }

  if (language === 'javascript') {
    // Bubble Sort Hints
    if (lowerTitle.includes('sort an array using bubble sort')) {
      return `${comment} Use nested loops to compare and swap adjacent elements when they are out of order.`;
    }

    if (lowerTitle.includes('optimize bubble sort by stopping early')) {
      return `${comment} Add a flag variable to track if any swaps occurred in a pass.`;
    }

    if (lowerTitle.includes('count number of swaps in bubble sort')) {
      return `${comment} Initialize a counter and increment it with each swap operation.`;
    }

    if (lowerTitle.includes('count number of passes in bubble sort')) {
      return `${comment} Count each complete outer loop iteration as one pass.`;
    }

    if (lowerTitle.includes('sort array in descending order using bubble sort')) {
      return `${comment} Change the comparison to sort in descending order by swapping when current is less than next.`;
    }

    // Selection Sort Hints
    if (lowerTitle.includes('sort an array using selection sort')) {
      return `${comment} For each position, find the minimum element in the remaining array and swap it into place.`;
    }

    if (lowerTitle.includes('count number of swaps in selection sort')) {
      return `${comment} Count each swap operation when placing the minimum element in its correct position.`;
    }

    if (lowerTitle.includes('find minimum element in each pass')) {
      return `${comment} In each iteration, track and print the minimum element before swapping.`;
    }

    if (lowerTitle.includes('sort array in descending order using selection sort')) {
      return `${comment} Find and place the maximum element in each pass instead of the minimum.`;
    }

    // Insertion Sort Hints
    if (lowerTitle.includes('sort an array using insertion sort')) {
      return `${comment} Build the sorted array one element at a time by inserting each new element in its correct position.`;
    }

    if (lowerTitle.includes('count number of shifts in insertion sort')) {
      return `${comment} Count each time an element is shifted to make room for the current element.`;
    }

    if (lowerTitle.includes('sort nearly sorted array using insertion sort')) {
      return `${comment} Insertion sort is efficient for nearly sorted arrays with few out-of-place elements.`;
    }

    if (lowerTitle.includes('sort array in descending order using insertion sort')) {
      return `${comment} Modify the insertion logic to maintain elements in descending order.`;
    }

    // Merge Sort Hints
    if (lowerTitle.includes('sort an array using merge sort') || lowerTitle.includes('implement merge sort using recursion')) {
      return `${comment} Recursively divide the array into halves until single elements, then merge sorted halves.`;
    }

    // Counting Sort Hints
    if (lowerTitle.includes('sort an array using counting sort')) {
      return `${comment} Count frequencies of each element, then reconstruct the sorted array from counts.`;
    }

    if (lowerTitle.includes('sort array containing negative numbers using counting sort')) {
      return `${comment} Find the minimum value to adjust indices when counting negative numbers.`;
    }

    if (lowerTitle.includes('find frequency of elements using counting sort')) {
      return `${comment} Use counting sort approach to count occurrences of each unique element.`;
    }

    if (lowerTitle.includes('sort characters of a string using counting sort')) {
      return `${comment} Count character frequencies, then build the sorted string from the counts.`;
    }

    // Heap Sort Hints
    if (lowerTitle.includes('implement heap sort')) {
      return `${comment} Build a max heap, then repeatedly extract the maximum element and rebuild the heap.`;
    }

    if (lowerTitle.includes('build max heap from an array')) {
      return `${comment} Start from the last non-leaf node and heapify each node in reverse order.`;
    }

    if (lowerTitle.includes('build min heap from an array')) {
      return `${comment} Ensure each parent node is smaller than its children when heapifying.`;
    }

    if (lowerTitle.includes('sort array using heap sort')) {
      return `${comment} Build a max heap, then repeatedly swap the root with the last element and heapify.`;
    }

    if (lowerTitle.includes('find k largest elements using heap')) {
      return `${comment} Use a min heap of size k to efficiently track the largest elements.`;
    }

    if (lowerTitle.includes('demonstrate stable sorting')) {
      return `${comment} Use insertion sort which maintains the relative order of equal elements.`;
    }

    if (lowerTitle.includes('demonstrate unstable sorting')) {
      return `${comment} Use selection sort which may change the relative order of equal elements.`;
    }

    // Hard Problems Hints
    if (lowerTitle.includes('remove duplicates in-place from sorted array')) {
      return `${comment} Use two pointers - one to track the position for unique elements and another to iterate.`;
    }

    if (lowerTitle.includes('sort array based on absolute difference')) {
      return `${comment} Sort using a custom comparator that compares absolute differences from target value.`;
    }

    if (lowerTitle.includes('sort array of pairs based on second element')) {
      return `${comment} Sort using a comparator that compares the second element of each pair.`;
    }

    if (lowerTitle.includes('sort strings based on length')) {
      return `${comment} Compare strings based on their length property.`;
    }

    if (lowerTitle.includes('sort strings lexicographically')) {
      return `${comment} Use default string comparison which compares lexicographical order.`;
    }
  }

  // Default fallback
  return `${comment} Break the problem into smaller subproblems and implement the appropriate sorting algorithm.`;
};

export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};
