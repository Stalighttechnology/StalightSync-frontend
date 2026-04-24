// =============================================
// Search Problems: Problem Details, Test Cases, and Code Hints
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

  // Easy Problems
  if (lowerTitle.includes('perform linear search on an array')) {
    return {
      explanation: 'Write a program to search for an element in an array using linear search. Traverse the array from start to end and check if the current element matches the target element.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.',
      outputFormat: 'Print "Element found at index [index]" if found, otherwise print "Element not found".',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: 'Element found at index 2'
    };
  }

  if (lowerTitle.includes('search an element and return its index')) {
    return {
      explanation: 'Write a program to search for an element in an array and return its index. If the element is not found, return -1.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.',
      outputFormat: 'Print the index of the element if found, otherwise print -1.',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('check whether an element exists in an array')) {
    return {
      explanation: 'Write a program to check if an element exists in an array. Return true if found, false otherwise.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.',
      outputFormat: 'Print "Found" if element exists, otherwise print "Not Found".',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: 'Found'
    };
  }

  if (lowerTitle.includes('count number of comparisons in linear search')) {
    return {
      explanation: 'Write a program to perform linear search and count the number of comparisons made during the search.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.',
      outputFormat: 'Print the number of comparisons made during the search.',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('find all occurrences of a given element using linear search')) {
    return {
      explanation: 'Write a program to find all indices where a given element occurs in an array using linear search.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.',
      outputFormat: 'Print all indices where the element occurs, space-separated. If not found, print "Not Found".',
      sampleInput: '5\n10 20 30 20 50\n20',
      sampleOutput: '1 3'
    };
  }

  if (lowerTitle.includes('perform binary search on a sorted array')) {
    return {
      explanation: 'Write a program to search for an element in a sorted array using binary search. Repeatedly divide the search interval in half.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print "Element found at index [index]" if found, otherwise print "Element not found".',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: 'Element found at index 2'
    };
  }

  if (lowerTitle.includes('search an element using binary search iteratively')) {
    return {
      explanation: 'Write a program to search for an element in a sorted array using iterative binary search. Use a loop to repeatedly divide the search interval in half.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print the index of the element if found, otherwise print -1.',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('search an element using binary search recursively')) {
    return {
      explanation: 'Write a program to search for an element in a sorted array using recursive binary search. The function should call itself with the new search boundaries.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print the index of the element if found, otherwise print -1.',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('count number of comparisons in binary search')) {
    return {
      explanation: 'Write a program to perform binary search and count the number of comparisons made during the search.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print the number of comparisons made during the search.',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('check if an element is present using binary search')) {
    return {
      explanation: 'Write a program to check if an element is present in a sorted array using binary search. Return true if found, false otherwise.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print "Found" if element exists, otherwise print "Not Found".',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: 'Found'
    };
  }

  if (lowerTitle.includes('find an element in a sorted array')) {
    return {
      explanation: 'Write a program to find an element in a sorted array using binary search. The array is already sorted in ascending order.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print the index of the element if found, otherwise print -1.',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('check if array is sorted before applying binary search')) {
    return {
      explanation: 'Write a program to first check if an array is sorted, then perform binary search if it is sorted. If not sorted, perform linear search instead.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.',
      outputFormat: 'Print the index of the element if found, otherwise print -1. Also print whether binary or linear search was used.',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: 'Binary search used\n2'
    };
  }

  if (lowerTitle.includes('search an element in a descending sorted array')) {
    return {
      explanation: 'Write a program to search for an element in a descending sorted array using binary search. Adjust the search logic for descending order.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated descending sorted integers. Third line: target element to search.',
      outputFormat: 'Print the index of the element if found, otherwise print -1.',
      sampleInput: '5\n50 40 30 20 10\n30',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('search an element in a sorted array with duplicates')) {
    return {
      explanation: 'Write a program to search for an element in a sorted array that may contain duplicates. Return the first occurrence of the element.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers (may contain duplicates). Third line: target element to search.',
      outputFormat: 'Print the index of the first occurrence of the element if found, otherwise print -1.',
      sampleInput: '5\n10 20 20 30 40\n20',
      sampleOutput: '1'
    };
  }

  if (lowerTitle.includes('find nearest element using binary search')) {
    return {
      explanation: 'Write a program to find the nearest element to a given target in a sorted array using binary search. If the target exists, return it. Otherwise, return the closest element.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element.',
      outputFormat: 'Print the nearest element to the target.',
      sampleInput: '5\n10 20 30 40 50\n25',
      sampleOutput: '20'
    };
  }

  if (lowerTitle.includes('find first occurrence of an element in a sorted array')) {
    return {
      explanation: 'Write a program to find the first occurrence of an element in a sorted array using binary search. The array may contain duplicates.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print the index of the first occurrence of the element if found, otherwise print -1.',
      sampleInput: '5\n10 20 20 30 40\n20',
      sampleOutput: '1'
    };
  }

  if (lowerTitle.includes('find last occurrence of an element in a sorted array')) {
    return {
      explanation: 'Write a program to find the last occurrence of an element in a sorted array using binary search. The array may contain duplicates.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print the index of the last occurrence of the element if found, otherwise print -1.',
      sampleInput: '5\n10 20 20 30 40\n20',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('find both first and last occurrence')) {
    return {
      explanation: 'Write a program to find both the first and last occurrence of an element in a sorted array using binary search. The array may contain duplicates.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print the first and last occurrence indices if found, otherwise print -1 -1.',
      sampleInput: '5\n10 20 20 30 40\n20',
      sampleOutput: '1 2'
    };
  }

  if (lowerTitle.includes('find total number of occurrences using binary search')) {
    return {
      explanation: 'Write a program to find the total number of occurrences of an element in a sorted array using binary search. Use the first and last occurrence to calculate the count.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element to search.',
      outputFormat: 'Print the total number of occurrences of the element.',
      sampleInput: '5\n10 20 20 20 30\n20',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('count occurrences in an unsorted array')) {
    return {
      explanation: 'Write a program to count the number of occurrences of an element in an unsorted array using linear search.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: target element to search.',
      outputFormat: 'Print the number of occurrences of the element.',
      sampleInput: '5\n10 20 20 30 20\n20',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('count frequency of elements using binary search')) {
    return {
      explanation: 'Write a program to count the frequency of each element in a sorted array using binary search. For each unique element, find its first and last occurrence to determine its frequency.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers.',
      outputFormat: 'Print each element followed by its frequency, one per line.',
      sampleInput: '5\n10 20 20 30 30',
      sampleOutput: '10 1\n20 2\n30 2'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('count duplicate elements in a sorted array')) {
    return {
      explanation: 'Write a program to count the number of duplicate elements in a sorted array. An element is duplicate if it appears more than once.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers.',
      outputFormat: 'Print the count of duplicate elements.',
      sampleInput: '5\n10 20 20 30 30',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('search an element in a rotated sorted array')) {
    return {
      explanation: 'Write a program to search for an element in a rotated sorted array using binary search. A rotated sorted array is one that was originally sorted in ascending order but then rotated at some pivot.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers (rotated sorted). Third line: target element to search.',
      outputFormat: 'Print the index of the element if found, otherwise print -1.',
      sampleInput: '5\n40 50 10 20 30\n10',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('find index of minimum element in rotated array')) {
    return {
      explanation: 'Write a program to find the index of the minimum element in a rotated sorted array using binary search. The minimum element is the pivot point where the array was rotated.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers (rotated sorted).',
      outputFormat: 'Print the index of the minimum element.',
      sampleInput: '5\n40 50 10 20 30',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('find number of rotations in rotated sorted array')) {
    return {
      explanation: 'Write a program to find the number of rotations in a rotated sorted array. The number of rotations is equal to the index of the minimum element.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers (rotated sorted).',
      outputFormat: 'Print the number of rotations.',
      sampleInput: '5\n40 50 10 20 30',
      sampleOutput: '2'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('minimize maximum pages allocation')) {
    return {
      explanation: 'Write a program to allocate minimum number of pages to students such that the maximum pages allocated to any student is minimized. Use binary search to find the optimal allocation.',
      inputFormat: 'First line: n (number of books). Second line: n space-separated integers representing pages in each book. Third line: m (number of students).',
      outputFormat: 'Print the minimum possible maximum pages allocated to a student.',
      sampleInput: '4\n10 20 30 40\n2',
      sampleOutput: '60'
    };
  }

  if (lowerTitle.includes('find lower bound of an element in a sorted array')) {
    return {
      explanation: 'Write a program to find the lower bound of an element in a sorted array using binary search. The lower bound is the first element that is not less than the target.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element.',
      outputFormat: 'Print the index of the lower bound.',
      sampleInput: '5\n10 20 30 40 50\n25',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('find upper bound of an element in a sorted array')) {
    return {
      explanation: 'Write a program to find the upper bound of an element in a sorted array using binary search. The upper bound is the first element that is greater than the target.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target element.',
      outputFormat: 'Print the index of the upper bound.',
      sampleInput: '5\n10 20 30 40 50\n30',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('count elements smaller than a given number')) {
    return {
      explanation: 'Write a program to count the number of elements in a sorted array that are smaller than a given number using binary search.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target number.',
      outputFormat: 'Print the count of elements smaller than the target.',
      sampleInput: '5\n10 20 30 40 50\n35',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('count elements greater than a given number')) {
    return {
      explanation: 'Write a program to count the number of elements in a sorted array that are greater than a given number using binary search.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated sorted integers. Third line: target number.',
      outputFormat: 'Print the count of elements greater than the target.',
      sampleInput: '5\n10 20 30 40 50\n35',
      sampleOutput: '1'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this search problem by writing efficient code that passes all test cases.',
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
  if (lowerTitle.includes('perform linear search on an array')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: 'Element found at index 2', description: 'Element exists in middle' },
      { input: '5\n10 20 30 40 50\n50', expectedOutput: 'Element found at index 4', description: 'Element exists at end' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: 'Element not found', description: 'Element does not exist' },
      { input: '1\n10\n10', expectedOutput: 'Element found at index 0', description: 'Single element array' }
    ];
  }

  if (lowerTitle.includes('search an element and return its index')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Element exists in middle' },
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '4', description: 'Element exists at end' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '-1', description: 'Element does not exist' },
      { input: '1\n10\n10', expectedOutput: '0', description: 'Single element array' }
    ];
  }

  if (lowerTitle.includes('check whether an element exists in an array')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: 'Found', description: 'Element exists' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: 'Not Found', description: 'Element does not exist' },
      { input: '5\n10 20 30 40 50\n10', expectedOutput: 'Found', description: 'Element exists at beginning' },
      { input: '1\n10\n20', expectedOutput: 'Not Found', description: 'Single element array, no match' }
    ];
  }

  if (lowerTitle.includes('count number of comparisons in linear search')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '3', description: 'Element found in middle' },
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '5', description: 'Element found at end' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '5', description: 'Element not found' },
      { input: '3\n10 20 30\n10', expectedOutput: '1', description: 'Element found at beginning' }
    ];
  }

  if (lowerTitle.includes('find all occurrences of a given element using linear search')) {
    return [
      { input: '5\n10 20 20 30 20\n20', expectedOutput: '1 2 4', description: 'Multiple occurrences' },
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Single occurrence' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: 'Not Found', description: 'No occurrences' },
      { input: '3\n20 20 20\n20', expectedOutput: '0 1 2', description: 'All elements match' }
    ];
  }

  if (lowerTitle.includes('perform binary search on a sorted array')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: 'Element found at index 2', description: 'Element exists in middle' },
      { input: '5\n10 20 30 40 50\n50', expectedOutput: 'Element found at index 4', description: 'Element exists at end' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: 'Element not found', description: 'Element does not exist' },
      { input: '1\n10\n10', expectedOutput: 'Element found at index 0', description: 'Single element array' }
    ];
  }

  if (lowerTitle.includes('search an element using binary search iteratively')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Element exists in middle' },
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '4', description: 'Element exists at end' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '-1', description: 'Element does not exist' },
      { input: '1\n10\n10', expectedOutput: '0', description: 'Single element array' }
    ];
  }

  if (lowerTitle.includes('search an element using binary search recursively')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Element exists in middle' },
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '4', description: 'Element exists at end' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '-1', description: 'Element does not exist' },
      { input: '1\n10\n10', expectedOutput: '0', description: 'Single element array' }
    ];
  }

  if (lowerTitle.includes('count number of comparisons in binary search')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Element found in middle' },
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '3', description: 'Element found at end' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '3', description: 'Element not found' },
      { input: '8\n10 20 30 40 50 60 70 80\n70', expectedOutput: '3', description: 'Larger array' }
    ];
  }

  if (lowerTitle.includes('check if an element is present using binary search')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: 'Found', description: 'Element exists' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: 'Not Found', description: 'Element does not exist' },
      { input: '5\n10 20 30 40 50\n10', expectedOutput: 'Found', description: 'Element exists at beginning' },
      { input: '1\n10\n20', expectedOutput: 'Not Found', description: 'Single element array, no match' }
    ];
  }

  if (lowerTitle.includes('find an element in a sorted array')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Element exists in middle' },
      { input: '5\n10 20 30 40 50\n50', expectedOutput: '4', description: 'Element exists at end' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '-1', description: 'Element does not exist' },
      { input: '1\n10\n10', expectedOutput: '0', description: 'Single element array' }
    ];
  }

  if (lowerTitle.includes('check if array is sorted before applying binary search')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: 'Binary search used\n2', description: 'Sorted array' },
      { input: '5\n10 50 20 30 40\n30', expectedOutput: 'Linear search used\n3', description: 'Unsorted array' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: 'Binary search used\n-1', description: 'Sorted array, element not found' },
      { input: '1\n10\n10', expectedOutput: 'Binary search used\n0', description: 'Single element array' }
    ];
  }

  if (lowerTitle.includes('search an element in a descending sorted array')) {
    return [
      { input: '5\n50 40 30 20 10\n30', expectedOutput: '2', description: 'Element exists in middle' },
      { input: '5\n50 40 30 20 10\n10', expectedOutput: '4', description: 'Element exists at end' },
      { input: '5\n50 40 30 20 10\n25', expectedOutput: '-1', description: 'Element does not exist' },
      { input: '1\n10\n10', expectedOutput: '0', description: 'Single element array' }
    ];
  }

  if (lowerTitle.includes('search an element in a sorted array with duplicates')) {
    return [
      { input: '5\n10 20 20 30 40\n20', expectedOutput: '1', description: 'First occurrence of duplicate' },
      { input: '5\n10 20 20 30 40\n40', expectedOutput: '4', description: 'Unique element' },
      { input: '5\n10 20 20 30 40\n25', expectedOutput: '-1', description: 'Element does not exist' },
      { input: '3\n20 20 20\n20', expectedOutput: '0', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find nearest element using binary search')) {
    return [
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '20', description: 'Target between two elements' },
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '30', description: 'Target exists in array' },
      { input: '5\n10 20 30 40 50\n5', expectedOutput: '10', description: 'Target less than all elements' },
      { input: '5\n10 20 30 40 50\n55', expectedOutput: '50', description: 'Target greater than all elements' }
    ];
  }

  if (lowerTitle.includes('find first occurrence of an element in a sorted array')) {
    return [
      { input: '5\n10 20 20 30 40\n20', expectedOutput: '1', description: 'First occurrence of duplicate' },
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Unique element' },
      { input: '5\n10 20 20 30 40\n25', expectedOutput: '-1', description: 'Element does not exist' },
      { input: '3\n20 20 20\n20', expectedOutput: '0', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find last occurrence of an element in a sorted array')) {
    return [
      { input: '5\n10 20 20 30 40\n20', expectedOutput: '2', description: 'Last occurrence of duplicate' },
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Unique element' },
      { input: '5\n10 20 20 30 40\n25', expectedOutput: '-1', description: 'Element does not exist' },
      { input: '3\n20 20 20\n20', expectedOutput: '2', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find both first and last occurrence')) {
    return [
      { input: '5\n10 20 20 30 40\n20', expectedOutput: '1 2', description: 'Multiple occurrences' },
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2 2', description: 'Single occurrence' },
      { input: '5\n10 20 20 30 40\n25', expectedOutput: '-1 -1', description: 'Element does not exist' },
      { input: '3\n20 20 20\n20', expectedOutput: '0 2', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('find total number of occurrences using binary search')) {
    return [
      { input: '5\n10 20 20 20 30\n20', expectedOutput: '3', description: 'Multiple occurrences' },
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '1', description: 'Single occurrence' },
      { input: '5\n10 20 20 30 40\n25', expectedOutput: '0', description: 'Element does not exist' },
      { input: '3\n20 20 20\n20', expectedOutput: '3', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('count occurrences in an unsorted array')) {
    return [
      { input: '5\n10 20 20 30 20\n20', expectedOutput: '3', description: 'Multiple occurrences' },
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '1', description: 'Single occurrence' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '0', description: 'Element does not exist' },
      { input: '3\n20 20 20\n20', expectedOutput: '3', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('count frequency of elements using binary search')) {
    return [
      { input: '5\n10 20 20 30 30', expectedOutput: '10 1\n20 2\n30 2', description: 'Multiple elements with duplicates' },
      { input: '3\n10 20 30', expectedOutput: '10 1\n20 1\n30 1', description: 'All unique elements' },
      { input: '1\n10', expectedOutput: '10 1', description: 'Single element' },
      { input: '5\n10 10 10 10 10', expectedOutput: '10 5', description: 'All elements same' }
    ];
  }

  // Medium Problems
  if (lowerTitle.includes('count duplicate elements in a sorted array')) {
    return [
      { input: '5\n10 20 20 30 30', expectedOutput: '2', description: 'Two duplicate elements' },
      { input: '3\n10 20 30', expectedOutput: '0', description: 'No duplicates' },
      { input: '5\n10 10 10 10 10', expectedOutput: '1', description: 'All elements same' },
      { input: '6\n10 10 20 20 30 30', expectedOutput: '3', description: 'Multiple duplicates' }
    ];
  }

  if (lowerTitle.includes('search an element in a rotated sorted array')) {
    return [
      { input: '5\n40 50 10 20 30\n10', expectedOutput: '2', description: 'Element in rotated part' },
      { input: '5\n40 50 10 20 30\n50', expectedOutput: '1', description: 'Element in non-rotated part' },
      { input: '5\n40 50 10 20 30\n25', expectedOutput: '-1', description: 'Element not found' },
      { input: '1\n10\n10', expectedOutput: '0', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('find index of minimum element in rotated array')) {
    return [
      { input: '5\n40 50 10 20 30', expectedOutput: '2', description: 'Normal rotated array' },
      { input: '5\n50 10 20 30 40', expectedOutput: '1', description: 'Rotated at beginning' },
      { input: '1\n10', expectedOutput: '0', description: 'Single element' },
      { input: '5\n10 20 30 40 50', expectedOutput: '0', description: 'Not rotated' }
    ];
  }

  if (lowerTitle.includes('find number of rotations in rotated sorted array')) {
    return [
      { input: '5\n40 50 10 20 30', expectedOutput: '2', description: 'Rotated twice' },
      { input: '5\n50 10 20 30 40', expectedOutput: '1', description: 'Rotated once' },
      { input: '1\n10', expectedOutput: '0', description: 'Single element' },
      { input: '5\n10 20 30 40 50', expectedOutput: '0', description: 'Not rotated' }
    ];
  }

  // Hard Problems
  if (lowerTitle.includes('minimize maximum pages allocation')) {
    return [
      { input: '4\n10 20 30 40\n2', expectedOutput: '60', description: 'Two students' },
      { input: '4\n10 20 30 40\n3', expectedOutput: '40', description: 'Three students' },
      { input: '3\n10 20 30\n1', expectedOutput: '60', description: 'Single student' },
      { input: '5\n10 20 30 40 50\n2', expectedOutput: '90', description: 'Five books, two students' }
    ];
  }

  if (lowerTitle.includes('find lower bound of an element in a sorted array')) {
    return [
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '2', description: 'Target between elements' },
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Target exists' },
      { input: '5\n10 20 30 40 50\n5', expectedOutput: '0', description: 'Target less than all' },
      { input: '5\n10 20 30 40 50\n55', expectedOutput: '5', description: 'Target greater than all' }
    ];
  }

  if (lowerTitle.includes('find upper bound of an element in a sorted array')) {
    return [
      { input: '5\n10 20 30 40 50\n30', expectedOutput: '3', description: 'Target exists' },
      { input: '5\n10 20 30 40 50\n25', expectedOutput: '2', description: 'Target between elements' },
      { input: '5\n10 20 30 40 50\n5', expectedOutput: '0', description: 'Target less than all' },
      { input: '5\n10 20 30 40 50\n55', expectedOutput: '5', description: 'Target greater than all' }
    ];
  }

  if (lowerTitle.includes('count elements smaller than a given number')) {
    return [
      { input: '5\n10 20 30 40 50\n35', expectedOutput: '3', description: 'Some elements smaller' },
      { input: '5\n10 20 30 40 50\n5', expectedOutput: '0', description: 'No elements smaller' },
      { input: '5\n10 20 30 40 50\n55', expectedOutput: '5', description: 'All elements smaller' },
      { input: '3\n10 20 30\n15', expectedOutput: '1', description: 'Middle case' }
    ];
  }

  if (lowerTitle.includes('count elements greater than a given number')) {
    return [
      { input: '5\n10 20 30 40 50\n35', expectedOutput: '2', description: 'Some elements greater' },
      { input: '5\n10 20 30 40 50\n5', expectedOutput: '5', description: 'All elements greater' },
      { input: '5\n10 20 30 40 50\n55', expectedOutput: '0', description: 'No elements greater' },
      { input: '3\n10 20 30\n25', expectedOutput: '1', description: 'Middle case' }
    ];
  }

  // Default test cases
  return [
    { input: '5\n10 20 30 40 50\n30', expectedOutput: '2', description: 'Sample binary search' },
    { input: '5\n10 20 30 40 50\n25', expectedOutput: '-1', description: 'Element not found' }
  ];
};

// =============================================
// 4. Code Hints - Clear instructions
// =============================================

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase();
  const comment = language === 'python' ? '#' : '//';

  if (language === 'python') {
    // Easy Problems
    if (lowerTitle.includes('perform linear search on an array')) {
      return `${comment} Traverse the array sequentially and check each element against the target.`;
    }

    if (lowerTitle.includes('search an element and return its index')) {
      return `${comment} Loop through the array and return the index when the target element is found.`;
    }

    if (lowerTitle.includes('check whether an element exists in an array')) {
      return `${comment} Iterate through the array and return True if the element is found.`;
    }

    if (lowerTitle.includes('count number of comparisons in linear search')) {
      return `${comment} Maintain a counter that increments with each element comparison.`;
    }

    if (lowerTitle.includes('find all occurrences of a given element using linear search')) {
      return `${comment} Traverse the array and collect all indices where the element matches the target.`;
    }

    if (lowerTitle.includes('perform binary search on a sorted array')) {
      return `${comment} Use low and high pointers to repeatedly divide the search interval in half.`;
    }

    if (lowerTitle.includes('search an element using binary search iteratively')) {
      return `${comment} Implement binary search using a while loop with low and high pointers.`;
    }

    if (lowerTitle.includes('search an element using binary search recursively')) {
      return `${comment} Define a helper function that calls itself with updated low and high bounds.`;
    }

    if (lowerTitle.includes('count number of comparisons in binary search')) {
      return `${comment} Increment a counter each time the middle element is compared with the target.`;
    }

    if (lowerTitle.includes('check if an element is present using binary search')) {
      return `${comment} Perform binary search and return a boolean indicating if the element was found.`;
    }

    if (lowerTitle.includes('find an element in a sorted array')) {
      return `${comment} Use binary search since the array is already sorted in ascending order.`;
    }

    if (lowerTitle.includes('check if array is sorted before applying binary search')) {
      return `${comment} First verify the array is sorted, then choose between binary or linear search.`;
    }

    if (lowerTitle.includes('search an element in a descending sorted array')) {
      return `${comment} Modify binary search to handle descending order by reversing comparison logic.`;
    }

    if (lowerTitle.includes('search an element in a sorted array with duplicates')) {
      return `${comment} Use binary search but continue searching left after finding a match to find first occurrence.`;
    }

    if (lowerTitle.includes('find nearest element using binary search')) {
      return `${comment} Find insertion point then compare neighboring elements to determine the closest.`;
    }

    if (lowerTitle.includes('find first occurrence of an element in a sorted array')) {
      return `${comment} When element is found, continue searching in the left half to find first occurrence.`;
    }

    if (lowerTitle.includes('find last occurrence of an element in a sorted array')) {
      return `${comment} When element is found, continue searching in the right half to find last occurrence.`;
    }

    if (lowerTitle.includes('find both first and last occurrence')) {
      return `${comment} Find first occurrence by searching left, then find last occurrence by searching right.`;
    }

    if (lowerTitle.includes('find total number of occurrences using binary search')) {
      return `${comment} Calculate difference between last and first occurrence indices plus one.`;
    }

    if (lowerTitle.includes('count occurrences in an unsorted array')) {
      return `${comment} Use linear search to traverse the array and count matches with the target.`;
    }

    if (lowerTitle.includes('count frequency of elements using binary search')) {
      return `${comment} For each unique element, use binary search to find first and last occurrences.`;
    }

    // Medium Problems
    if (lowerTitle.includes('count duplicate elements in a sorted array')) {
      return `${comment} Traverse the array and count elements that are equal to their next neighbor.`;
    }

    if (lowerTitle.includes('search an element in a rotated sorted array')) {
      return `${comment} First find the pivot point, then perform binary search in the appropriate half.`;
    }

    if (lowerTitle.includes('find index of minimum element in rotated array')) {
      return `${comment} Use binary search to find the pivot where the order changes from high to low.`;
    }

    if (lowerTitle.includes('find number of rotations in rotated sorted array')) {
      return `${comment} The number of rotations equals the index of the minimum element.`;
    }

    // Hard Problems
    if (lowerTitle.includes('minimize maximum pages allocation')) {
      return `${comment} Use binary search to find the minimum possible maximum pages allocated to students.`;
    }

    if (lowerTitle.includes('find lower bound of an element in a sorted array')) {
      return `${comment} Find the first element that is not less than the target using binary search.`;
    }

    if (lowerTitle.includes('find upper bound of an element in a sorted array')) {
      return `${comment} Find the first element that is greater than the target using binary search.`;
    }

    if (lowerTitle.includes('count elements smaller than a given number')) {
      return `${comment} The count equals the insertion point index found using binary search.`;
    }

    if (lowerTitle.includes('count elements greater than a given number')) {
      return `${comment} Subtract the upper bound index from the array length to get the count.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems
    if (lowerTitle.includes('perform linear search on an array')) {
      return `${comment} Loop through the array and compare each element with the target.`;
    }

    if (lowerTitle.includes('search an element and return its index')) {
      return `${comment} Iterate through the array and return the current index when a match is found.`;
    }

    if (lowerTitle.includes('check whether an element exists in an array')) {
      return `${comment} Use a loop to check each element and return true if the target is found.`;
    }

    if (lowerTitle.includes('count number of comparisons in linear search')) {
      return `${comment} Initialize a counter and increment it with each element comparison.`;
    }

    if (lowerTitle.includes('find all occurrences of a given element using linear search')) {
      return `${comment} Traverse the array and push matching indices to a result array.`;
    }

    if (lowerTitle.includes('perform binary search on a sorted array')) {
      return `${comment} Implement binary search using while loop with left and right pointers.`;
    }

    if (lowerTitle.includes('search an element using binary search iteratively')) {
      return `${comment} Calculate mid point in each iteration and adjust search range based on comparison.`;
    }

    if (lowerTitle.includes('search an element using binary search recursively')) {
      return `${comment} Create a helper function that takes low and high parameters for recursive calls.`;
    }

    if (lowerTitle.includes('count number of comparisons in binary search')) {
      return `${comment} Maintain a counter that increments with each middle element comparison.`;
    }

    if (lowerTitle.includes('check if an element is present using binary search')) {
      return `${comment} Perform binary search and return boolean based on whether element was found.`;
    }

    if (lowerTitle.includes('find an element in a sorted array')) {
      return `${comment} Use binary search since the input array is already sorted.`;
    }

    if (lowerTitle.includes('check if array is sorted before applying binary search')) {
      return `${comment} First check if array is sorted, then apply appropriate search method.`;
    }

    if (lowerTitle.includes('search an element in a descending sorted array')) {
      return `${comment} Reverse the comparison logic for binary search to handle descending order.`;
    }

    if (lowerTitle.includes('search an element in a sorted array with duplicates')) {
      return `${comment} After finding a match, continue searching left to find first occurrence.`;
    }

    if (lowerTitle.includes('find nearest element using binary search')) {
      return `${comment} Find insertion point and compare neighbors to determine the closest element.`;
    }

    if (lowerTitle.includes('find first occurrence of an element in a sorted array')) {
      return `${comment} When element is found, recursively search the left half for earlier occurrences.`;
    }

    if (lowerTitle.includes('find last occurrence of an element in a sorted array')) {
      return `${comment} When element is found, recursively search the right half for later occurrences.`;
    }

    if (lowerTitle.includes('find both first and last occurrence')) {
      return `${comment} Find first occurrence by searching left, then find last occurrence by searching right.`;
    }

    if (lowerTitle.includes('find total number of occurrences using binary search')) {
      return `${comment} Calculate the difference between last and first occurrence indices plus one.`;
    }

    if (lowerTitle.includes('count occurrences in an unsorted array')) {
      return `${comment} Use linear search to count all matches with the target element.`;
    }

    if (lowerTitle.includes('count frequency of elements using binary search')) {
      return `${comment} For each unique element, use binary search to find its first and last occurrences.`;
    }

    // Medium Problems
    if (lowerTitle.includes('count duplicate elements in a sorted array')) {
      return `${comment} Count elements that have the same value as their next neighbor.`;
    }

    if (lowerTitle.includes('search an element in a rotated sorted array')) {
      return `${comment} Find the pivot point first, then perform binary search in the correct segment.`;
    }

    if (lowerTitle.includes('find index of minimum element in rotated array')) {
      return `${comment} Use binary search to find where the order changes from high to low.`;
    }

    if (lowerTitle.includes('find number of rotations in rotated sorted array')) {
      return `${comment} The number of rotations equals the index of the minimum element.`;
    }

    // Hard Problems
    if (lowerTitle.includes('minimize maximum pages allocation')) {
      return `${comment} Use binary search to find the minimum possible maximum pages per student.`;
    }

    if (lowerTitle.includes('find lower bound of an element in a sorted array')) {
      return `${comment} Find the first element not less than the target using binary search.`;
    }

    if (lowerTitle.includes('find upper bound of an element in a sorted array')) {
      return `${comment} Find the first element greater than the target using binary search.`;
    }

    if (lowerTitle.includes('count elements smaller than a given number')) {
      return `${comment} The count equals the insertion point index found using binary search.`;
    }

    if (lowerTitle.includes('count elements greater than a given number')) {
      return `${comment} Subtract the upper bound index from the array length to get the count.`;
    }
  }

  // Default fallback
  return `${comment} Break the problem into smaller subproblems and solve using appropriate search technique.`;
};

export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};
