// =============================================
// Stack Problems: Problem Details, Test Cases, and Code Hints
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
  if (lowerTitle.includes('find previous greater element')) {
    return {
      explanation: 'For each element in the array, find the nearest greater element that appears before it. Use a stack to keep track of potential candidates.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the previous greater element for each element, or -1 if none exists, space-separated.',
      sampleInput: '4\n4 5 2 25',
      sampleOutput: '-1 -1 5 -1'
    };
  }

  if (lowerTitle.includes('implement basic stack operations')) {
    return {
      explanation: 'Implement a stack with basic operations: push (add element), pop (remove top element), and peek (view top element without removing).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/peek) and value if applicable.',
      outputFormat: 'For each pop/peek operation, print the result on a new line.',
      sampleInput: '5\npush 10\npush 20\npop\npush 30\npeek',
      sampleOutput: '20\n30'
    };
  }

  if (lowerTitle.includes('check if stack is empty')) {
    return {
      explanation: 'Implement a function to check if a stack is empty by verifying if its size is zero.',
      inputFormat: 'First line: n (number of elements to push). Second line: n space-separated integers to push. Third line: m (number of pop operations).',
      outputFormat: 'Print "Empty" if stack is empty after pops, otherwise print "Not Empty".',
      sampleInput: '2\n10 20\n2',
      sampleOutput: 'Empty'
    };
  }

  if (lowerTitle.includes('find size of stack')) {
    return {
      explanation: 'Implement a function to return the current size (number of elements) in the stack.',
      inputFormat: 'First line: n (number of elements to push). Second line: n space-separated integers to push.',
      outputFormat: 'Print the size of the stack.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('check balanced parentheses using stack')) {
    return {
      explanation: 'Use a stack to check if a string of parentheses is balanced (each opening parenthesis has a corresponding closing parenthesis in the correct order).',
      inputFormat: 'First line: a string containing only parentheses characters.',
      outputFormat: 'Print "Balanced" if the parentheses are balanced, otherwise print "Not Balanced".',
      sampleInput: '({[]})',
      sampleOutput: 'Balanced'
    };
  }

  if (lowerTitle.includes('implement stack using linked list')) {
    return {
      explanation: 'Implement a stack using a linked list where each node contains data and a pointer to the next node. The head of the list represents the top of the stack.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/peek) and value if applicable.',
      outputFormat: 'For each pop/peek operation, print the result on a new line.',
      sampleInput: '3\npush 10\npush 20\npop',
      sampleOutput: '20'
    };
  }

  if (lowerTitle.includes('check if two stacks are identical')) {
    return {
      explanation: 'Compare two stacks to check if they have the same elements in the same order.',
      inputFormat: 'First line: n (size of first stack). Second line: n space-separated integers. Third line: m (size of second stack). Fourth line: m space-separated integers.',
      outputFormat: 'Print "Identical" if stacks are identical, otherwise print "Not Identical".',
      sampleInput: '3\n10 20 30\n3\n10 20 30',
      sampleOutput: 'Identical'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('implement stack using two queues')) {
    return {
      explanation: 'Implement a stack using two queues where push operation is O(1) and pop operation is O(n).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop) and value if applicable.',
      outputFormat: 'For each pop operation, print the popped element on a new line.',
      sampleInput: '3\npush 10\npush 20\npop',
      sampleOutput: '20'
    };
  }

  if (lowerTitle.includes('implement stack using one queue')) {
    return {
      explanation: 'Implement a stack using a single queue where both push and pop operations are O(n).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop) and value if applicable.',
      outputFormat: 'For each pop operation, print the popped element on a new line.',
      sampleInput: '3\npush 10\npush 20\npop',
      sampleOutput: '20'
    };
  }

  if (lowerTitle.includes('reverse a stack using recursion')) {
    return {
      explanation: 'Reverse a stack using recursion by removing the top element, reversing the remaining stack, and then inserting the top element at the bottom.',
      inputFormat: 'First line: n (size of stack). Second line: n space-separated integers (top to bottom).',
      outputFormat: 'Print the reversed stack elements from top to bottom, space-separated.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '30 20 10'
    };
  }

  if (lowerTitle.includes('sort a stack using recursion')) {
    return {
      explanation: 'Sort a stack using recursion by removing the top element, sorting the remaining stack, and then inserting the top element in its correct position.',
      inputFormat: 'First line: n (size of stack). Second line: n space-separated integers (top to bottom).',
      outputFormat: 'Print the sorted stack elements from top to bottom (smallest at top), space-separated.',
      sampleInput: '3\n30 10 20',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('convert infix to postfix expression')) {
    return {
      explanation: 'Convert an infix expression to postfix notation using a stack to handle operator precedence and associativity.',
      inputFormat: 'First line: an infix expression as a string.',
      outputFormat: 'Print the equivalent postfix expression.',
      sampleInput: 'a+b*c',
      sampleOutput: 'abc*+'
    };
  }

  if (lowerTitle.includes('convert infix to prefix expression')) {
    return {
      explanation: 'Convert an infix expression to prefix notation by first converting to postfix and then reversing the result.',
      inputFormat: 'First line: an infix expression as a string.',
      outputFormat: 'Print the equivalent prefix expression.',
      sampleInput: 'a+b*c',
      sampleOutput: '+a*bc'
    };
  }

  if (lowerTitle.includes('evaluate postfix expression')) {
    return {
      explanation: 'Evaluate a postfix expression using a stack to store operands and perform operations as operators are encountered.',
      inputFormat: 'First line: a postfix expression as a string with operands and operators separated by spaces.',
      outputFormat: 'Print the result of the evaluated expression.',
      sampleInput: '2 3 * 5 4 * + 9 -',
      sampleOutput: '17'
    };
  }

  if (lowerTitle.includes('evaluate prefix expression')) {
    return {
      explanation: 'Evaluate a prefix expression by reading the expression from right to left and using a stack to store operands.',
      inputFormat: 'First line: a prefix expression as a string with operands and operators separated by spaces.',
      outputFormat: 'Print the result of the evaluated expression.',
      sampleInput: '- + * 2 3 * 5 4 9',
      sampleOutput: '17'
    };
  }

  if (lowerTitle.includes('find next greater element')) {
    return {
      explanation: 'For each element in the array, find the nearest greater element that appears after it. Use a stack to keep track of potential candidates.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the next greater element for each element, or -1 if none exists, space-separated.',
      sampleInput: '4\n4 5 2 25',
      sampleOutput: '5 25 25 -1'
    };
  }

  if (lowerTitle.includes('find the minimum element in a stack in o(1) time')) {
    return {
      explanation: 'Implement a stack that supports push, pop, and getMin operations all in O(1) time by maintaining an auxiliary stack for minimum elements.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMin) and value if applicable.',
      outputFormat: 'For each pop/getMin operation, print the result.',
      sampleInput: '5\npush 3\npush 5\ngetMin\npush 2\ngetMin',
      sampleOutput: '3\n2'
    };
  }

  if (lowerTitle.includes('implement two stacks in an array')) {
    return {
      explanation: 'Implement two stacks in a single array by dividing the array into two halves and growing the stacks towards each other.',
      inputFormat: 'First line: n (size of array). Next lines: operations for stack1 and stack2 (push1/pop1/push2/pop2) with values if applicable.',
      outputFormat: 'For each pop operation, print the popped element and stack number.',
      sampleInput: '4\npush1 10\npush2 20\npop1\npop2',
      sampleOutput: '10 1\n20 2'
    };
  }

  if (lowerTitle.includes('find the middle element of a stack')) {
    return {
      explanation: 'Find the middle element of a stack without using extra space. Use a slow pointer that moves one step for every two steps of the fast pointer.',
      inputFormat: 'First line: n (size of stack). Second line: n space-separated integers (bottom to top).',
      outputFormat: 'Print the middle element of the stack.',
      sampleInput: '5\n10 20 30 40 50',
      sampleOutput: '30'
    };
  }

  if (lowerTitle.includes('delete middle element of a stack')) {
    return {
      explanation: 'Delete the middle element of a stack by using recursion to reach the middle and then skipping that element when rebuilding the stack.',
      inputFormat: 'First line: n (size of stack). Second line: n space-separated integers (bottom to top).',
      outputFormat: 'Print the stack elements from top to bottom after deletion, space-separated.',
      sampleInput: '5\n10 20 30 40 50',
      sampleOutput: '50 40 20 10'
    };
  }

  if (lowerTitle.includes('reverse a stack without using recursion')) {
    return {
      explanation: 'Reverse a stack using an additional stack or queue without using recursion.',
      inputFormat: 'First line: n (size of stack). Second line: n space-separated integers (top to bottom).',
      outputFormat: 'Print the reversed stack elements from top to bottom, space-separated.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '30 20 10'
    };
  }

  if (lowerTitle.includes('merge two stacks')) {
    return {
      explanation: 'Merge two stacks by popping all elements from both stacks, combining them, and then pushing them back in sorted order.',
      inputFormat: 'First line: n (size of first stack). Second line: n space-separated integers (top to bottom). Third line: m (size of second stack). Fourth line: m space-separated integers (top to bottom).',
      outputFormat: 'Print the merged stack elements from top to bottom, space-separated.',
      sampleInput: '2\n30 10\n2\n40 20',
      sampleOutput: '40 30 20 10'
    };
  }

  if (lowerTitle.includes('find the maximum element in a stack in o(1) time')) {
    return {
      explanation: 'Implement a stack that supports push, pop, and getMax operations all in O(1) time by maintaining an auxiliary stack for maximum elements.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMax) and value if applicable.',
      outputFormat: 'For each pop/getMax operation, print the result on a new line.',
      sampleInput: '5\npush 3\npush 5\ngetMax\npush 2\ngetMax',
      sampleOutput: '5\n5'
    };
  }

  if (lowerTitle.includes('implement a stack that supports getmax() in o(1) time')) {
    return {
      explanation: 'Implement a stack where getMax() operation returns the maximum element in O(1) time by storing maximum information with each element.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMax) and value if applicable.',
      outputFormat: 'For each pop/getMax operation, print the result on a new line.',
      sampleInput: '5\npush 3\npush 5\ngetMax\npush 2\ngetMax',
      sampleOutput: '5\n5'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('implement stack using queue')) {
    return {
      explanation: 'Simulate stack operations (push and pop) using a single queue where push is O(n) and pop is O(1).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop) and value if applicable.',
      outputFormat: 'For each pop operation, print the popped element on a new line.',
      sampleInput: '3\npush 10\npush 20\npop',
      sampleOutput: '20'
    };
  }

  if (lowerTitle.includes('compare stack and queue implementations')) {
    return {
      explanation: 'Implement both stack and queue and compare their performance for a series of operations.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop for stack, enqueue/dequeue for queue) and value if applicable.',
      outputFormat: 'For each pop/dequeue operation, print the result and data structure type on a new line.',
      sampleInput: '4\npush 10\nenqueue 20\npop\ndequeue',
      sampleOutput: '10 stack\n20 queue'
    };
  }

  if (lowerTitle.includes('implement k stacks in a single array')) {
    return {
      explanation: 'Implement k stacks in a single array by dividing the array into k equal parts and managing each stack within its allocated space.',
      inputFormat: 'First line: n (size of array) and k (number of stacks). Next lines: operations for each stack (push/pop followed by stack number) with values if applicable.',
      outputFormat: 'For each pop operation, print the popped element and stack number on a new line.',
      sampleInput: '6 2\npush 1 10\npush 2 20\npop 1\npop 2',
      sampleOutput: '10 1\n20 2'
    };
  }

  if (lowerTitle.includes('implement a stack that supports getmin() in o(1) time and o(1) space')) {
    return {
      explanation: 'Implement a stack that supports getMin() in O(1) time and O(1) space by storing the difference between current element and minimum element.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMin) and value if applicable.',
      outputFormat: 'For each pop/getMin operation, print the result on a new line.',
      sampleInput: '5\npush 3\npush 5\ngetMin\npush 2\ngetMin',
      sampleOutput: '3\n2'
    };
  }

  if (lowerTitle.includes('implement lru cache using stack')) {
    return {
      explanation: 'Implement an LRU (Least Recently Used) cache using a stack to track the most recently used items and a hash map for O(1) access.',
      inputFormat: 'First line: capacity of cache. Next lines: operations (get/put) with key and value if applicable.',
      outputFormat: 'For each get operation, print the value or -1 if not found. For put operations, print "Added" or "Updated".',
      sampleInput: '2\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2',
      sampleOutput: 'Added\nAdded\n1\nAdded\n-1'
    };
  }

  if (lowerTitle.includes('implement a special stack that returns min in o(1) time and o(1) space')) {
    return {
      explanation: 'Implement a special stack that can return the minimum element in O(1) time and uses only O(1) extra space by storing the difference between current element and minimum element.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMin) and value if applicable.',
      outputFormat: 'For each pop/getMin operation, print the result on a new line.',
      sampleInput: '5\npush 3\npush 5\ngetMin\npush 2\ngetMin',
      sampleOutput: '3\n2'
    };
  }

  // Additional Easy Problems
  if (lowerTitle.includes('implement stack with push and pop operations')) {
    return {
      explanation: 'Implement a basic stack with push and pop operations using an array or list.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop) and value if applicable.',
      outputFormat: 'For each pop operation, print the popped element on a new line.',
      sampleInput: '3\npush 10\npush 20\npop',
      sampleOutput: '20'
    };
  }

  if (lowerTitle.includes('check if stack is full')) {
    return {
      explanation: 'Implement a stack with a fixed capacity and check if it is full before pushing new elements.',
      inputFormat: 'First line: capacity of stack. Second line: n (number of operations). Next n lines: each line contains an operation (push/pop) and value if applicable.',
      outputFormat: 'For each push operation on full stack, print "Stack Overflow". For each pop operation, print the popped element or "Stack Underflow".',
      sampleInput: '2\n4\npush 10\npush 20\npush 30\npop',
      sampleOutput: '\n\nStack Overflow\n20'
    };
  }

  if (lowerTitle.includes('display all elements of a stack')) {
    return {
      explanation: 'Implement a function to display all elements of a stack from top to bottom without modifying the stack.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers to push (top to bottom).',
      outputFormat: 'Print all elements from top to bottom, space-separated.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '30 20 10'
    };
  }

  if (lowerTitle.includes('copy one stack to another')) {
    return {
      explanation: 'Copy all elements from one stack to another while maintaining the same order.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers to push (top to bottom).',
      outputFormat: 'Print the elements of the copied stack from top to bottom, space-separated.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '30 20 10'
    };
  }

  if (lowerTitle.includes('reverse first k elements of a stack')) {
    return {
      explanation: 'Reverse the first k elements of a stack while leaving the remaining elements in the same order.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers (top to bottom). Third line: k (number of elements to reverse).',
      outputFormat: 'Print the modified stack from top to bottom, space-separated.',
      sampleInput: '5\n10 20 30 40 50\n3',
      sampleOutput: '30 20 10 40 50'
    };
  }

  // Additional Medium Problems
  if (lowerTitle.includes('implement stack with middle operation')) {
    return {
      explanation: 'Implement a stack that supports push, pop, and findMiddle operations in O(1) time for findMiddle.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/findMiddle) and value if applicable.',
      outputFormat: 'For each pop/findMiddle operation, print the result on a new line.',
      sampleInput: '5\npush 10\npush 20\npush 30\nfindMiddle\npop',
      sampleOutput: '20\n30'
    };
  }

  if (lowerTitle.includes('delete middle element of stack without using extra space')) {
    return {
      explanation: 'Delete the middle element of a stack without using any additional data structure for storage.',
      inputFormat: 'First line: n (size of stack, must be odd). Second line: n space-separated integers (bottom to top).',
      outputFormat: 'Print the stack elements from top to bottom after deletion, space-separated.',
      sampleInput: '5\n10 20 30 40 50',
      sampleOutput: '50 40 20 10'
    };
  }

  if (lowerTitle.includes('count distinct elements in a stack')) {
    return {
      explanation: 'Count the number of distinct elements in a stack without modifying the original stack.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers (top to bottom).',
      outputFormat: 'Print the count of distinct elements.',
      sampleInput: '5\n10 20 10 30 20',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('remove all consecutive duplicates from stack')) {
    return {
      explanation: 'Remove all consecutive duplicate elements from a stack.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers (top to bottom).',
      outputFormat: 'Print the stack elements from top to bottom after removal, space-separated.',
      sampleInput: '5\n10 10 20 30 30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('implement stack permutation')) {
    return {
      explanation: 'Check if one stack permutation can be obtained from another using only stack operations.',
      inputFormat: 'First line: n (size of stacks). Second line: n space-separated integers for first stack. Third line: n space-separated integers for second stack.',
      outputFormat: 'Print "Yes" if permutation is possible, otherwise print "No".',
      sampleInput: '3\n1 2 3\n2 1 3',
      sampleOutput: 'Yes'
    };
  }

  // Additional Hard Problems
  if (lowerTitle.includes('implement stack with push pop and getmin in o(1)')) {
    return {
      explanation: 'Implement a stack that supports push, pop, and getMin operations all in O(1) time using an auxiliary stack.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (push/pop/getMin) and value if applicable.',
      outputFormat: 'For each pop/getMin operation, print the result on a new line.',
      sampleInput: '5\npush 3\npush 5\ngetMin\npush 2\ngetMin',
      sampleOutput: '3\n2'
    };
  }

  if (lowerTitle.includes('find span of stock prices using stack')) {
    return {
      explanation: 'Calculate the span of stock prices where span is the number of consecutive days for which the stock price was less than or equal to the current day.',
      inputFormat: 'First line: n (number of days). Second line: n space-separated stock prices.',
      outputFormat: 'Print the span for each day, space-separated.',
      sampleInput: '7\n100 80 60 70 60 75 85',
      sampleOutput: '1 1 1 2 1 4 6'
    };
  }

  if (lowerTitle.includes('implement queue using stack')) {
    return {
      explanation: 'Implement a queue using two stacks where enqueue is O(1) and dequeue is O(n).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\nenqueue 10\nenqueue 20\ndequeue',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('implement queue using one stack')) {
    return {
      explanation: 'Implement a queue using a single stack where both enqueue and dequeue operations are O(n).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\nenqueue 10\nenqueue 20\ndequeue',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('find maximum rectangular area in histogram using stack')) {
    return {
      explanation: 'Find the maximum rectangular area in a histogram using a stack to keep track of indices of bars in increasing order of their heights.',
      inputFormat: 'First line: n (number of bars). Second line: n space-separated integers representing heights of bars.',
      outputFormat: 'Print the maximum rectangular area.',
      sampleInput: '6\n2 1 5 6 2 3',
      sampleOutput: '10'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this stack problem by writing efficient code that passes all test cases.',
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
  if (lowerTitle.includes('find previous greater element')) {
    return [
      { input: '4\n4 5 2 25', expectedOutput: '-1 -1 5 -1', description: 'Standard case with previous greater elements' },
      { input: '3\n10 4 2', expectedOutput: '-1 10 4', description: 'Decreasing sequence' },
      { input: '5\n5 4 3 2 1', expectedOutput: '-1 5 4 3 2', description: 'Strictly decreasing' },
      { input: '1\n5', expectedOutput: '-1', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('implement basic stack operations')) {
    return [
      { input: '5\npush 10\npush 20\npop\npush 30\npeek', expectedOutput: '20\n30', description: 'Basic push, pop, and peek operations' },
      { input: '3\npush 5\npush 10\npop', expectedOutput: '10', description: 'Simple push and pop' },
      { input: '2\npush 7\npeek', expectedOutput: '7', description: 'Push and peek without pop' }
    ];
  }

  if (lowerTitle.includes('check if stack is empty')) {
    return [
      { input: '2\n10 20\n2', expectedOutput: 'Empty', description: 'Stack becomes empty after pops' },
      { input: '3\n10 20 30\n2', expectedOutput: 'Not Empty', description: 'Stack not empty after pops' },
      { input: '0\n0', expectedOutput: 'Empty', description: 'Initially empty stack' }
    ];
  }

  if (lowerTitle.includes('find size of stack')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '3', description: 'Three elements pushed' },
      { input: '0', expectedOutput: '0', description: 'Empty stack' },
      { input: '1\n5', expectedOutput: '1', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('check balanced parentheses using stack')) {
    return [
      { input: '({[]})', expectedOutput: 'Balanced', description: 'Balanced parentheses with different types' },
      { input: '({[}])', expectedOutput: 'Not Balanced', description: 'Unbalanced parentheses' },
      { input: '((()))', expectedOutput: 'Balanced', description: 'Nested balanced parentheses' },
      { input: ')', expectedOutput: 'Not Balanced', description: 'Single closing parenthesis' }
    ];
  }

  if (lowerTitle.includes('implement stack using linked list')) {
    return [
      { input: '3\npush 10\npush 20\npop', expectedOutput: '20', description: 'Basic operations' },
      { input: '2\npush 5\npeek', expectedOutput: '5', description: 'Push and peek' },
      { input: '4\npush 1\npush 2\npop\npop', expectedOutput: '2\n1', description: 'Multiple push and pop' }
    ];
  }

  if (lowerTitle.includes('check if two stacks are identical')) {
    return [
      { input: '3\n10 20 30\n3\n10 20 30', expectedOutput: 'Identical', description: 'Identical stacks' },
      { input: '3\n10 20 30\n3\n10 30 20', expectedOutput: 'Not Identical', description: 'Same elements, different order' },
      { input: '2\n1 2\n3\n1 2 3', expectedOutput: 'Not Identical', description: 'Different sizes' }
    ];
  }

  // Medium Problems Test Cases
  if (lowerTitle.includes('implement stack using two queues')) {
    return [
      { input: '3\npush 10\npush 20\npop', expectedOutput: '20', description: 'Basic operations' },
      { input: '5\npush 1\npush 2\npush 3\npop\npop', expectedOutput: '3\n2', description: 'Multiple operations' },
      { input: '2\npush 5\npop', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('implement stack using one queue')) {
    return [
      { input: '3\npush 10\npush 20\npop', expectedOutput: '20', description: 'Basic operations' },
      { input: '4\npush 1\npush 2\npush 3\npop', expectedOutput: '3', description: 'Multiple pushes then pop' },
      { input: '2\npush 5\npop', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('reverse a stack using recursion')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '30 20 10', description: 'Three elements' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' },
      { input: '4\n1 2 3 4', expectedOutput: '4 3 2 1', description: 'Four elements' }
    ];
  }

  if (lowerTitle.includes('sort a stack using recursion')) {
    return [
      { input: '3\n30 10 20', expectedOutput: '10 20 30', description: 'Unsorted stack' },
      { input: '3\n10 20 30', expectedOutput: '10 20 30', description: 'Already sorted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('convert infix to postfix expression')) {
    return [
      { input: 'a+b*c', expectedOutput: 'abc*+', description: 'Basic expression with operator precedence' },
      { input: '(a+b)*c', expectedOutput: 'ab+c*', description: 'Expression with parentheses' },
      { input: 'a+b+c', expectedOutput: 'ab+c+', description: 'Left-associative operators' }
    ];
  }

  if (lowerTitle.includes('convert infix to prefix expression')) {
    return [
      { input: 'a+b*c', expectedOutput: '+a*bc', description: 'Basic expression with operator precedence' },
      { input: '(a+b)*c', expectedOutput: '*+abc', description: 'Expression with parentheses' },
      { input: 'a+b+c', expectedOutput: '++abc', description: 'Left-associative operators' }
    ];
  }

  if (lowerTitle.includes('evaluate postfix expression')) {
    return [
      { input: '2 3 * 5 4 * + 9 -', expectedOutput: '17', description: 'Complex expression' },
      { input: '5 1 2 + 4 * + 3 -', expectedOutput: '14', description: 'Expression with multiple operations' },
      { input: '10 20 +', expectedOutput: '30', description: 'Simple addition' }
    ];
  }

  if (lowerTitle.includes('evaluate prefix expression')) {
    return [
      { input: '- + * 2 3 * 5 4 9', expectedOutput: '17', description: 'Complex expression' },
      { input: '+ 5 * 1 2 4', expectedOutput: '7', description: 'Expression with multiple operations' },
      { input: '+ 10 20', expectedOutput: '30', description: 'Simple addition' }
    ];
  }

  if (lowerTitle.includes('find next greater element')) {
    return [
      { input: '4\n4 5 2 25', expectedOutput: '5 25 25 -1', description: 'Standard case with next greater elements' },
      { input: '3\n13 7 6', expectedOutput: '-1 -1 -1', description: 'Decreasing sequence' },
      { input: '4\n5 4 3 2', expectedOutput: '-1 -1 -1 -1', description: 'Strictly decreasing sequence' }
    ];
  }

  if (lowerTitle.includes('find the minimum element in a stack in o(1) time')) {
    return [
      { input: '5\npush 3\npush 5\ngetMin\npush 2\ngetMin', expectedOutput: '3\n2', description: 'Basic operations with min tracking' },
      { input: '4\npush 10\npush 5\npush 1\ngetMin', expectedOutput: '1', description: 'Multiple pushes with decreasing values' },
      { input: '3\npush 7\ngetMin\npush 3', expectedOutput: '7', description: 'Get min after single push' }
    ];
  }

  if (lowerTitle.includes('implement two stacks in an array')) {
    return [
      { input: '4\npush1 10\npush2 20\npop1\npop2', expectedOutput: '10 1\n20 2', description: 'Basic operations on both stacks' },
      { input: '6\npush1 1\npush1 2\npush2 3\npop1\npush2 4\npop2', expectedOutput: '2 1\n4 2', description: 'Multiple operations' },
      { input: '2\npush1 5\npop1', expectedOutput: '5 1', description: 'Single stack operation' }
    ];
  }

  if (lowerTitle.includes('find the middle element of a stack')) {
    return [
      { input: '5\n10 20 30 40 50', expectedOutput: '30', description: 'Odd number of elements' },
      { input: '4\n10 20 30 40', expectedOutput: '20', description: 'Even number of elements (lower middle)' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('delete middle element of a stack')) {
    return [
      { input: '5\n10 20 30 40 50', expectedOutput: '50 40 20 10', description: 'Odd number of elements' },
      { input: '4\n10 20 30 40', expectedOutput: '40 30 10', description: 'Even number of elements' },
      { input: '1\n5', expectedOutput: '', description: 'Single element (becomes empty)' }
    ];
  }

  if (lowerTitle.includes('reverse a stack without using recursion')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '30 20 10', description: 'Three elements' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' },
      { input: '4\n1 2 3 4', expectedOutput: '4 3 2 1', description: 'Four elements' }
    ];
  }

  if (lowerTitle.includes('merge two stacks')) {
    return [
      { input: '2\n30 10\n2\n40 20', expectedOutput: '40 30 20 10', description: 'Merge two stacks in descending order' },
      { input: '0\n2\n10 20', expectedOutput: '20 10', description: 'First stack empty' },
      { input: '2\n10 20\n0', expectedOutput: '20 10', description: 'Second stack empty' }
    ];
  }

  if (lowerTitle.includes('find the maximum element in a stack in o(1) time')) {
    return [
      { input: '5\npush 3\npush 5\ngetMax\npush 2\ngetMax', expectedOutput: '5\n5', description: 'Basic operations with max tracking' },
      { input: '4\npush 10\npush 5\npush 1\ngetMax', expectedOutput: '10', description: 'Multiple pushes with decreasing values' },
      { input: '3\npush 7\ngetMax\npush 3', expectedOutput: '7', description: 'Get max after single push' }
    ];
  }

  if (lowerTitle.includes('implement a stack that supports getmax() in o(1) time')) {
    return [
      { input: '5\npush 3\npush 5\ngetMax\npush 2\ngetMax', expectedOutput: '5\n5', description: 'Basic operations with max tracking' },
      { input: '6\npush 10\npush 5\npush 15\ngetMax\npop\ngetMax', expectedOutput: '15\n15\n10', description: 'Push, pop, and getMax operations' },
      { input: '2\npush 7\ngetMax', expectedOutput: '7', description: 'Single element' }
    ];
  }

  // Hard Problems Test Cases
  if (lowerTitle.includes('implement stack using queue')) {
    return [
      { input: '3\npush 10\npush 20\npop', expectedOutput: '20', description: 'Basic operations' },
      { input: '4\npush 1\npush 2\npush 3\npop', expectedOutput: '3', description: 'Multiple pushes then pop' },
      { input: '2\npush 5\npop', expectedOutput: '5', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('compare stack and queue implementations')) {
    return [
      { input: '4\npush 10\nenqueue 20\npop\ndequeue', expectedOutput: '10 stack\n20 queue', description: 'Basic operations on both' },
      { input: '6\npush 1\npush 2\nenqueue 3\nenqueue 4\npop\ndequeue', expectedOutput: '2 stack\n3 queue', description: 'Multiple operations' }
    ];
  }

  if (lowerTitle.includes('implement k stacks in a single array')) {
    return [
      { input: '6 2\npush 1 10\npush 2 20\npop 1\npop 2', expectedOutput: '10 1\n20 2', description: 'Basic operations on two stacks' },
      { input: '8 3\npush 1 1\npush 2 2\npush 3 3\npop 1\npop 2\npop 3', expectedOutput: '1 1\n2 2\n3 3', description: 'Operations on three stacks' }
    ];
  }

  if (lowerTitle.includes('implement a stack that supports getmin() in o(1) time and o(1) space')) {
    return [
      { input: '5\npush 3\npush 5\ngetMin\npush 2\ngetMin', expectedOutput: '3\n2', description: 'Basic operations with min tracking' },
      { input: '6\npush 10\npush 5\npush 15\ngetMin\npop\ngetMin', expectedOutput: '5\n5', description: 'Push, pop, and getMin operations' }
    ];
  }

  if (lowerTitle.includes('implement lru cache using stack')) {
    return [
      { input: '2\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2', expectedOutput: 'Added\nAdded\n1\nAdded\n-1', description: 'Basic LRU cache operations' },
      { input: '1\nput 1 1\nget 1\nput 1 2\nget 1', expectedOutput: 'Added\n1\nUpdated\n2', description: 'Cache update operation' }
    ];
  }

  if (lowerTitle.includes('implement a special stack that returns min in o(1) time and o(1) space')) {
    return [
      { input: '5\npush 3\npush 5\ngetMin\npush 2\ngetMin', expectedOutput: '3\n2', description: 'Basic operations with min tracking' },
      { input: '6\npush 10\npush 5\npush 15\ngetMin\npop\ngetMin', expectedOutput: '5\n5', description: 'Push, pop, and getMin operations' }
    ];
  }

  // Additional Easy Problems Test Cases
  if (lowerTitle.includes('implement stack with push and pop operations')) {
    return [
      { input: '3\npush 10\npush 20\npop', expectedOutput: '20', description: 'Basic push and pop' },
      { input: '2\npush 5\npop', expectedOutput: '5', description: 'Single push and pop' },
      { input: '4\npush 1\npush 2\npop\npop', expectedOutput: '2\n1', description: 'Multiple operations' }
    ];
  }

  if (lowerTitle.includes('check if stack is full')) {
    return [
      { input: '2\n4\npush 10\npush 20\npush 30\npop', expectedOutput: '\n\nStack Overflow\n20', description: 'Stack overflow and pop' },
      { input: '1\n1\npush 5\npop\npop', expectedOutput: '\n5\nStack Underflow', description: 'Stack underflow' }
    ];
  }

  if (lowerTitle.includes('display all elements of a stack')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '30 20 10', description: 'Three elements' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' },
      { input: '0', expectedOutput: '', description: 'Empty stack' }
    ];
  }

  if (lowerTitle.includes('copy one stack to another')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '30 20 10', description: 'Three elements copied' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element copied' },
      { input: '0', expectedOutput: '', description: 'Empty stack copied' }
    ];
  }

  if (lowerTitle.includes('reverse first k elements of a stack')) {
    return [
      { input: '5\n10 20 30 40 50\n3', expectedOutput: '30 20 10 40 50', description: 'Reverse first 3 elements' },
      { input: '4\n1 2 3 4\n2', expectedOutput: '2 1 3 4', description: 'Reverse first 2 elements' },
      { input: '3\n10 20 30\n5', expectedOutput: '30 20 10', description: 'k larger than stack size' }
    ];
  }

  // Additional Medium Problems Test Cases
  if (lowerTitle.includes('implement stack with middle operation')) {
    return [
      { input: '5\npush 10\npush 20\npush 30\nfindMiddle\npop', expectedOutput: '20\n30', description: 'Basic operations with middle finding' },
      { input: '3\npush 1\npush 2\nfindMiddle', expectedOutput: '1', description: 'Find middle in small stack' }
    ];
  }

  if (lowerTitle.includes('delete middle element of stack without using extra space')) {
    return [
      { input: '5\n10 20 30 40 50', expectedOutput: '50 40 20 10', description: 'Odd number of elements' },
      { input: '4\n10 20 30 40', expectedOutput: '40 30 10', description: 'Even number of elements' }
    ];
  }

  if (lowerTitle.includes('count distinct elements in a stack')) {
    return [
      { input: '5\n10 20 10 30 20', expectedOutput: '3', description: 'Stack with duplicates' },
      { input: '3\n1 2 3', expectedOutput: '3', description: 'All elements distinct' },
      { input: '4\n5 5 5 5', expectedOutput: '1', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('remove all consecutive duplicates from stack')) {
    return [
      { input: '5\n10 10 20 30 30', expectedOutput: '10 20 30', description: 'Consecutive duplicates' },
      { input: '4\n1 2 2 1', expectedOutput: '1 2 1', description: 'Non-consecutive duplicates' },
      { input: '3\n5 5 5', expectedOutput: '5', description: 'All elements same' }
    ];
  }

  if (lowerTitle.includes('implement stack permutation')) {
    return [
      { input: '3\n1 2 3\n2 1 3', expectedOutput: 'Yes', description: 'Possible permutation' },
      { input: '3\n1 2 3\n3 2 1', expectedOutput: 'No', description: 'Impossible permutation' },
      { input: '1\n5\n5', expectedOutput: 'Yes', description: 'Single element' }
    ];
  }

  // Additional Hard Problems Test Cases
  if (lowerTitle.includes('implement stack with push pop and getmin in o(1)')) {
    return [
      { input: '5\npush 3\npush 5\ngetMin\npush 2\ngetMin', expectedOutput: '3\n2', description: 'Basic operations with min tracking' },
      { input: '6\npush 10\npush 5\npush 15\ngetMin\npop\ngetMin', expectedOutput: '5\n5', description: 'Push, pop, and getMin operations' }
    ];
  }

  if (lowerTitle.includes('find span of stock prices using stack')) {
    return [
      { input: '7\n100 80 60 70 60 75 85', expectedOutput: '1 1 1 2 1 4 6', description: 'Standard stock price sequence' },
      { input: '5\n10 20 30 40 50', expectedOutput: '1 2 3 4 5', description: 'Increasing prices' },
      { input: '3\n50 40 30', expectedOutput: '1 1 1', description: 'Decreasing prices' }
    ];
  }

  if (lowerTitle.includes('implement queue using stack')) {
    return [
      { input: '3\nenqueue 10\nenqueue 20\ndequeue', expectedOutput: '10', description: 'Basic queue operations' },
      { input: '4\nenqueue 1\nenqueue 2\ndequeue\ndequeue', expectedOutput: '1\n2', description: 'Multiple enqueue and dequeue' }
    ];
  }

  if (lowerTitle.includes('implement queue using one stack')) {
    return [
      { input: '3\nenqueue 10\nenqueue 20\ndequeue', expectedOutput: '10', description: 'Basic queue operations' },
      { input: '4\nenqueue 1\nenqueue 2\ndequeue\ndequeue', expectedOutput: '1\n2', description: 'Multiple operations' }
    ];
  }

  if (lowerTitle.includes('find maximum rectangular area in histogram using stack')) {
    return [
      { input: '6\n2 1 5 6 2 3', expectedOutput: '10', description: 'Standard histogram' },
      { input: '4\n1 2 3 4', expectedOutput: '6', description: 'Increasing heights' },
      { input: '3\n3 2 1', expectedOutput: '3', description: 'Decreasing heights' }
    ];
  }

  // Default test cases
  return [
    { input: '3\npush 10\npush 20\npop', expectedOutput: '20', description: 'Basic stack operations' },
    { input: '2\npush 5\npop', expectedOutput: '5', description: 'Single element push and pop' }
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
    if (lowerTitle.includes('find previous greater element')) {
      return `${comment} Use a stack to keep track of potential candidates for previous greater elements.`;
    }

    if (lowerTitle.includes('implement basic stack operations')) {
      return `${comment} Use a list to store elements and implement push (append), pop (pop), and peek (access last element) operations.`;
    }

    if (lowerTitle.includes('check if stack is empty')) {
      return `${comment} Check if the stack length is zero to determine if it's empty.`;
    }

    if (lowerTitle.includes('find size of stack')) {
      return `${comment} Return the length of the list used to implement the stack.`;
    }

    if (lowerTitle.includes('check balanced parentheses using stack')) {
      return `${comment} Push opening parentheses onto stack and pop when matching closing parenthesis is found.`;
    }

    if (lowerTitle.includes('implement stack using linked list')) {
      return `${comment} Create a linked list where each node points to the next node, with head representing the top of the stack.`;
    }

    if (lowerTitle.includes('check if two stacks are identical')) {
      return `${comment} Compare stacks element by element after ensuring they have the same size.`;
    }

    // Medium Problems Hints
    if (lowerTitle.includes('implement stack using two queues')) {
      return `${comment} Use one queue for storage and the other for temporary holding during pop operations.`;
    }

    if (lowerTitle.includes('implement stack using one queue')) {
      return `${comment} For pop operation, move all elements except the last to the back of the queue.`;
    }

    if (lowerTitle.includes('reverse a stack using recursion')) {
      return `${comment} Recursively remove top element, reverse remaining stack, then insert top at bottom.`;
    }

    if (lowerTitle.includes('sort a stack using recursion')) {
      return `${comment} Recursively remove top element, sort remaining stack, then insert top in correct position.`;
    }

    if (lowerTitle.includes('convert infix to postfix expression')) {
      return `${comment} Use stack to handle operator precedence and associativity during conversion.`;
    }

    if (lowerTitle.includes('convert infix to prefix expression')) {
      return `${comment} First reverse the infix expression, convert to postfix, then reverse the result.`;
    }

    if (lowerTitle.includes('evaluate postfix expression')) {
      return `${comment} Use stack to store operands and perform operations when operators are encountered.`;
    }

    if (lowerTitle.includes('evaluate prefix expression')) {
      return `${comment} Read expression from right to left and use stack to store operands.`;
    }

    if (lowerTitle.includes('find next greater element')) {
      return `${comment} Use a stack to keep track of potential candidates for next greater elements.`;
    }

    if (lowerTitle.includes('find the minimum element in a stack in o(1) time')) {
      return `${comment} Maintain an auxiliary stack that keeps track of minimum elements.`;
    }

    if (lowerTitle.includes('implement two stacks in an array')) {
      return `${comment} Divide the array into two halves and grow stacks towards each other.`;
    }

    if (lowerTitle.includes('find the middle element of a stack')) {
      return `${comment} Use a slow pointer that moves one step for every two steps of the fast pointer.`;
    }

    if (lowerTitle.includes('delete middle element of a stack')) {
      return `${comment} Use recursion to reach the middle element and skip it when rebuilding the stack.`;
    }

    if (lowerTitle.includes('reverse a stack without using recursion')) {
      return `${comment} Use an additional stack or queue to reverse the elements.`;
    }

    if (lowerTitle.includes('merge two stacks')) {
      return `${comment} Pop all elements from both stacks, combine them, and push back in sorted order.`;
    }

    if (lowerTitle.includes('find the maximum element in a stack in o(1) time')) {
      return `${comment} Maintain an auxiliary stack that keeps track of maximum elements.`;
    }

    if (lowerTitle.includes('implement a stack that supports getmax() in o(1) time')) {
      return `${comment} Store maximum information with each element in the stack.`;
    }

    // Hard Problems Hints
    if (lowerTitle.includes('implement stack using queue')) {
      return `${comment} For pop operation, move all elements except the last to the back of the queue.`;
    }

    if (lowerTitle.includes('compare stack and queue implementations')) {
      return `${comment} Implement both data structures and compare their behavior for given operations.`;
    }

    if (lowerTitle.includes('implement k stacks in a single array')) {
      return `${comment} Divide the array into k equal parts and manage each stack within its allocated space.`;
    }

    if (lowerTitle.includes('implement a stack that supports getmin() in o(1) time and o(1) space')) {
      return `${comment} Store the difference between current element and minimum element instead of actual values.`;
    }

    if (lowerTitle.includes('implement lru cache using stack')) {
      return `${comment} Use a stack to track recently used items and a hash map for O(1) access.`;
    }

    if (lowerTitle.includes('implement a special stack that returns min in o(1) time and o(1) space')) {
      return `${comment} Store the difference between current element and minimum element to save space.`;
    }

    // Additional Easy Problems Hints
    if (lowerTitle.includes('implement stack with push and pop operations')) {
      return `${comment} Use a list and implement push as append and pop as pop from the end.`;
    }

    if (lowerTitle.includes('check if stack is full')) {
      return `${comment} Track the current size and compare with maximum capacity before pushing.`;
    }

    if (lowerTitle.includes('display all elements of a stack')) {
      return `${comment} Create a temporary stack to preserve elements while displaying.`;
    }

    if (lowerTitle.includes('copy one stack to another')) {
      return `${comment} Use a temporary stack to reverse the order while copying.`;
    }

    if (lowerTitle.includes('reverse first k elements of a stack')) {
      return `${comment} Use a temporary stack to reverse the first k elements.`;
    }

    // Additional Medium Problems Hints
    if (lowerTitle.includes('implement stack with middle operation')) {
      return `${comment} Use a doubly linked list to implement the stack for O(1) middle access.`;
    }

    if (lowerTitle.includes('delete middle element of stack without using extra space')) {
      return `${comment} Use recursion to reach and skip the middle element.`;
    }

    if (lowerTitle.includes('count distinct elements in a stack')) {
      return `${comment} Use a temporary stack and a set to track distinct elements.`;
    }

    if (lowerTitle.includes('remove all consecutive duplicates from stack')) {
      return `${comment} Compare each element with the previous one while rebuilding the stack.`;
    }

    if (lowerTitle.includes('implement stack permutation')) {
      return `${comment} Simulate stack operations to see if one sequence can be transformed into another.`;
    }

    // Additional Hard Problems Hints
    if (lowerTitle.includes('implement stack with push pop and getmin in o(1)')) {
      return `${comment} Maintain an auxiliary stack that tracks minimum elements.`;
    }

    if (lowerTitle.includes('find span of stock prices using stack')) {
      return `${comment} Use a stack to keep track of indices of previous greater elements.`;
    }

    if (lowerTitle.includes('implement queue using stack')) {
      return `${comment} Use one stack for enqueue and another for dequeue operations.`;
    }

    if (lowerTitle.includes('implement queue using one stack')) {
      return `${comment} For dequeue, move all elements except the last to the back of the stack.`;
    }

    if (lowerTitle.includes('find maximum rectangular area in histogram using stack')) {
      return `${comment} Use a stack to keep track of indices of bars in increasing order of their heights.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems Hints
    if (lowerTitle.includes('find previous greater element')) {
      return `${comment} Use a stack to track potential candidates for previous greater elements.`;
    }

    if (lowerTitle.includes('implement basic stack operations')) {
      return `${comment} Use an array and implement push (push), pop (pop), and peek (access last element) operations.`;
    }

    if (lowerTitle.includes('check if stack is empty')) {
      return `${comment} Check if the array length is zero to determine if the stack is empty.`;
    }

    // Medium Problems Hints
    if (lowerTitle.includes('implement stack using two queues')) {
      return `${comment} Use one queue for storage and another for temporary holding during pop.`;
    }

    if (lowerTitle.includes('reverse a stack using recursion')) {
      return `${comment} Recursively remove top element, reverse remaining stack, then insert top at bottom.`;
    }
  }

  // Default fallback
  return `${comment} Implement the stack using appropriate data structure and perform required operations.`;
};

export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};
