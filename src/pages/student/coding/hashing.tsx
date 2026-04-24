// =============================================
// Hashing Problems: Problem Details, Test Cases, and Code Hints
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

interface Problem {
  id: number;
  title: string;
  difficulty: string;
  solved: boolean;
}

// =============================================
// 1. Problem List
// =============================================

const getProblemList = (): Problem[] => {
  return [
    { id: 1, title: 'Write a program to demonstrate hashing using key-value pairs.', difficulty: 'Easy', solved: false },
    { id: 2, title: 'Write a program to store and retrieve elements using hashing.', difficulty: 'Easy', solved: false },
    { id: 3, title: 'Write a program to handle collisions using chaining.', difficulty: 'Easy', solved: false },
    { id: 4, title: 'Write a program to handle collisions using open addressing.', difficulty: 'Easy', solved: false },
    { id: 5, title: 'Write a program to implement simple hash table.', difficulty: 'Easy', solved: false },
    { id: 6, title: 'Write a program to count frequency of elements in an array using hashing.', difficulty: 'Easy', solved: false },
    { id: 7, title: 'Write a program to count frequency of characters in a string using hashing.', difficulty: 'Easy', solved: false },
    { id: 8, title: 'Write a program to find element with maximum frequency.', difficulty: 'Medium', solved: false },
    { id: 9, title: 'Write a program to find element with minimum frequency.', difficulty: 'Medium', solved: false },
    { id: 10, title: 'Write a program to print elements sorted by frequency.', difficulty: 'Medium', solved: false },
    { id: 11, title: 'Write a program to find duplicate elements in an array using hashing.', difficulty: 'Medium', solved: false },
    { id: 12, title: 'Write a program to find duplicate characters in a string.', difficulty: 'Medium', solved: false },
    { id: 13, title: 'Write a program to count number of duplicate elements.', difficulty: 'Medium', solved: false },
    { id: 14, title: 'Write a program to check if an array contains duplicates.', difficulty: 'Medium', solved: false },
    { id: 15, title: 'Write a program to find first non-repeating element in an array.', difficulty: 'Medium', solved: false },
    { id: 16, title: 'Write a program to find first non-repeating character in a string.', difficulty: 'Medium', solved: false },
    { id: 17, title: 'Write a program to find all non-repeating elements.', difficulty: 'Medium', solved: false },
    { id: 18, title: 'Write a program to find index of first non-repeating element.', difficulty: 'Medium', solved: false },
    { id: 19, title: 'Write a program to check if there exists a pair with given sum.', difficulty: 'Medium', solved: false },
    { id: 20, title: 'Write a program to find indices of two numbers with given sum.', difficulty: 'Medium', solved: false },
    { id: 21, title: 'Write a program to find all pairs with given sum.', difficulty: 'Medium', solved: false },
    { id: 22, title: 'Write a program to solve Two Sum using hashing.', difficulty: 'Medium', solved: false },
    { id: 23, title: 'Two Sum with Duplicates', difficulty: 'Medium', solved: false },
    { id: 24, title: 'Write a program to find subarray with sum equal to K.', difficulty: 'Medium', solved: false },
    { id: 25, title: 'Write a program to count number of subarrays with sum equal to K.', difficulty: 'Medium', solved: false },
    { id: 26, title: 'Find Subarrays with Sum K', difficulty: 'Medium', solved: false },
    { id: 27, title: 'Subarray with Given Sum', difficulty: 'Medium', solved: false },
    { id: 28, title: 'Write a program to find longest subarray with given sum.', difficulty: 'Hard', solved: false },
    { id: 29, title: 'Write a program to find length of longest subarray with sum K.', difficulty: 'Hard', solved: false },
    { id: 30, title: 'Write a program to print longest subarray with given sum.', difficulty: 'Hard', solved: false }
  ];
};

// =============================================
// 2. Problem Details
// =============================================

