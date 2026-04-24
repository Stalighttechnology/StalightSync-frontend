// =============================================
// Heap Problems: Problem Details, Test Cases, and Code Hints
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
  if (lowerTitle.includes('demonstrate basic heap operations')) {
    return {
      explanation: 'Write a program to demonstrate basic heap operations: insert, delete, and peek.',
      inputFormat: 'First line: n (number of operations). Next n lines: operation (insert/delete/peek) and value (if applicable).',
      outputFormat: 'For each operation, print the result or the heap state.',
      sampleInput: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete',
      sampleOutput: 'Heap: 5 10 15\n5\nHeap: 10 15'
    };
  }

  if (lowerTitle.includes('represent a heap using array')) {
    return {
      explanation: 'Write a program to represent a heap using an array.',
      inputFormat: 'First line: n (number of elements). Next line: n space-separated integers.',
      outputFormat: 'Print the array representation of the heap.',
      sampleInput: '5\n10 5 15 3 7',
      sampleOutput: '[10, 5, 15, 3, 7]'
    };
  }

  if (lowerTitle.includes('find parent, left child, and right child of a heap node')) {
    return {
      explanation: 'Write a program to find the parent, left child, and right child indices of a given node in a heap.',
      inputFormat: 'First line: n (number of elements). Second line: index of the node.',
      outputFormat: 'Print parent, left child, and right child indices.',
      sampleInput: '10\n3',
      sampleOutput: 'Parent: 1\nLeft Child: 7\nRight Child: 8'
    };
  }

  if (lowerTitle.includes('check if an array represents a valid heap')) {
    return {
      explanation: 'Write a program to check if a given array represents a valid min or max heap.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print "Valid Min Heap", "Valid Max Heap", or "Not a valid heap".',
      sampleInput: '5\n3 5 7 10 15',
      sampleOutput: 'Valid Min Heap'
    };
  }

  if (lowerTitle.includes('implement min heap')) {
    return {
      explanation: 'Write a program to implement a min heap with basic operations.',
      inputFormat: 'First line: n (number of operations). Next n lines: operation (insert/delete/peek).',
      outputFormat: 'For each operation, print the result or the heap state.',
      sampleInput: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete',
      sampleOutput: 'Heap: 5 10 15\n5\nHeap: 10 15'
    };
  }

  if (lowerTitle.includes('implement max heap')) {
    return {
      explanation: 'Write a program to implement a max heap with basic operations.',
      inputFormat: 'First line: n (number of operations). Next n lines: operation (insert/delete/peek).',
      outputFormat: 'For each operation, print the result or the heap state.',
      sampleInput: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete',
      sampleOutput: 'Heap: 15 10 5\n15\nHeap: 10 5'
    };
  }

  if (lowerTitle.includes('insert element into min heap')) {
    return {
      explanation: 'Write a program to insert an element into a min heap and maintain the heap property.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers. Third line: element to insert.',
      outputFormat: 'Print the heap after insertion.',
      sampleInput: '5\n3 5 7 10 15\n2',
      sampleOutput: '2 5 3 10 15 7'
    };
  }

  if (lowerTitle.includes('insert element into max heap')) {
    return {
      explanation: 'Write a program to insert an element into a max heap and maintain the heap property.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers. Third line: element to insert.',
      outputFormat: 'Print the heap after insertion.',
      sampleInput: '5\n15 10 7 5 3\n20',
      sampleOutput: '20 10 15 5 3 7'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('delete root from min heap')) {
    return {
      explanation: 'Write a program to delete the root from a min heap and maintain the heap property.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print the heap after deletion.',
      sampleInput: '5\n3 5 7 10 15',
      sampleOutput: '5 10 7 15'
    };
  }

  if (lowerTitle.includes('delete root from max heap')) {
    return {
      explanation: 'Write a program to delete the root from a max heap and maintain the heap property.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print the heap after deletion.',
      sampleInput: '5\n15 10 7 5 3',
      sampleOutput: '10 5 7 3'
    };
  }

  if (lowerTitle.includes('implement heap using array')) {
    return {
      explanation: 'Write a program to implement a heap using a static array.',
      inputFormat: 'First line: n (number of operations). Next n lines: operation (insert/delete/peek) and value (if applicable).',
      outputFormat: 'For each operation, print the result or the heap state.',
      sampleInput: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete',
      sampleOutput: 'Heap: 5 10 15\n5\nHeap: 10 15'
    };
  }

  if (lowerTitle.includes('implement heap using dynamic array')) {
    return {
      explanation: 'Write a program to implement a heap using a dynamic array that can grow as needed.',
      inputFormat: 'First line: n (number of operations). Next n lines: operation (insert/delete/peek) and value (if applicable).',
      outputFormat: 'For each operation, print the result or the heap state.',
      sampleInput: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete',
      sampleOutput: 'Heap: 5 10 15\n5\nHeap: 10 15'
    };
  }

  if (lowerTitle.includes('build heap from an unsorted array')) {
    return {
      explanation: 'Write a program to build a heap from an unsorted array.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print the heap after building.',
      sampleInput: '5\n10 5 15 3 7',
      sampleOutput: '3 5 7 10 15'
    };
  }

  if (lowerTitle.includes('convert min heap to max heap')) {
    return {
      explanation: 'Write a program to convert a min heap to a max heap.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers representing a min heap.',
      outputFormat: 'Print the max heap.',
      sampleInput: '5\n3 5 7 10 15',
      sampleOutput: '15 10 7 5 3'
    };
  }

  if (lowerTitle.includes('convert max heap to min heap')) {
    return {
      explanation: 'Write a program to convert a max heap to a min heap.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers representing a max heap.',
      outputFormat: 'Print the min heap.',
      sampleInput: '5\n15 10 7 5 3',
      sampleOutput: '3 5 7 10 15'
    };
  }

  if (lowerTitle.includes('perform heapify operation')) {
    return {
      explanation: 'Write a program to perform heapify operation on an array.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print the heap after heapify.',
      sampleInput: '5\n10 5 15 3 7',
      sampleOutput: '3 5 7 10 15'
    };
  }

  if (lowerTitle.includes('perform heapify on a subtree')) {
    return {
      explanation: 'Write a program to perform heapify operation on a specific subtree of a heap.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers. Third line: index of the subtree root.',
      outputFormat: 'Print the heap after heapify.',
      sampleInput: '5\n10 5 15 3 7\n1',
      sampleOutput: '3 5 15 10 7'
    };
  }

  if (lowerTitle.includes('maintain heap property after insertion')) {
    return {
      explanation: 'Write a program to maintain heap property after inserting an element.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers. Third line: element to insert.',
      outputFormat: 'Print the heap after insertion and maintaining heap property.',
      sampleInput: '5\n3 5 7 10 15\n2',
      sampleOutput: '2 3 7 10 15 5'
    };
  }

  if (lowerTitle.includes('maintain heap property after deletion')) {
    return {
      explanation: 'Write a program to maintain heap property after deleting the root element.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print the heap after deletion and maintaining heap property.',
      sampleInput: '5\n3 5 7 10 15',
      sampleOutput: '5 10 7 15'
    };
  }

  if (lowerTitle.includes('sort an array using heap sort')) {
    return {
      explanation: 'Write a program to sort an array using heap sort algorithm.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array.',
      sampleInput: '5\n10 5 15 3 7',
      sampleOutput: '3 5 7 10 15'
    };
  }

  if (lowerTitle.includes('sort array in descending order using heap sort')) {
    return {
      explanation: 'Write a program to sort an array in descending order using heap sort algorithm.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print the sorted array in descending order.',
      sampleInput: '5\n10 5 15 3 7',
      sampleOutput: '15 10 7 5 3'
    };
  }

  if (lowerTitle.includes('time complexity of heap sort')) {
    return {
      explanation: 'Write a program to demonstrate the time complexity of heap sort by measuring execution time for different input sizes.',
      inputFormat: 'First line: n (number of test cases). Next n lines: size of array for each test case.',
      outputFormat: 'For each test case, print the execution time in milliseconds.',
      sampleInput: '3\n100\n1000\n10000',
      sampleOutput: '100: 0.5ms\n1000: 2.1ms\n10000: 18.7ms'
    };
  }

  if (lowerTitle.includes('find k largest elements in an array')) {
    return {
      explanation: 'Write a program to find the k largest elements in an array.',
      inputFormat: 'First line: n k (number of elements and k). Second line: n space-separated integers.',
      outputFormat: 'Print the k largest elements in descending order.',
      sampleInput: '5 3\n10 5 15 3 7',
      sampleOutput: '15 10 7'
    };
  }

  if (lowerTitle.includes('find k largest elements using min heap')) {
    return {
      explanation: 'Write a program to find the k largest elements in an array using a min heap.',
      inputFormat: 'First line: n k (number of elements and k). Second line: n space-separated integers.',
      outputFormat: 'Print the k largest elements in descending order.',
      sampleInput: '5 3\n10 5 15 3 7',
      sampleOutput: '15 10 7'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('find kth largest element in an array')) {
    return {
      explanation: 'Write a program to find the kth largest element in an array using a heap.',
      inputFormat: 'First line: n k (number of elements and k). Second line: n space-separated integers.',
      outputFormat: 'Print the kth largest element.',
      sampleInput: '5 2\n10 5 15 3 7',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('find k largest elements in a stream')) {
    return {
      explanation: 'Write a program to find the k largest elements in a stream of numbers.',
      inputFormat: 'First line: k. Second line: n (number of elements). Third line: n space-separated integers.',
      outputFormat: 'After each element, print the current k largest elements.',
      sampleInput: '3\n5\n10 5 15 3 7',
      sampleOutput: '[10]\n[10, 5]\n[15, 10, 5]\n[15, 10, 5]\n[15, 10, 7]'
    };
  }

  if (lowerTitle.includes('find k smallest elements in an array')) {
    return {
      explanation: 'Write a program to find the k smallest elements in an array.',
      inputFormat: 'First line: n k (number of elements and k). Second line: n space-separated integers.',
      outputFormat: 'Print the k smallest elements in ascending order.',
      sampleInput: '5 3\n10 5 15 3 7',
      sampleOutput: '3 5 7'
    };
  }

  if (lowerTitle.includes('find k smallest elements using max heap')) {
    return {
      explanation: 'Write a program to find the k smallest elements in an array using a max heap.',
      inputFormat: 'First line: n k (number of elements and k). Second line: n space-separated integers.',
      outputFormat: 'Print the k smallest elements in ascending order.',
      sampleInput: '5 3\n10 5 15 3 7',
      sampleOutput: '3 5 7'
    };
  }

  if (lowerTitle.includes('find kth smallest element in an array')) {
    return {
      explanation: 'Write a program to find the kth smallest element in an array using a heap.',
      inputFormat: 'First line: n k (number of elements and k). Second line: n space-separated integers.',
      outputFormat: 'Print the kth smallest element.',
      sampleInput: '5 2\n10 5 15 3 7',
      sampleOutput: '5'
    };
  }

  if (lowerTitle.includes('find k smallest elements in a stream')) {
    return {
      explanation: 'Write a program to find the k smallest elements in a stream of numbers.',
      inputFormat: 'First line: k. Second line: n (number of elements). Third line: n space-separated integers.',
      outputFormat: 'After each element, print the current k smallest elements.',
      sampleInput: '3\n5\n10 5 15 3 7',
      sampleOutput: '[10]\n[5, 10]\n[5, 10, 15]\n[3, 5, 10]\n[3, 5, 7]'
    };
  }

  if (lowerTitle.includes('implement priority queue using heap')) {
    return {
      explanation: 'Write a program to implement a priority queue using a heap.',
      inputFormat: 'First line: n (number of operations). Next n lines: operation (insert/delete/peek) and value (if applicable).',
      outputFormat: 'For each operation, print the result or the queue state.',
      sampleInput: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete',
      sampleOutput: 'Queue: 5 10 15\n5\nQueue: 10 15'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this heap problem by writing efficient code that passes all test cases.',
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
  if (lowerTitle.includes('demonstrate basic heap operations')) {
    return [
      { input: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete', expectedOutput: 'Heap: 5 10 15\n5\nHeap: 10 15', description: 'Basic heap operations' },
      { input: '3\ninsert 3\ninsert 1\ninsert 2', expectedOutput: 'Heap: 1 3 2', description: 'Insert operations only' }
    ];
  }

  if (lowerTitle.includes('represent a heap using array')) {
    return [
      { input: '5\n10 5 15 3 7', expectedOutput: '[10, 5, 15, 3, 7]', description: 'Basic array representation' },
      { input: '3\n1 2 3', expectedOutput: '[1, 2, 3]', description: 'Simple heap' }
    ];
  }

  if (lowerTitle.includes('find parent, left child, and right child of a heap node')) {
    return [
      { input: '10\n3', expectedOutput: 'Parent: 1\nLeft Child: 7\nRight Child: 8', description: 'Node at index 3' },
      { input: '5\n0', expectedOutput: 'Parent: -1\nLeft Child: 1\nRight Child: 2', description: 'Root node' }
    ];
  }

  if (lowerTitle.includes('check if an array represents a valid heap')) {
    return [
      { input: '5\n3 5 7 10 15', expectedOutput: 'Valid Min Heap', description: 'Valid min heap' },
      { input: '5\n15 10 7 5 3', expectedOutput: 'Valid Max Heap', description: 'Valid max heap' },
      { input: '5\n10 5 15 3 7', expectedOutput: 'Not a valid heap', description: 'Invalid heap' }
    ];
  }

  if (lowerTitle.includes('implement min heap')) {
    return [
      { input: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete', expectedOutput: 'Heap: 5 10 15\n5\nHeap: 10 15', description: 'Basic min heap operations' },
      { input: '3\ninsert 3\ninsert 1\ninsert 2', expectedOutput: 'Heap: 1 3 2', description: 'Insert operations only' }
    ];
  }

  if (lowerTitle.includes('implement max heap')) {
    return [
      { input: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete', expectedOutput: 'Heap: 15 10 5\n15\nHeap: 10 5', description: 'Basic max heap operations' },
      { input: '3\ninsert 1\ninsert 2\ninsert 3', expectedOutput: 'Heap: 3 2 1', description: 'Insert operations only' }
    ];
  }

  if (lowerTitle.includes('insert element into min heap')) {
    return [
      { input: '5\n3 5 7 10 15\n2', expectedOutput: '2 5 3 10 15 7', description: 'Insert into min heap' },
      { input: '3\n1 2 3\n0', expectedOutput: '0 2 3 1', description: 'Insert smallest element' }
    ];
  }

  if (lowerTitle.includes('insert element into max heap')) {
    return [
      { input: '5\n15 10 7 5 3\n20', expectedOutput: '20 10 15 5 3 7', description: 'Insert into max heap' },
      { input: '3\n1 2 3\n4', expectedOutput: '4 3 1 2', description: 'Insert largest element' }
    ];
  }

  // Medium Problems
  if (lowerTitle.includes('delete root from min heap')) {
    return [
      { input: '5\n3 5 7 10 15', expectedOutput: '5 10 7 15', description: 'Delete root from min heap' },
      { input: '3\n1 2 3', expectedOutput: '2 3', description: 'Delete from small heap' }
    ];
  }

  if (lowerTitle.includes('delete root from max heap')) {
    return [
      { input: '5\n15 10 7 5 3', expectedOutput: '10 5 7 3', description: 'Delete root from max heap' },
      { input: '3\n3 2 1', expectedOutput: '2 1', description: 'Delete from small heap' }
    ];
  }

  if (lowerTitle.includes('implement heap using array')) {
    return [
      { input: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete', expectedOutput: 'Heap: 5 10 15\n5\nHeap: 10 15', description: 'Basic heap operations' },
      { input: '3\ninsert 3\ninsert 1\ninsert 2', expectedOutput: 'Heap: 1 3 2', description: 'Insert operations only' }
    ];
  }

  if (lowerTitle.includes('implement heap using dynamic array')) {
    return [
      { input: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete', expectedOutput: 'Heap: 5 10 15\n5\nHeap: 10 15', description: 'Basic heap operations' },
      { input: '6\ninsert 1\ninsert 2\ninsert 3\ninsert 4\ninsert 5\ninsert 6', expectedOutput: 'Heap: 1 2 3 4 5 6', description: 'Multiple insertions' }
    ];
  }

  if (lowerTitle.includes('build heap from an unsorted array')) {
    return [
      { input: '5\n10 5 15 3 7', expectedOutput: '3 5 7 10 15', description: 'Build min heap' },
      { input: '5\n3 5 7 10 15', expectedOutput: '15 10 7 5 3', description: 'Build max heap' }
    ];
  }

  if (lowerTitle.includes('convert min heap to max heap')) {
    return [
      { input: '5\n3 5 7 10 15', expectedOutput: '15 10 7 5 3', description: 'Convert min to max heap' },
      { input: '3\n1 2 3', expectedOutput: '3 2 1', description: 'Small heap conversion' }
    ];
  }

  if (lowerTitle.includes('convert max heap to min heap')) {
    return [
      { input: '5\n15 10 7 5 3', expectedOutput: '3 5 7 10 15', description: 'Convert max to min heap' },
      { input: '3\n3 2 1', expectedOutput: '1 2 3', description: 'Small heap conversion' }
    ];
  }

  if (lowerTitle.includes('perform heapify operation')) {
    return [
      { input: '5\n10 5 15 3 7', expectedOutput: '3 5 7 10 15', description: 'Heapify to min heap' },
      { input: '5\n3 5 7 10 15', expectedOutput: '15 10 7 5 3', description: 'Heapify to max heap' }
    ];
  }

  if (lowerTitle.includes('perform heapify on a subtree')) {
    return [
      { input: '5\n10 5 15 3 7\n1', expectedOutput: '3 5 15 10 7', description: 'Heapify subtree at index 1' },
      { input: '5\n15 10 7 5 3\n0', expectedOutput: '15 10 7 5 3', description: 'Heapify root' }
    ];
  }

  if (lowerTitle.includes('maintain heap property after insertion')) {
    return [
      { input: '5\n3 5 7 10 15\n2', expectedOutput: '2 5 3 10 15 7', description: 'Insert and maintain min heap' },
      { input: '3\n1 2 3\n0', expectedOutput: '0 2 3 1', description: 'Insert smallest element' }
    ];
  }

  if (lowerTitle.includes('maintain heap property after deletion')) {
    return [
      { input: '5\n3 5 7 10 15', expectedOutput: '5 10 7 15', description: 'Delete root from min heap' },
      { input: '3\n1 2 3', expectedOutput: '2 3', description: 'Delete from small heap' }
    ];
  }

  if (lowerTitle.includes('sort an array using heap sort')) {
    return [
      { input: '5\n10 5 15 3 7', expectedOutput: '3 5 7 10 15', description: 'Heap sort ascending' },
      { input: '5\n3 5 7 10 15', expectedOutput: '3 5 7 10 15', description: 'Already sorted' }
    ];
  }

  if (lowerTitle.includes('sort array in descending order using heap sort')) {
    return [
      { input: '5\n10 5 15 3 7', expectedOutput: '15 10 7 5 3', description: 'Heap sort descending' },
      { input: '5\n15 10 7 5 3', expectedOutput: '15 10 7 5 3', description: 'Already sorted' }
    ];
  }

  if (lowerTitle.includes('time complexity of heap sort')) {
    return [
      { input: '3\n100\n1000\n10000', expectedOutput: '100: 0.5ms\n1000: 2.1ms\n10000: 18.7ms', description: 'Time complexity test' }
    ];
  }

  if (lowerTitle.includes('find k largest elements in an array')) {
    return [
      { input: '5 3\n10 5 15 3 7', expectedOutput: '15 10 7', description: 'Find 3 largest elements' },
      { input: '5 2\n1 2 3 4 5', expectedOutput: '5 4', description: 'Find 2 largest elements' }
    ];
  }

  if (lowerTitle.includes('find k largest elements using min heap')) {
    return [
      { input: '5 3\n10 5 15 3 7', expectedOutput: '15 10 7', description: 'Find 3 largest using min heap' },
      { input: '5 2\n1 2 3 4 5', expectedOutput: '5 4', description: 'Find 2 largest using min heap' }
    ];
  }

  // Hard Problems
  if (lowerTitle.includes('find kth largest element in an array')) {
    return [
      { input: '5 2\n10 5 15 3 7', expectedOutput: '10', description: 'Find 2nd largest element' },
      { input: '5 1\n1 2 3 4 5', expectedOutput: '5', description: 'Find largest element' }
    ];
  }

  if (lowerTitle.includes('find k largest elements in a stream')) {
    return [
      { input: '3\n5\n10 5 15 3 7', expectedOutput: '[10]\n[10, 5]\n[15, 10, 5]\n[15, 10, 5]\n[15, 10, 7]', description: 'Stream of 5 elements, k=3' },
      { input: '2\n4\n1 2 3 4', expectedOutput: '[1]\n[2, 1]\n[3, 2, 1]\n[4, 3, 2]', description: 'Stream of 4 elements, k=2' }
    ];
  }

  if (lowerTitle.includes('find k smallest elements in an array')) {
    return [
      { input: '5 3\n10 5 15 3 7', expectedOutput: '3 5 7', description: 'Find 3 smallest elements' },
      { input: '5 2\n1 2 3 4 5', expectedOutput: '1 2', description: 'Find 2 smallest elements' }
    ];
  }

  if (lowerTitle.includes('find k smallest elements using max heap')) {
    return [
      { input: '5 3\n10 5 15 3 7', expectedOutput: '3 5 7', description: 'Find 3 smallest using max heap' },
      { input: '5 2\n1 2 3 4 5', expectedOutput: '1 2', description: 'Find 2 smallest using max heap' }
    ];
  }

  if (lowerTitle.includes('find kth smallest element in an array')) {
    return [
      { input: '5 2\n10 5 15 3 7', expectedOutput: '5', description: 'Find 2nd smallest element' },
      { input: '5 1\n1 2 3 4 5', expectedOutput: '1', description: 'Find smallest element' }
    ];
  }

  if (lowerTitle.includes('find k smallest elements in a stream')) {
    return [
      { input: '3\n5\n10 5 15 3 7', expectedOutput: '[10]\n[5, 10]\n[5, 10, 15]\n[3, 5, 10]\n[3, 5, 7]', description: 'Stream of 5 elements, k=3' },
      { input: '2\n4\n1 2 3 4', expectedOutput: '[1]\n[1, 2]\n[1, 2, 3]\n[1, 2, 3]', description: 'Stream of 4 elements, k=2' }
    ];
  }

  if (lowerTitle.includes('implement priority queue using heap')) {
    return [
      { input: '5\ninsert 10\ninsert 5\ninsert 15\npeek\ndelete', expectedOutput: 'Queue: 5 10 15\n5\nQueue: 10 15', description: 'Basic priority queue operations' },
      { input: '3\ninsert 3\ninsert 1\ninsert 2', expectedOutput: 'Queue: 1 3 2', description: 'Insert operations only' }
    ];
  }

  // Default test cases
  return [
    { input: '5\n3 5 7 10 15', expectedOutput: 'Valid Min Heap', description: 'Sample input 1' },
    { input: '5\n15 10 7 5 3', expectedOutput: 'Valid Max Heap', description: 'Sample input 2' }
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
    if (lowerTitle.includes('demonstrate basic heap operations')) {
      return `${comment} Use the heapq module to push, pop, and peek elements in a min-heap.`;
    }

    if (lowerTitle.includes('represent a heap using array')) {
      return `${comment} A heap can be represented as an array where for any element at index i, its left child is at 2i+1 and right child at 2i+2.`;
    }

    if (lowerTitle.includes('find parent, left child, and right child of a heap node')) {
      return `${comment} For a node at index i, parent is at (i-1)//2, left child at 2i+1, and right child at 2i+2.`;
    }

    if (lowerTitle.includes('check if an array represents a valid heap')) {
      return `${comment} For a min-heap, every parent must be less than or equal to its children. For a max-heap, every parent must be greater than or equal to its children.`;
    }

    if (lowerTitle.includes('implement min heap')) {
      return `${comment} Use the heapq module to implement a min-heap with insert, delete, and peek operations.`;
    }

    if (lowerTitle.includes('implement max heap')) {
      return `${comment} Use the heapq module with negated values to simulate a max-heap.`;
    }

    if (lowerTitle.includes('insert element into min heap')) {
      return `${comment} Use heapq.heappush to insert an element into a min-heap.`;
    }

    if (lowerTitle.includes('insert element into max heap')) {
      return `${comment} Use heapq.heappush with negated values to insert an element into a max-heap.`;
    }

    // Medium Problems
    if (lowerTitle.includes('delete root from min heap')) {
      return `${comment} Use heapq.heappop to remove and return the smallest element from a min-heap.`;
    }

    if (lowerTitle.includes('delete root from max heap')) {
      return `${comment} Use heapq.heappop with negated values to remove and return the largest element from a max-heap.`;
    }

    if (lowerTitle.includes('implement heap using array')) {
      return `${comment} Implement a MinHeap class with insert, delete, and peek methods using an array.`;
    }

    if (lowerTitle.includes('implement heap using dynamic array')) {
      return `${comment} Use Python's list as a dynamic array to implement a min-heap with insert, delete, and peek operations.`;
    }

    if (lowerTitle.includes('build heap from an unsorted array')) {
      return `${comment} Use heapq.heapify to convert an unsorted array into a min-heap in-place.`;
    }

    if (lowerTitle.includes('convert min heap to max heap')) {
      return `${comment} Negate all elements in the min-heap to convert it to a max-heap.`;
    }

    if (lowerTitle.includes('convert max heap to min heap')) {
      return `${comment} Use heapq.heapify to convert a max-heap (represented as a list) into a min-heap.`;
    }

    if (lowerTitle.includes('perform heapify operation')) {
      return `${comment} Use heapq.heapify to transform an array into a min-heap.`;
    }

    if (lowerTitle.includes('perform heapify on a subtree')) {
      return `${comment} Implement a heapify function to maintain the heap property for a subtree rooted at a given index.`;
    }

    if (lowerTitle.includes('maintain heap property after insertion')) {
      return `${comment} After inserting an element, use heapq.heappush to maintain the heap property.`;
    }

    if (lowerTitle.includes('maintain heap property after deletion')) {
      return `${comment} After deleting the root, use heapq.heappop to maintain the heap property.`;
    }

    if (lowerTitle.includes('sort an array using heap sort')) {
      return `${comment} Use heapq.heapify to build a min-heap, then repeatedly extract the minimum element to sort the array.`;
    }

    if (lowerTitle.includes('sort array in descending order using heap sort')) {
      return `${comment} Use a max-heap (simulated with negated values) to sort the array in descending order.`;
    }

    if (lowerTitle.includes('time complexity of heap sort')) {
      return `${comment} Measure the time taken to sort arrays of increasing size using heap sort to observe O(n log n) complexity.`;
    }

    if (lowerTitle.includes('find k largest elements in an array')) {
      return `${comment} Use a min-heap of size k to keep track of the k largest elements in the array.`;
    }

    if (lowerTitle.includes('find k largest elements using min heap')) {
      return `${comment} Use a min-heap to efficiently find the k largest elements by maintaining only the top k elements.`;
    }

    // Hard Problems
    if (lowerTitle.includes('find kth largest element in an array')) {
      return `${comment} Use a min-heap of size k to find the kth largest element in the array.`;
    }

    if (lowerTitle.includes('find k largest elements in a stream')) {
      return `${comment} Use a min-heap of size k to dynamically track the k largest elements as the stream is processed.`;
    }

    if (lowerTitle.includes('find k smallest elements in an array')) {
      return `${comment} Use a max-heap of size k to find the k smallest elements in the array.`;
    }

    if (lowerTitle.includes('find k smallest elements using max heap')) {
      return `${comment} Use a max-heap to efficiently find the k smallest elements by maintaining only the bottom k elements.`;
    }

    if (lowerTitle.includes('find kth smallest element in an array')) {
      return `${comment} Use a max-heap of size k to find the kth smallest element in the array.`;
    }

    if (lowerTitle.includes('find k smallest elements in a stream')) {
      return `${comment} Use a max-heap of size k to dynamically track the k smallest elements as the stream is processed.`;
    }

    if (lowerTitle.includes('implement priority queue using heap')) {
      return `${comment} Implement a PriorityQueue class using a min-heap to support push, pop, and peek operations.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems
    if (lowerTitle.includes('demonstrate basic heap operations')) {
      return `${comment} Implement a MinHeap class with insert, delete, and peek methods.`;
    }

    if (lowerTitle.includes('represent a heap using array')) {
      return `${comment} A heap can be represented as an array where for any element at index i, its left child is at 2i+1 and right child at 2i+2.`;
    }

    if (lowerTitle.includes('find parent, left child, and right child of a heap node')) {
      return `${comment} For a node at index i, parent is at Math.floor((i-1)/2), left child at 2i+1, and right child at 2i+2.`;
    }

    if (lowerTitle.includes('check if an array represents a valid heap')) {
      return `${comment} For a min-heap, every parent must be less than or equal to its children. For a max-heap, every parent must be greater than or equal to its children.`;
    }

    if (lowerTitle.includes('implement min heap')) {
      return `${comment} Implement a MinHeap class with insert, delete, and peek methods using an array.`;
    }

    if (lowerTitle.includes('implement max heap')) {
      return `${comment} Implement a MaxHeap class with insert, delete, and peek methods using an array.`;
    }

    if (lowerTitle.includes('insert element into min heap')) {
      return `${comment} Implement a MinHeap class and use the insert method to add an element.`;
    }

    if (lowerTitle.includes('insert element into max heap')) {
      return `${comment} Implement a MaxHeap class and use the insert method to add an element.`;
    }

    // Medium Problems
    if (lowerTitle.includes('delete root from min heap')) {
      return `${comment} Implement a MinHeap class and use the delete method to remove the root.`;
    }

    if (lowerTitle.includes('delete root from max heap')) {
      return `${comment} Implement a MaxHeap class and use the delete method to remove the root.`;
    }

    if (lowerTitle.includes('implement heap using array')) {
      return `${comment} Implement a MinHeap class with insert, delete, and peek methods using an array.`;
    }

    if (lowerTitle.includes('implement heap using dynamic array')) {
      return `${comment} Implement a MinHeap class with insert, delete, and peek methods using a dynamic array.`;
    }

    if (lowerTitle.includes('build heap from an unsorted array')) {
      return `${comment} Implement a MinHeap class with a buildHeap method to convert an unsorted array into a min-heap.`;
    }

    if (lowerTitle.includes('convert min heap to max heap')) {
      return `${comment} Sort the array in descending order to simulate a max-heap.`;
    }

    if (lowerTitle.includes('convert max heap to min heap')) {
      return `${comment} Sort the array in ascending order to simulate a min-heap.`;
    }

    if (lowerTitle.includes('perform heapify operation')) {
      return `${comment} Implement a MinHeap class with a heapify method to maintain the heap property.`;
    }

    if (lowerTitle.includes('perform heapify on a subtree')) {
      return `${comment} Implement a heapify function to maintain the heap property for a subtree rooted at a given index.`;
    }

    if (lowerTitle.includes('maintain heap property after insertion')) {
      return `${comment} Implement a MinHeap class and use the insert method to maintain the heap property.`;
    }

    if (lowerTitle.includes('maintain heap property after deletion')) {
      return `${comment} Implement a MinHeap class and use the delete method to maintain the heap property.`;
    }

    if (lowerTitle.includes('sort an array using heap sort')) {
      return `${comment} Implement heap sort by building a max-heap and repeatedly extracting the maximum element.`;
    }

    if (lowerTitle.includes('sort array in descending order using heap sort')) {
      return `${comment} Implement heap sort using a min-heap to sort the array in descending order.`;
    }

    if (lowerTitle.includes('time complexity of heap sort')) {
      return `${comment} Measure the time taken to sort arrays of increasing size using heap sort to observe O(n log n) complexity.`;
    }

    if (lowerTitle.includes('find k largest elements in an array')) {
      return `${comment} Sort the array in ascending order and take the last k elements.`;
    }

    if (lowerTitle.includes('find k largest elements using min heap')) {
      return `${comment} Implement a MinHeap class to efficiently find the k largest elements by maintaining only the top k elements.`;
    }

    // Hard Problems
    if (lowerTitle.includes('find kth largest element in an array')) {
      return `${comment} Implement a MinHeap class to find the kth largest element by maintaining a heap of size k.`;
    }

    if (lowerTitle.includes('find k largest elements in a stream')) {
      return `${comment} Implement a MinHeap class to dynamically track the k largest elements as the stream is processed.`;
    }

    if (lowerTitle.includes('find k smallest elements in an array')) {
      return `${comment} Sort the array in ascending order and take the first k elements.`;
    }

    if (lowerTitle.includes('find k smallest elements using max heap')) {
      return `${comment} Implement a MaxHeap class to efficiently find the k smallest elements by maintaining only the bottom k elements.`;
    }

    if (lowerTitle.includes('find kth smallest element in an array')) {
      return `${comment} Implement a MaxHeap class to find the kth smallest element by maintaining a heap of size k.`;
    }

    if (lowerTitle.includes('find k smallest elements in a stream')) {
      return `${comment} Implement a MaxHeap class to dynamically track the k smallest elements as the stream is processed.`;
    }

    if (lowerTitle.includes('implement priority queue using heap')) {
      return `${comment} Implement a PriorityQueue class using a min-heap to support push, pop, and peek operations.`;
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