const getProblemDetails = (title: string): ProblemDetails => {
  const lowerTitle = title.toLowerCase();

  // Easy Problems
  if (lowerTitle.includes('demonstrate hashing using key-value pairs')) {
    return {
      explanation: 'Implement a simple hash table that stores key-value pairs and demonstrates basic insertion and retrieval operations.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (insert/get) followed by key and value if applicable.',
      outputFormat: 'For each get operation, print the value or "Not Found" if key doesn\'t exist.',
      sampleInput: '4\ninsert apple 10\ninsert banana 20\nget apple\nget orange',
      sampleOutput: '10\nNot Found'
    };
  }

  if (lowerTitle.includes('store and retrieve elements using hashing')) {
    return {
      explanation: 'Implement a hash table that can store elements with keys and retrieve them efficiently using hashing.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (put/get) followed by key and value if applicable.',
      outputFormat: 'For each get operation, print the value or "Not Found".',
      sampleInput: '5\nput 1 10\nput 2 20\nget 1\nget 3\nput 3 30',
      sampleOutput: '10\nNot Found'
    };
  }

  if (lowerTitle.includes('handle collisions using chaining')) {
    return {
      explanation: 'Implement a hash table that handles collisions by storing multiple items in the same bucket using linked lists (chaining).',
      inputFormat: 'First line: size of hash table. Second line: n (number of operations). Next n lines: each line contains an operation (insert/search) followed by key and value if applicable.',
      outputFormat: 'For each search operation, print the value or "Not Found".',
      sampleInput: '5\n6\ninsert 1 10\ninsert 6 20\nsearch 1\nsearch 6\ninsert 11 30\nsearch 11',
      sampleOutput: '10\n20\n30'
    };
  }

  if (lowerTitle.includes('handle collisions using open addressing')) {
    return {
      explanation: 'Implement a hash table that handles collisions by finding the next available slot using linear probing (open addressing).',
      inputFormat: 'First line: size of hash table. Second line: n (number of operations). Next n lines: each line contains an operation (insert/search) followed by key and value if applicable.',
      outputFormat: 'For each search operation, print the value or "Not Found".',
      sampleInput: '5\n6\ninsert 1 10\ninsert 6 20\nsearch 1\nsearch 6\ninsert 11 30\nsearch 11',
      sampleOutput: '10\n20\n30'
    };
  }

  if (lowerTitle.includes('implement simple hash table')) {
    return {
      explanation: 'Implement a basic hash table with insert, search, and delete operations using a simple hash function.',
      inputFormat: 'First line: size of hash table. Second line: n (number of operations). Next n lines: each line contains an operation (insert/search/delete) followed by key and value if applicable.',
      outputFormat: 'For each search operation, print the value or "Not Found". For delete, print "Deleted" or "Not Found".',
      sampleInput: '5\n6\ninsert 1 10\ninsert 2 20\nsearch 1\ndelete 2\nsearch 2\ninsert 3 30',
      sampleOutput: '10\nDeleted\nNot Found'
    };
  }

  if (lowerTitle.includes('count frequency of elements in an array using hashing')) {
    return {
      explanation: 'Use a hash table to count the frequency of each element in an array efficiently.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print each element followed by its frequency, one per line, sorted by element value.',
      sampleInput: '6\n10 20 10 30 20 10',
      sampleOutput: '10 3\n20 2\n30 1'
    };
  }

  if (lowerTitle.includes('count frequency of characters in a string using hashing')) {
    return {
      explanation: 'Use a hash table to count the frequency of each character in a string efficiently.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print each character followed by its frequency, one per line, sorted by character.',
      sampleInput: 'geeksforgeeks',
      sampleOutput: 'e 4\ng 2\nk 2\nr 1\ns 2\nf 1\no 1'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('find element with maximum frequency')) {
    return {
      explanation: 'Find the element with the highest frequency in an array using hashing to count frequencies.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the element with maximum frequency. If multiple elements have the same maximum frequency, print the first one encountered.',
      sampleInput: '6\n10 20 10 30 20 10',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('find element with minimum frequency')) {
    return {
      explanation: 'Find the element with the lowest frequency in an array using hashing to count frequencies.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the element with minimum frequency. If multiple elements have the same minimum frequency, print the first one encountered.',
      sampleInput: '6\n10 20 10 30 20 10',
      sampleOutput: '30'
    };
  }

  if (lowerTitle.includes('print elements sorted by frequency')) {
    return {
      explanation: 'Print all elements in an array sorted by their frequency in descending order using hashing to count frequencies.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print elements sorted by frequency (descending) and then by value (ascending), space-separated.',
      sampleInput: '6\n10 20 10 30 20 10',
      sampleOutput: '10 10 10 20 20 30'
    };
  }

  if (lowerTitle.includes('find duplicate elements in an array using hashing')) {
    return {
      explanation: 'Find all duplicate elements in an array using hashing to track seen elements.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print all duplicate elements in the order they are first duplicated, space-separated. If no duplicates, print "No duplicates".',
      sampleInput: '6\n10 20 10 30 20 10',
      sampleOutput: '10 20'
    };
  }

  if (lowerTitle.includes('find duplicate characters in a string')) {
    return {
      explanation: 'Find all duplicate characters in a string using hashing to track character counts.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print all duplicate characters in the order they first appear, space-separated. If no duplicates, print "No duplicates".',
      sampleInput: 'geeksforgeeks',
      sampleOutput: 'e g k s'
    };
  }

  if (lowerTitle.includes('count number of duplicate elements')) {
    return {
      explanation: 'Count the total number of duplicate elements in an array using hashing.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the count of duplicate elements (each duplicate pair counts as one).',
      sampleInput: '6\n10 20 10 30 20 10',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('check if an array contains duplicates')) {
    return {
      explanation: 'Check if an array contains any duplicate elements using hashing for efficient lookup.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print "Yes" if duplicates exist, otherwise print "No".',
      sampleInput: '6\n10 20 10 30 20 10',
      sampleOutput: 'Yes'
    };
  }

  if (lowerTitle.includes('find first non-repeating element in an array')) {
    return {
      explanation: 'Find the first element in an array that doesn\'t repeat using hashing to track frequencies and first occurrences.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the first non-repeating element or "None" if all elements repeat.',
      sampleInput: '6\n10 20 10 30 20 40',
      sampleOutput: '30'
    };
  }

  if (lowerTitle.includes('find first non-repeating character in a string')) {
    return {
      explanation: 'Find the first character in a string that doesn\'t repeat using hashing to track frequencies and first occurrences.',
      inputFormat: 'First line: a string.',
      outputFormat: 'Print the first non-repeating character or "None" if all characters repeat.',
      sampleInput: 'geeksforgeeks',
      sampleOutput: 'f'
    };
  }

  if (lowerTitle.includes('find all non-repeating elements')) {
    return {
      explanation: 'Find all elements in an array that appear exactly once using hashing to count frequencies.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print all non-repeating elements in the order they appear, space-separated. If none, print "None".',
      sampleInput: '6\n10 20 10 30 20 40',
      sampleOutput: '30 40'
    };
  }

  if (lowerTitle.includes('find index of first non-repeating element')) {
    return {
      explanation: 'Find the index of the first element in an array that doesn\'t repeat using hashing to track frequencies and first occurrences.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the index (0-based) of the first non-repeating element or -1 if all elements repeat.',
      sampleInput: '6\n10 20 10 30 20 40',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('check if there exists a pair with given sum')) {
    return {
      explanation: 'Check if there exists any pair of elements in an array that sum to a given value using hashing for efficient lookup.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum.',
      outputFormat: 'Print "Yes" if such a pair exists, otherwise print "No".',
      sampleInput: '5\n10 20 30 40 50\n50',
      sampleOutput: 'Yes'
    };
  }

  if (lowerTitle.includes('find indices of two numbers with given sum')) {
    return {
      explanation: 'Find the indices of two elements in an array that sum to a given value using hashing to store complements.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum.',
      outputFormat: 'Print the indices (0-based) of the two elements, space-separated. If multiple pairs exist, print the first one found.',
      sampleInput: '5\n10 20 30 40 50\n50',
      sampleOutput: '0 3'
    };
  }

  if (lowerTitle.includes('find all pairs with given sum')) {
    return {
      explanation: 'Find all unique pairs of elements in an array that sum to a given value using hashing to track seen elements.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum.',
      outputFormat: 'Print all unique pairs (smaller index first), one pair per line with indices space-separated. If no pairs, print "No pairs".',
      sampleInput: '5\n10 20 30 40 50\n50',
      sampleOutput: '0 3\n1 2'
    };
  }

  if (lowerTitle.includes('solve two sum using hashing')) {
    return {
      explanation: 'Given an array of integers and a target sum, find all unique pairs that sum to the target using hashing for efficient lookup.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum.',
      outputFormat: 'Print all unique pairs (sorted in ascending order), one pair per line with values space-separated. If no pairs, print "No pairs".',
      sampleInput: '5\n10 20 30 40 50\n50',
      sampleOutput: '10 40\n20 30'
    };
  }

  if (lowerTitle.includes('two sum with duplicates')) {
    return {
      explanation: 'Given an array that may contain duplicates, find all unique pairs that sum to a target value using hashing while avoiding duplicate pairs in the result.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum.',
      outputFormat: 'Print all unique pairs (sorted in ascending order), one pair per line with values space-separated. If no pairs, print "No pairs".',
      sampleInput: '6\n10 20 10 30 20 40\n50',
      sampleOutput: '10 40\n20 30'
    };
  }

  if (lowerTitle.includes('find subarray with sum equal to k')) {
    return {
      explanation: 'Find a contiguous subarray that sums to a given value K using hashing to store prefix sums.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum K.',
      outputFormat: 'Print the start and end indices (0-based) of the subarray, space-separated. If no subarray exists, print "No subarray".',
      sampleInput: '5\n10 2 -2 -20 10\n-10',
      sampleOutput: '0 3'
    };
  }

  if (lowerTitle.includes('count number of subarrays with sum equal to k')) {
    return {
      explanation: 'Count the number of contiguous subarrays that sum to a given value K using hashing to store prefix sum frequencies.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum K.',
      outputFormat: 'Print the count of subarrays that sum to K.',
      sampleInput: '5\n10 2 -2 -20 10\n-10',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('find subarrays with sum k')) {
    return {
      explanation: 'Find all contiguous subarrays that sum to a given value K using hashing to store prefix sums.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum K.',
      outputFormat: 'Print all subarrays (start and end indices, 0-based), one per line. If no subarrays exist, print "No subarrays".',
      sampleInput: '5\n10 2 -2 -20 10\n-10',
      sampleOutput: '0 3\n2 3\n4 4'
    };
  }

  if (lowerTitle.includes('subarray with given sum')) {
    return {
      explanation: 'Find a contiguous subarray that sums to a given value using hashing to store prefix sums.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum.',
      outputFormat: 'Print the start and end indices (0-based) of the subarray, space-separated. If no subarray exists, print "No subarray".',
      sampleInput: '5\n1 4 20 3 10\n33',
      sampleOutput: '2 4'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('find longest subarray with given sum')) {
    return {
      explanation: 'Find the longest contiguous subarray that sums to a given value using hashing to store prefix sums and their indices.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum.',
      outputFormat: 'Print the start and end indices (0-based) of the longest subarray. If no subarray exists, print "No subarray".',
      sampleInput: '8\n10 5 2 7 1 9 4 3\n15',
      sampleOutput: '0 4'
    };
  }

  if (lowerTitle.includes('find length of longest subarray with sum k')) {
    return {
      explanation: 'Find the length of the longest contiguous subarray that sums to a given value K using hashing to store prefix sums.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum K.',
      outputFormat: 'Print the length of the longest subarray that sums to K. If no subarray exists, print 0.',
      sampleInput: '8\n10 5 2 7 1 9 4 3\n15',
      sampleOutput: '5'
    };
  }

  if (lowerTitle.includes('print longest subarray with given sum')) {
    return {
      explanation: 'Find and print the longest contiguous subarray that sums to a given value using hashing to store prefix sums.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target sum.',
      outputFormat: 'Print the elements of the longest subarray, space-separated. If no subarray exists, print "No subarray".',
      sampleInput: '8\n10 5 2 7 1 9 4 3\n15',
      sampleOutput: '10 5 2 7 1'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this hashing problem by writing efficient code that passes all test cases.',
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

  // Easy Problems Test Cases
  if (lowerTitle.includes('demonstrate hashing using key-value pairs')) {
    return [
      { input: '4\ninsert apple 10\ninsert banana 20\nget apple\nget orange', expectedOutput: '10\nNot Found', description: 'Basic insert and get operations' },
      { input: '2\ninsert x 100\nget x', expectedOutput: '100', description: 'Single insert and get' },
      { input: '3\ninsert a 1\ninsert b 2\nget c', expectedOutput: 'Not Found', description: 'Get non-existent key' }
    ];
  }

  if (lowerTitle.includes('store and retrieve elements using hashing')) {
    return [
      { input: '5\nput 1 10\nput 2 20\nget 1\nget 3\nput 3 30', expectedOutput: '10\nNot Found', description: 'Basic put and get operations' },
      { input: '2\nput x 100\nget x', expectedOutput: '100', description: 'Single put and get' },
      { input: '4\nput a 1\nput b 2\nput a 3\nget a', expectedOutput: '3', description: 'Overwrite existing key' }
    ];
  }

  if (lowerTitle.includes('handle collisions using chaining')) {
    return [
      { input: '5\n6\ninsert 1 10\ninsert 6 20\nsearch 1\nsearch 6\ninsert 11 30\nsearch 11', expectedOutput: '10\n20\n30', description: 'Collisions handled by chaining' },
      { input: '3\n3\ninsert 1 10\ninsert 4 20\nsearch 1', expectedOutput: '10', description: 'No collisions' },
      { input: '2\n3\ninsert 1 10\nsearch 2', expectedOutput: 'Not Found', description: 'Search for non-existent key' }
    ];
  }

  if (lowerTitle.includes('handle collisions using open addressing')) {
    return [
      { input: '5\n6\ninsert 1 10\ninsert 6 20\nsearch 1\nsearch 6\ninsert 11 30\nsearch 11', expectedOutput: '10\n20\n30', description: 'Collisions handled by open addressing' },
      { input: '3\n3\ninsert 1 10\ninsert 2 20\nsearch 1', expectedOutput: '10', description: 'No collisions' },
      { input: '2\n2\ninsert 1 10\nsearch 2', expectedOutput: 'Not Found', description: 'Search for non-existent key' }
    ];
  }

  if (lowerTitle.includes('implement simple hash table')) {
    return [
      { input: '5\n6\ninsert 1 10\ninsert 2 20\nsearch 1\ndelete 2\nsearch 2\ninsert 3 30', expectedOutput: '10\nDeleted\nNot Found', description: 'Basic operations with collision handling' },
      { input: '3\n3\ninsert 1 10\nsearch 1\ndelete 1', expectedOutput: '10\nDeleted', description: 'Single element operations' },
      { input: '2\n2\ninsert 1 10\ndelete 2', expectedOutput: 'Not Found', description: 'Delete non-existent key' }
    ];
  }

  if (lowerTitle.includes('count frequency of elements in an array using hashing')) {
    return [
      { input: '6\n10 20 10 30 20 10', expectedOutput: '10 3\n20 2\n30 1', description: 'Array with duplicates' },
      { input: '3\n1 2 3', expectedOutput: '1 1\n2 1\n3 1', description: 'All unique elements' },
      { input: '5\n5 5 5 5 5', expectedOutput: '5 5', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('count frequency of characters in a string using hashing')) {
    return [
      { input: 'geeksforgeeks', expectedOutput: 'e 4\ng 2\nk 2\nr 1\ns 2\nf 1\no 1', description: 'String with repeated characters' },
      { input: 'abcdef', expectedOutput: 'a 1\nb 1\nc 1\nd 1\ne 1\nf 1', description: 'All unique characters' },
      { input: 'aaaaa', expectedOutput: 'a 5', description: 'All characters same' }
    ];
  }

  // Medium Problems Test Cases
  if (lowerTitle.includes('find element with maximum frequency')) {
    return [
      { input: '6\n10 20 10 30 20 10', expectedOutput: '10', description: 'Element with highest frequency' },
      { input: '3\n1 2 3', expectedOutput: '1', description: 'All elements have same frequency' },
      { input: '5\n5 5 5 5 5', expectedOutput: '5', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find element with minimum frequency')) {
    return [
      { input: '6\n10 20 10 30 20 10', expectedOutput: '30', description: 'Element with lowest frequency' },
      { input: '3\n1 2 3', expectedOutput: '1', description: 'All elements have same frequency' },
      { input: '5\n5 5 5 5 5', expectedOutput: '5', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('print elements sorted by frequency')) {
    return [
      { input: '6\n10 20 10 30 20 10', expectedOutput: '10 10 10 20 20 30', description: 'Elements sorted by frequency' },
      { input: '3\n1 2 3', expectedOutput: '1 2 3', description: 'All elements have same frequency' },
      { input: '5\n5 5 5 5 5', expectedOutput: '5 5 5 5 5', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find duplicate elements in an array using hashing')) {
    return [
      { input: '6\n10 20 10 30 20 10', expectedOutput: '10 20', description: 'Array with duplicates' },
      { input: '3\n1 2 3', expectedOutput: 'No duplicates', description: 'All unique elements' },
      { input: '5\n5 5 5 5 5', expectedOutput: '5', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find duplicate characters in a string')) {
    return [
      { input: 'geeksforgeeks', expectedOutput: 'e g k s', description: 'String with duplicate characters' },
      { input: 'abcdef', expectedOutput: 'No duplicates', description: 'All unique characters' },
      { input: 'aaaaa', expectedOutput: 'a', description: 'All characters same' }
    ];
  }

  if (lowerTitle.includes('count number of duplicate elements')) {
    return [
      { input: '6\n10 20 10 30 20 10', expectedOutput: '2', description: 'Two distinct duplicates' },
      { input: '3\n1 2 3', expectedOutput: '0', description: 'No duplicates' },
      { input: '5\n5 5 5 5 5', expectedOutput: '1', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('check if an array contains duplicates')) {
    return [
      { input: '6\n10 20 10 30 20 10', expectedOutput: 'Yes', description: 'Array with duplicates' },
      { input: '3\n1 2 3', expectedOutput: 'No', description: 'All unique elements' },
      { input: '5\n5 5 5 5 5', expectedOutput: 'Yes', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find first non-repeating element in an array')) {
    return [
      { input: '6\n10 20 10 30 20 40', expectedOutput: '30', description: 'First non-repeating element' },
      { input: '3\n1 2 3', expectedOutput: '1', description: 'All elements unique' },
      { input: '5\n5 5 5 5 5', expectedOutput: 'None', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find first non-repeating character in a string')) {
    return [
      { input: 'geeksforgeeks', expectedOutput: 'f', description: 'First non-repeating character' },
      { input: 'abcdef', expectedOutput: 'a', description: 'All characters unique' },
      { input: 'aabbcc', expectedOutput: 'None', description: 'All characters repeat' }
    ];
  }

  if (lowerTitle.includes('find all non-repeating elements')) {
    return [
      { input: '6\n10 20 10 30 20 40', expectedOutput: '30 40', description: 'Non-repeating elements' },
      { input: '3\n1 2 3', expectedOutput: '1 2 3', description: 'All elements unique' },
      { input: '5\n5 5 5 5 5', expectedOutput: 'None', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find index of first non-repeating element')) {
    return [
      { input: '6\n10 20 10 30 20 40', expectedOutput: '3', description: 'Index of first non-repeating element' },
      { input: '3\n1 2 3', expectedOutput: '0', description: 'All elements unique' },
      { input: '5\n5 5 5 5 5', expectedOutput: '-1', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('check if there exists a pair with given sum')) {
    return [
      { input: '5\n10 20 30 40 50\n50', expectedOutput: 'Yes', description: 'Pair exists' },
      { input: '4\n1 2 3 4\n10', expectedOutput: 'No', description: 'No pair exists' },
      { input: '3\n5 5 10\n10', expectedOutput: 'Yes', description: 'Pair with same elements' }
    ];
  }

  if (lowerTitle.includes('find indices of two numbers with given sum')) {
    return [
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '0 3', description: 'Indices of pair' },
      { input: '4\n1 2 3 4\n10', expectedOutput: 'No pair', description: 'No pair exists' },
      { input: '3\n5 5 10\n10', expectedOutput: '0 1', description: 'Pair with same elements' }
    ];
  }

  if (lowerTitle.includes('find all pairs with given sum')) {
    return [
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '0 3\n1 2', description: 'All unique pairs' },
      { input: '4\n1 2 3 4\n10', expectedOutput: 'No pairs', description: 'No pairs exist' },
      { input: '6\n10 20 10 30 20 40\n50', expectedOutput: '0 3\n1 4\n2 3', description: 'Multiple pairs including duplicates' }
    ];
  }

  if (lowerTitle.includes('solve two sum using hashing')) {
    return [
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '10 40\n20 30', description: 'All unique pairs' },
      { input: '4\n1 2 3 4\n10', expectedOutput: 'No pairs', description: 'No pairs exist' },
      { input: '3\n5 5 10\n10', expectedOutput: '5 5', description: 'Pair with duplicates' }
    ];
  }

  if (lowerTitle.includes('two sum with duplicates')) {
    return [
      { input: '6\n10 20 10 30 20 40\n50', expectedOutput: '10 40\n20 30', description: 'Unique pairs despite duplicates' },
      { input: '4\n1 2 3 4\n10', expectedOutput: 'No pairs', description: 'No pairs exist' },
      { input: '4\n5 5 5 10\n10', expectedOutput: '5 5', description: 'Pair with duplicates' }
    ];
  }

  if (lowerTitle.includes('find subarray with sum equal to k')) {
    return [
      { input: '5\n10 2 -2 -20 10\n-10', expectedOutput: '0 3', description: 'Subarray found' },
      { input: '4\n1 2 3 4\n100', expectedOutput: 'No subarray', description: 'No subarray exists' },
      { input: '3\n1 2 3\n6', expectedOutput: '0 2', description: 'Entire array sums to target' }
    ];
  }

  if (lowerTitle.includes('count number of subarrays with sum equal to k')) {
    return [
      { input: '5\n10 2 -2 -20 10\n-10', expectedOutput: '3', description: 'Multiple subarrays found' },
      { input: '4\n1 2 3 4\n100', expectedOutput: '0', description: 'No subarrays found' },
      { input: '3\n1 2 3\n6', expectedOutput: '1', description: 'Only one subarray found' }
    ];
  }

  if (lowerTitle.includes('find subarrays with sum k')) {
    return [
      { input: '5\n10 2 -2 -20 10\n-10', expectedOutput: '0 3\n2 3\n4 4', description: 'Multiple subarrays found' },
      { input: '4\n1 2 3 4\n100', expectedOutput: 'No subarrays', description: 'No subarrays found' },
      { input: '3\n1 2 3\n6', expectedOutput: '0 2', description: 'Only one subarray found' }
    ];
  }

  if (lowerTitle.includes('subarray with given sum')) {
    return [
      { input: '5\n1 4 20 3 10\n33', expectedOutput: '2 4', description: 'Subarray found' },
      { input: '4\n1 2 3 4\n100', expectedOutput: 'No subarray', description: 'No subarray exists' },
      { input: '3\n1 2 3\n6', expectedOutput: '0 2', description: 'Entire array sums to target' }
    ];
  }

  // Hard Problems Test Cases
  if (lowerTitle.includes('find longest subarray with given sum')) {
    return [
      { input: '8\n10 5 2 7 1 9 4 3\n15', expectedOutput: '0 4', description: 'Longest subarray found' },
      { input: '4\n1 2 3 4\n100', expectedOutput: 'No subarray', description: 'No subarray exists' },
      { input: '5\n1 2 3 4 5\n15', expectedOutput: '0 4', description: 'Entire array sums to target' }
    ];
  }

  if (lowerTitle.includes('find length of longest subarray with sum k')) {
    return [
      { input: '8\n10 5 2 7 1 9 4 3\n15', expectedOutput: '5', description: 'Length of longest subarray' },
      { input: '4\n1 2 3 4\n100', expectedOutput: '0', description: 'No subarray exists' },
      { input: '5\n1 2 3 4 5\n15', expectedOutput: '5', description: 'Entire array sums to target' }
    ];
  }

  if (lowerTitle.includes('print longest subarray with given sum')) {
    return [
      { input: '8\n10 5 2 7 1 9 4 3\n15', expectedOutput: '10 5 2 7 1', description: 'Longest subarray elements' },
      { input: '4\n1 2 3 4\n100', expectedOutput: 'No subarray', description: 'No subarray exists' },
      { input: '5\n1 2 3 4 5\n15', expectedOutput: '1 2 3 4 5', description: 'Entire array sums to target' }
    ];
  }

  // Default test cases
  return [
    { input: '3\ninsert a 1\ninsert b 2\nget a', expectedOutput: '1', description: 'Basic hash table operations' },
    { input: '2\ninsert x 100\nget x', expectedOutput: '100', description: 'Single insert and get' }
  ];
};

// =============================================
// 4. Code Hints - Clear instructions
// =============================================

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase();
  const comment = language === 'python' ? '#' : '//';

  if (language === 'python') {
    // Easy Problems Hints
    if (lowerTitle.includes('demonstrate hashing using key-value pairs')) {
      return `${comment} Use a dictionary to store key-value pairs and implement basic get/put operations.`;
    }

    if (lowerTitle.includes('store and retrieve elements using hashing')) {
      return `${comment} Use Python's built-in dictionary to implement the hash table operations.`;
    }

    if (lowerTitle.includes('handle collisions using chaining')) {
      return `${comment} Create an array of linked lists (or lists) where each bucket stores multiple key-value pairs.`;
    }

    if (lowerTitle.includes('handle collisions using open addressing')) {
      return `${comment} When collision occurs, find the next available slot using linear probing (i+1, i+2, etc.).`;
    }

    if (lowerTitle.includes('implement simple hash table')) {
      return `${comment} Use a list of fixed size and implement basic hash functions with collision handling.`;
    }

    if (lowerTitle.includes('count frequency of elements in an array using hashing')) {
      return `${comment} Use a dictionary to count occurrences of each element as you iterate through the array.`;
    }

    if (lowerTitle.includes('count frequency of characters in a string using hashing')) {
      return `${comment} Use a dictionary to count occurrences of each character as you iterate through the string.`;
    }

    // Medium Problems Hints
    if (lowerTitle.includes('find element with maximum frequency')) {
      return `${comment} Use a dictionary to count frequencies, then find the element with the highest count.`;
    }

    if (lowerTitle.includes('find element with minimum frequency')) {
      return `${comment} Use a dictionary to count frequencies, then find the element with the lowest count.`;
    }

    if (lowerTitle.includes('print elements sorted by frequency')) {
      return `${comment} Count frequencies using a dictionary, then sort elements by frequency (descending) and value (ascending).`;
    }

    if (lowerTitle.includes('find duplicate elements in an array using hashing')) {
      return `${comment} Use a dictionary to track seen elements and identify duplicates during iteration.`;
    }

    if (lowerTitle.includes('find duplicate characters in a string')) {
      return `${comment} Use a dictionary to count character occurrences and identify those with count > 1.`;
    }

    if (lowerTitle.includes('count number of duplicate elements')) {
      return `${comment} Use a dictionary to count element frequencies, then count how many elements have frequency > 1.`;
    }

    if (lowerTitle.includes('check if an array contains duplicates')) {
      return `${comment} Use a set to track seen elements and check for duplicates during iteration.`;
    }

    if (lowerTitle.includes('find first non-repeating element in an array')) {
      return `${comment} Use two dictionaries: one for frequencies and another for first occurrence indices.`;
    }

    if (lowerTitle.includes('find first non-repeating character in a string')) {
      return `${comment} Use a dictionary to count character frequencies and track their first occurrence indices.`;
    }

    if (lowerTitle.includes('find all non-repeating elements')) {
      return `${comment} Use a dictionary to count frequencies and collect elements with frequency == 1.`;
    }

    if (lowerTitle.includes('find index of first non-repeating element')) {
      return `${comment} Use a dictionary to track frequencies and first occurrence indices of elements.`;
    }

    if (lowerTitle.includes('check if there exists a pair with given sum')) {
      return `${comment} Use a set to store seen elements and check if (target - current) exists in the set.`;
    }

    if (lowerTitle.includes('find indices of two numbers with given sum')) {
      return `${comment} Use a dictionary to store value-index pairs and check for complements.`;
    }

    if (lowerTitle.includes('find all pairs with given sum')) {
      return `${comment} Use a dictionary to track seen elements and their indices to find all unique pairs.`;
    }

    if (lowerTitle.includes('solve two sum using hashing')) {
      return `${comment} Use a dictionary to store complements and avoid duplicate pairs by sorting results.`;
    }

    if (lowerTitle.includes('two sum with duplicates')) {
      return `${comment} Use a dictionary to track seen elements and their counts to handle duplicates.`;
    }

    if (lowerTitle.includes('find subarray with sum equal to k')) {
      return `${comment} Use a dictionary to store prefix sums and their indices to find subarrays.`;
    }

    if (lowerTitle.includes('count number of subarrays with sum equal to k')) {
      return `${comment} Use a dictionary to count occurrences of each prefix sum.`;
    }

    if (lowerTitle.includes('find subarrays with sum k')) {
      return `${comment} Use a dictionary to store prefix sums and collect all valid subarray indices.`;
    }

    if (lowerTitle.includes('subarray with given sum')) {
      return `${comment} Use a dictionary to track prefix sums and find the first valid subarray.`;
    }

    // Hard Problems Hints
    if (lowerTitle.includes('find longest subarray with given sum')) {
      return `${comment} Use a dictionary to store the first occurrence of each prefix sum.`;
    }

    if (lowerTitle.includes('find length of longest subarray with sum k')) {
      return `${comment} Track prefix sums and calculate the maximum length between indices.`;
    }

    if (lowerTitle.includes('print longest subarray with given sum')) {
      return `${comment} Find the longest subarray using prefix sums and then print its elements.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems Hints
    if (lowerTitle.includes('demonstrate hashing using key-value pairs')) {
      return `${comment} Use an object to store key-value pairs and implement basic operations.`;
    }

    if (lowerTitle.includes('store and retrieve elements using hashing')) {
      return `${comment} Use JavaScript objects to implement the hash table operations.`;
    }

    if (lowerTitle.includes('count frequency of elements in an array using hashing')) {
      return `${comment} Use an object to count occurrences of each element as you iterate.`;
    }

    // Medium Problems Hints
    if (lowerTitle.includes('find element with maximum frequency')) {
      return `${comment} Use an object to count frequencies and find the element with highest count.`;
    }

    if (lowerTitle.includes('find all pairs with given sum')) {
      return `${comment} Use an object to store seen elements and find all unique pairs.`;
    }
  }

  // Default fallback
  return `${comment} Use a hash table (dictionary/object) to store and retrieve elements efficiently.`;
};
export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};