// =============================================
// Queue Problems: Problem Details, Test Cases, and Code Hints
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
  if (lowerTitle.includes('demonstrate basic queue operations')) {
    return {
      explanation: 'Implement a queue with basic operations: enqueue (add to rear), dequeue (remove from front), and peek (view front element without removing).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue/peek) and value if applicable.',
      outputFormat: 'For each dequeue/peek operation, print the result on a new line.',
      sampleInput: '5\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30\npeek',
      sampleOutput: '10\n30'
    };
  }

  if (lowerTitle.includes('check whether a queue is empty or full')) {
    return {
      explanation: 'Implement functions to check if a queue is empty (no elements) or full (reached capacity).',
      inputFormat: 'First line: capacity of queue. Second line: n (number of elements to enqueue). Third line: n space-separated integers to enqueue. Fourth line: m (number of dequeues).',
      outputFormat: 'Print "Empty" if queue is empty after dequeues, "Full" if queue is full after enqueues, or "Neither" otherwise.',
      sampleInput: '3\n2\n10 20\n1',
      sampleOutput: 'Neither'
    };
  }

  if (lowerTitle.includes('find the size of a queue')) {
    return {
      explanation: 'Implement a function to return the current number of elements in the queue.',
      inputFormat: 'First line: n (number of elements to enqueue). Second line: n space-separated integers to enqueue.',
      outputFormat: 'Print the size of the queue.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('display all elements of a queue')) {
    return {
      explanation: 'Implement a function to display all elements in the queue from front to rear without modifying the queue.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers to enqueue.',
      outputFormat: 'Print all elements from front to rear, space-separated.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('implement a queue using array')) {
    return {
      explanation: 'Implement a queue using a fixed-size array with front and rear pointers to track positions.',
      inputFormat: 'First line: capacity of queue. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\n3\nenqueue 10\nenqueue 20\ndequeue',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('implement a queue using linked list')) {
    return {
      explanation: 'Implement a queue using a linked list where each node contains data and a pointer to the next node. Maintain front and rear pointers.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\nenqueue 10\nenqueue 20\ndequeue',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('handle queue overflow and underflow')) {
    return {
      explanation: 'Implement a queue that handles overflow (when queue is full) and underflow (when queue is empty) conditions appropriately.',
      inputFormat: 'First line: capacity of queue. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each operation, print the result or "Queue Overflow"/"Queue Underflow" if applicable.',
      sampleInput: '2\n4\nenqueue 10\nenqueue 20\nenqueue 30\ndequeue',
      sampleOutput: '\n\nQueue Overflow\n10'
    };
  }

  if (lowerTitle.includes('implement dynamic queue')) {
    return {
      explanation: 'Implement a queue that can grow dynamically when it becomes full, using array resizing or linked list.',
      inputFormat: 'First line: initial capacity. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '2\n4\nenqueue 10\nenqueue 20\nenqueue 30\ndequeue',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('implement circular queue using array')) {
    return {
      explanation: 'Implement a circular queue using an array where the rear wraps around to the beginning when it reaches the end.',
      inputFormat: 'First line: capacity of queue. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\n4\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('enqueue and dequeue elements in circular queue')) {
    return {
      explanation: 'Implement enqueue and dequeue operations for a circular queue, handling wrap-around correctly.',
      inputFormat: 'First line: capacity of queue. Second line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\n5\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30\ndequeue',
      sampleOutput: '10\n30'
    };
  }

  if (lowerTitle.includes('check full and empty conditions in circular queue')) {
    return {
      explanation: 'Implement functions to check if a circular queue is full or empty based on front and rear pointers.',
      inputFormat: 'First line: capacity of queue. Second line: n (number of enqueues). Third line: n space-separated integers to enqueue. Fourth line: m (number of dequeues).',
      outputFormat: 'Print "Full" if queue is full after enqueues, "Empty" if empty after dequeues, or "Neither" otherwise.',
      sampleInput: '3\n2\n10 20\n2',
      sampleOutput: 'Empty'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('implement deque using array')) {
    return {
      explanation: 'Implement a double-ended queue (deque) using an array that supports insertion and deletion from both ends.',
      inputFormat: 'First line: capacity of deque. Second line: n (number of operations). Next n lines: each line contains an operation (insertFront/insertRear/deleteFront/deleteRear) and value if applicable.',
      outputFormat: 'For each delete operation, print the deleted element on a new line.',
      sampleInput: '3\n4\ninsertFront 10\ninsertRear 20\ndeleteFront\ndeleteRear',
      sampleOutput: '10\n20'
    };
  }

  if (lowerTitle.includes('insert element at front of deque')) {
    return {
      explanation: 'Implement a function to insert an element at the front of a deque.',
      inputFormat: 'First line: n (number of existing elements). Second line: n space-separated integers. Third line: value to insert at front.',
      outputFormat: 'Print all elements of the deque from front to rear, space-separated.',
      sampleInput: '2\n10 20\n5',
      sampleOutput: '5 10 20'
    };
  }

  if (lowerTitle.includes('insert element at rear of deque')) {
    return {
      explanation: 'Implement a function to insert an element at the rear of a deque.',
      inputFormat: 'First line: n (number of existing elements). Second line: n space-separated integers. Third line: value to insert at rear.',
      outputFormat: 'Print all elements of the deque from front to rear, space-separated.',
      sampleInput: '2\n10 20\n30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('delete element from front of deque')) {
    return {
      explanation: 'Implement a function to delete an element from the front of a deque.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print all elements of the deque from front to rear after deletion, space-separated.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '20 30'
    };
  }

  if (lowerTitle.includes('delete element from rear of deque')) {
    return {
      explanation: 'Implement a function to delete an element from the rear of a deque.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print all elements of the deque from front to rear after deletion, space-separated.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '10 20'
    };
  }

  if (lowerTitle.includes('implement priority queue using array')) {
    return {
      explanation: 'Implement a priority queue using an array where elements are inserted based on their priority and highest priority element is dequeued first.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value/priority if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '4\nenqueue 10 2\nenqueue 20 1\ndequeue\nenqueue 30 3',
      sampleOutput: '30'
    };
  }

  if (lowerTitle.includes('insert element based on priority')) {
    return {
      explanation: 'Insert an element into a priority queue at the correct position based on its priority value.',
      inputFormat: 'First line: n (number of existing elements). Next n lines: each line contains value and priority. Next line: new value and priority to insert.',
      outputFormat: 'Print all elements of the priority queue in order of priority (highest first), space-separated.',
      sampleInput: '2\n10 2\n20 1\n30 3',
      sampleOutput: '30 10 20'
    };
  }

  if (lowerTitle.includes('delete element with highest priority')) {
    return {
      explanation: 'Remove and return the element with the highest priority from a priority queue.',
      inputFormat: 'First line: n (number of elements). Next n lines: each line contains value and priority.',
      outputFormat: 'Print the deleted element with highest priority.',
      sampleInput: '3\n10 2\n20 1\n30 3',
      sampleOutput: '30'
    };
  }

  if (lowerTitle.includes('implement priority queue using heap')) {
    return {
      explanation: 'Implement a priority queue using a max-heap where the highest priority element is always at the root.',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (insert/extractMax) and value if applicable.',
      outputFormat: 'For each extractMax operation, print the extracted element on a new line.',
      sampleInput: '4\ninsert 10\ninsert 20\nextractMax\ninsert 30',
      sampleOutput: '20'
    };
  }

  if (lowerTitle.includes('simulate cpu scheduling using priority queue')) {
    return {
      explanation: 'Simulate CPU scheduling using a priority queue where processes with higher priority are executed first.',
      inputFormat: 'First line: n (number of processes). Next n lines: each line contains process ID and priority. Last line: number of time slices.',
      outputFormat: 'Print the execution order of processes, space-separated.',
      sampleInput: '3\nP1 2\nP2 1\nP3 3\n2',
      sampleOutput: 'P3 P1'
    };
  }

  if (lowerTitle.includes('implement queue using two stacks')) {
    return {
      explanation: 'Implement a queue using two stacks where enqueue is O(1) and dequeue is O(n).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\nenqueue 10\nenqueue 20\ndequeue',
      sampleOutput: '10'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('implement queue using one stack')) {
    return {
      explanation: 'Implement a queue using a single stack where both enqueue and dequeue operations are O(n).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\nenqueue 10\nenqueue 20\ndequeue',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('demonstrate enqueue and dequeue using stack')) {
    return {
      explanation: 'Demonstrate how to implement enqueue and dequeue operations using stack(s).',
      inputFormat: 'First line: n (number of operations). Next n lines: each line contains an operation (enqueue/dequeue) and value if applicable.',
      outputFormat: 'For each dequeue operation, print the dequeued element on a new line.',
      sampleInput: '3\nenqueue 10\nenqueue 20\ndequeue',
      sampleOutput: '10'
    };
  }

  if (lowerTitle.includes('find maximum element in every sliding window')) {
    return {
      explanation: 'Find the maximum element in every sliding window of size k in an array using a deque for efficient computation.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).',
      outputFormat: 'Print the maximum element for each window, space-separated.',
      sampleInput: '8\n2 9 3 8 1 7 12 6\n3',
      sampleOutput: '9 9 8 8 12 12'
    };
  }

  if (lowerTitle.includes('find minimum element in every sliding window')) {
    return {
      explanation: 'Find the minimum element in every sliding window of size k in an array using a deque for efficient computation.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).',
      outputFormat: 'Print the minimum element for each window, space-separated.',
      sampleInput: '8\n2 9 3 8 1 7 12 6\n3',
      sampleOutput: '2 3 1 1 1 6'
    };
  }

  if (lowerTitle.includes('find sum of elements in every sliding window')) {
    return {
      explanation: 'Calculate the sum of elements in every sliding window of size k in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).',
      outputFormat: 'Print the sum of elements for each window, space-separated.',
      sampleInput: '8\n2 9 3 8 1 7 12 6\n3',
      sampleOutput: '14 20 12 16 20 25'
    };
  }

  if (lowerTitle.includes('find first negative number in every window')) {
    return {
      explanation: 'Find the first negative number in every sliding window of size k in an array.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).',
      outputFormat: 'Print the first negative number for each window, or 0 if none exists, space-separated.',
      sampleInput: '8\n-2 -9 3 8 -1 7 12 -6\n3',
      sampleOutput: '-2 -9 -1 -1 0 -6'
    };
  }

  if (lowerTitle.includes('find sliding window maximum using deque')) {
    return {
      explanation: 'Find the maximum element in every sliding window of size k using a deque to maintain potential candidates.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers. Third line: k (window size).',
      outputFormat: 'Print the maximum element for each window, space-separated.',
      sampleInput: '8\n2 9 3 8 1 7 12 6\n3',
      sampleOutput: '9 9 8 8 12 12'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this queue problem by writing efficient code that passes all test cases.',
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
  if (lowerTitle.includes('demonstrate basic queue operations')) {
    return [
      { input: '5\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30\npeek', expectedOutput: '10\n20', description: 'Basic enqueue, dequeue, and peek operations' },
      { input: '2\nenqueue 5\ndequeue', expectedOutput: '5', description: 'Single element enqueue and dequeue' },
      { input: '3\nenqueue 1\nenqueue 2\ndequeue', expectedOutput: '1', description: 'Multiple enqueues then dequeue' }
    ];
  }

  if (lowerTitle.includes('check whether a queue is empty or full')) {
    return [
      { input: '3\n2\n10 20\n1', expectedOutput: 'Neither', description: 'Queue neither empty nor full' },
      { input: '2\n2\n10 20\n2', expectedOutput: 'Empty', description: 'Queue becomes empty after dequeues' },
      { input: '2\n3\n10 20 30\n0', expectedOutput: 'Full', description: 'Queue becomes full after enqueues' }
    ];
  }

  if (lowerTitle.includes('find the size of a queue')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '3', description: 'Three elements enqueued' },
      { input: '0', expectedOutput: '0', description: 'Empty queue' },
      { input: '1\n5', expectedOutput: '1', description: 'Single element' }
    ];
  }

  if (lowerTitle.includes('display all elements of a queue')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '10 20 30', description: 'Three elements' },
      { input: '1\n5', expectedOutput: '5', description: 'Single element' },
      { input: '0', expectedOutput: '', description: 'Empty queue' }
    ];
  }

  if (lowerTitle.includes('implement a queue using array')) {
    return [
      { input: '3\n3\nenqueue 10\nenqueue 20\ndequeue', expectedOutput: '10', description: 'Basic operations within capacity' },
      { input: '2\n3\nenqueue 10\nenqueue 20\nenqueue 30', expectedOutput: '', description: 'Queue overflow' },
      { input: '2\n1\ndequeue', expectedOutput: '', description: 'Queue underflow' }
    ];
  }

  if (lowerTitle.includes('implement a queue using linked list')) {
    return [
      { input: '3\nenqueue 10\nenqueue 20\ndequeue', expectedOutput: '10', description: 'Basic operations' },
      { input: '2\nenqueue 5\ndequeue', expectedOutput: '5', description: 'Single element' },
      { input: '4\nenqueue 1\nenqueue 2\ndequeue\ndequeue', expectedOutput: '1\n2', description: 'Multiple operations' }
    ];
  }

  if (lowerTitle.includes('handle queue overflow and underflow')) {
    return [
      { 
       input: '2\n4\nenqueue 10\nenqueue 20\nenqueue 30\ndequeue',
       expectedOutput: 'Queue Overflow\n10',
       description: 'Overflow and successful dequeue'
      },
     { 
       input: '1\n3\nenqueue 10\ndequeue\ndequeue',
       expectedOutput: '10\nQueue Underflow',
       description: 'Underflow after dequeue'
      }
    ];
  }

  if (lowerTitle.includes('implement dynamic queue')) {
    return [
      { input: '2\n4\nenqueue 10\nenqueue 20\nenqueue 30\ndequeue', expectedOutput: '10', description: 'Queue expands dynamically' },
      { input: '1\n2\nenqueue 5\ndequeue', expectedOutput: '5', description: 'Single element' },
      { input: '2\n4\nenqueue 1\nenqueue 2\nenqueue 3\ndequeue', expectedOutput: '1', description: 'Multiple elements' }
    ];
  }

  if (lowerTitle.includes('implement circular queue using array')) {
    return [
      { input: '3\n4\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30', expectedOutput: '10', description: 'Basic circular queue operations' },
      { input: '2\n3\nenqueue 1\nenqueue 2\nenqueue 3', expectedOutput: '', description: 'Queue overflow' },
      { input: '2\n1\ndequeue', expectedOutput: '', description: 'Queue underflow' }
    ];
  }

  if (lowerTitle.includes('enqueue and dequeue elements in circular queue')) {
    return [
      { input: '3\n5\nenqueue 10\nenqueue 20\ndequeue\nenqueue 30\ndequeue', expectedOutput: '10\n20', description: 'Multiple operations with wrap-around' },
      { input: '2\n2\nenqueue 5\ndequeue', expectedOutput: '5', description: 'Single element' },
      { input: '3\n4\nenqueue 1\nenqueue 2\ndequeue\ndequeue', expectedOutput: '1\n2', description: 'Multiple dequeues' }
    ];
  }

  if (lowerTitle.includes('check full and empty conditions in circular queue')) {
    return [
      { input: '3\n2\n10 20\n2', expectedOutput: 'Empty', description: 'Queue becomes empty' },
      { input: '3\n3\n10 20 30\n0', expectedOutput: 'Full', description: 'Queue becomes full' },
      { input: '3\n1\n10\n0', expectedOutput: 'Neither', description: 'Queue neither full nor empty' }
    ];
  }

  // Medium Problems Test Cases
  if (lowerTitle.includes('implement deque using array')) {
    return [
      { input: '3\n4\ninsertFront 10\ninsertRear 20\ndeleteFront\ndeleteRear', expectedOutput: '10\n20', description: 'Basic deque operations' },
      { input: '2\n2\ninsertFront 5\ndeleteFront', expectedOutput: '5', description: 'Single element' },
      { input: '3\n3\ninsertFront 1\ninsertFront 2\ndeleteRear', expectedOutput: '1', description: 'Insert at front, delete from rear' }
    ];
  }

  if (lowerTitle.includes('insert element at front of deque')) {
    return [
      { input: '2\n10 20\n5', expectedOutput: '5 10 20', description: 'Insert at front of non-empty deque' },
      { input: '0\n5', expectedOutput: '5', description: 'Insert at front of empty deque' },
      { input: '1\n10\n5', expectedOutput: '5 10', description: 'Insert at front of single-element deque' }
    ];
  }

  if (lowerTitle.includes('insert element at rear of deque')) {
    return [
      { input: '2\n10 20\n30', expectedOutput: '10 20 30', description: 'Insert at rear of non-empty deque' },
      { input: '0\n5', expectedOutput: '5', description: 'Insert at rear of empty deque' },
      { input: '1\n10\n20', expectedOutput: '10 20', description: 'Insert at rear of single-element deque' }
    ];
  }

  if (lowerTitle.includes('delete element from front of deque')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '20 30', description: 'Delete from front of three-element deque' },
      { input: '1\n10', expectedOutput: '', description: 'Delete from front of single-element deque' },
      { input: '2\n10 20', expectedOutput: '20', description: 'Delete from front of two-element deque' }
    ];
  }

  if (lowerTitle.includes('delete element from rear of deque')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '10 20', description: 'Delete from rear of three-element deque' },
      { input: '1\n10', expectedOutput: '', description: 'Delete from rear of single-element deque' },
      { input: '2\n10 20', expectedOutput: '10', description: 'Delete from rear of two-element deque' }
    ];
  }

  if (lowerTitle.includes('implement priority queue using array')) {
    return [
      { input: '4\nenqueue 10 2\nenqueue 20 1\ndequeue\nenqueue 30 3', expectedOutput: '30', description: 'Basic priority queue operations' },
      { input: '2\nenqueue 5 1\ndequeue', expectedOutput: '5', description: 'Single element' },
      { input: '3\nenqueue 1 1\nenqueue 2 2\ndequeue', expectedOutput: '2', description: 'Multiple elements with different priorities' }
    ];
  }

  if (lowerTitle.includes('insert element based on priority')) {
    return [
      { input: '2\n10 2\n20 1\n30 3', expectedOutput: '30 10 20', description: 'Insert with highest priority' },
      { input: '1\n10 1\n5 2', expectedOutput: '5 10', description: 'Insert with higher priority than existing' },
      { input: '2\n10 3\n20 2\n5 1', expectedOutput: '10 20 5', description: 'Insert with lowest priority' }
    ];
  }

  if (lowerTitle.includes('delete element with highest priority')) {
    return [
      { input: '3\n10 2\n20 1\n30 3', expectedOutput: '30', description: 'Delete highest priority element' },
      { input: '1\n10 1', expectedOutput: '10', description: 'Single element' },
      { input: '2\n10 1\n20 2', expectedOutput: '20', description: 'Two elements with different priorities' }
    ];
  }

  if (lowerTitle.includes('implement priority queue using heap')) {
    return [
      { input: '4\ninsert 10\ninsert 20\nextractMax\ninsert 30', expectedOutput: '20', description: 'Basic heap operations' },
      { input: '2\ninsert 5\nextractMax', expectedOutput: '5', description: 'Single element' },
      { input: '3\ninsert 1\ninsert 2\nextractMax', expectedOutput: '2', description: 'Multiple elements' }
    ];
  }

  if (lowerTitle.includes('simulate cpu scheduling using priority queue')) {
    return [
      { input: '3\nP1 2\nP2 1\nP3 3\n2', expectedOutput: 'P3 P1', description: 'Two time slices' },
      { input: '2\nP1 1\nP2 2\n1', expectedOutput: 'P2', description: 'Single time slice' },
      { input: '3\nP1 3\nP2 2\nP3 1\n3', expectedOutput: 'P1 P2 P3', description: 'All processes executed' }
    ];
  }

  if (lowerTitle.includes('implement queue using two stacks')) {
    return [
      { input: '3\nenqueue 10\nenqueue 20\ndequeue', expectedOutput: '10', description: 'Basic queue operations' },
      { input: '2\nenqueue 5\ndequeue', expectedOutput: '5', description: 'Single element' },
      { input: '4\nenqueue 1\nenqueue 2\ndequeue\ndequeue', expectedOutput: '1\n2', description: 'Multiple operations' }
    ];
  }

  // Hard Problems Test Cases
  if (lowerTitle.includes('implement queue using one stack')) {
    return [
      { input: '3\nenqueue 10\nenqueue 20\ndequeue', expectedOutput: '10', description: 'Basic queue operations' },
      { input: '2\nenqueue 5\ndequeue', expectedOutput: '5', description: 'Single element' },
      { input: '4\nenqueue 1\nenqueue 2\ndequeue\ndequeue', expectedOutput: '1\n2', description: 'Multiple operations' }
    ];
  }

  if (lowerTitle.includes('demonstrate enqueue and dequeue using stack')) {
    return [
      { input: '3\nenqueue 10\nenqueue 20\ndequeue', expectedOutput: '10', description: 'Basic operations' },
      { input: '2\nenqueue 5\ndequeue', expectedOutput: '5', description: 'Single element' },
      { input: '4\nenqueue 1\nenqueue 2\ndequeue\ndequeue', expectedOutput: '1\n2', description: 'Multiple operations' }
    ];
  }

  if (lowerTitle.includes('find maximum element in every sliding window')) {
    return [
      { input: '8\n2 9 3 8 1 7 12 6\n3', expectedOutput: '9 9 8 8 12 12', description: 'Standard case' },
      { input: '4\n1 2 3 4\n2', expectedOutput: '2 3 4', description: 'Increasing sequence' },
      { input: '5\n4 3 2 1 5\n2', expectedOutput: '4 3 2 5', description: 'Decreasing then increasing' }
    ];
  }

  if (lowerTitle.includes('find minimum element in every sliding window')) {
    return [
      { input: '8\n2 9 3 8 1 7 12 6\n3', expectedOutput: '2 3 1 1 1 6', description: 'Standard case' },
      { input: '4\n4 3 2 1\n2', expectedOutput: '3 2 1', description: 'Decreasing sequence' },
      { input: '5\n1 2 3 4 5\n2', expectedOutput: '1 2 3 4', description: 'Increasing sequence' }
    ];
  }

  if (lowerTitle.includes('find sum of elements in every sliding window')) {
    return [
      { input: '8\n2 9 3 8 1 7 12 6\n3', expectedOutput: '14 20 12 16 20 25', description: 'Standard case' },
      { input: '4\n1 2 3 4\n2', expectedOutput: '3 5 7', description: 'Increasing sequence' },
      { input: '5\n4 3 2 1 5\n2', expectedOutput: '7 5 3 6', description: 'Mixed sequence' }
    ];
  }

  if (lowerTitle.includes('find first negative number in every window')) {
    return [
      { input: '8\n-2 -9 3 8 -1 7 12 -6\n3', expectedOutput: '-2 -9 -1 -1 0 -6', description: 'Standard case with negatives' },
      { input: '4\n1 2 3 4\n2', expectedOutput: '0 0 0', description: 'All positive numbers' },
      { input: '5\n-1 -2 -3 -4 -5\n2', expectedOutput: '-1 -2 -3 -4', description: 'All negative numbers' }
    ];
  }

  if (lowerTitle.includes('find sliding window maximum using deque')) {
    return [
      { input: '8\n2 9 3 8 1 7 12 6\n3', expectedOutput: '9 9 8 8 12 12', description: 'Standard case' },
      { input: '4\n1 2 3 4\n2', expectedOutput: '2 3 4', description: 'Increasing sequence' },
      { input: '5\n4 3 2 1 5\n2', expectedOutput: '4 3 2 5', description: 'Decreasing then increasing' }
    ];
  }

  // Default test cases
  return [
    { input: '3\nenqueue 10\nenqueue 20\ndequeue', expectedOutput: '10', description: 'Basic queue operations' },
    { input: '2\nenqueue 5\ndequeue', expectedOutput: '5', description: 'Single element' }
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
    if (lowerTitle.includes('demonstrate basic queue operations')) {
      return `${comment} Use a list to implement the queue with append() for enqueue and pop(0) for dequeue.`;
    }

    if (lowerTitle.includes('check whether a queue is empty or full')) {
      return `${comment} Check if queue length is 0 for empty or equals capacity for full.`;
    }

    if (lowerTitle.includes('find the size of a queue')) {
      return `${comment} Return the length of the list used to implement the queue.`;
    }

    if (lowerTitle.includes('display all elements of a queue')) {
      return `${comment} Iterate through the queue list from front to rear.`;
    }

    if (lowerTitle.includes('implement a queue using array')) {
      return `${comment} Use a fixed-size list with front and rear indices, handling wrap-around.`;
    }

    if (lowerTitle.includes('implement a queue using linked list')) {
      return `${comment} Create a linked list with front and rear pointers, adding to rear and removing from front.`;
    }

    if (lowerTitle.includes('handle queue overflow and underflow')) {
      return `${comment} Check queue size before enqueue and handle empty queue case for dequeue.`;
    }

    if (lowerTitle.includes('implement dynamic queue')) {
      return `${comment} Use a Python list that automatically resizes when needed.`;
    }

    if (lowerTitle.includes('implement circular queue using array')) {
      return `${comment} Use modulo arithmetic to handle wrap-around when rear reaches the end.`;
    }

    if (lowerTitle.includes('enqueue and dequeue elements in circular queue')) {
      return `${comment} Update front and rear indices with modulo arithmetic for wrap-around.`;
    }

    if (lowerTitle.includes('check full and empty conditions in circular queue')) {
      return `${comment} Check if (rear+1)%capacity == front for full condition.`;
    }

    // Medium Problems Hints
    if (lowerTitle.includes('implement deque using array')) {
      return `${comment} Use a list with front and rear indices, allowing insertion/deletion at both ends.`;
    }

    if (lowerTitle.includes('insert element at front of deque')) {
      return `${comment} Decrement front index (with wrap-around) and insert the new element.`;
    }

    if (lowerTitle.includes('insert element at rear of deque')) {
      return `${comment} Increment rear index (with wrap-around) and insert the new element.`;
    }

    if (lowerTitle.includes('delete element from front of deque')) {
      return `${comment} Increment front index (with wrap-around) to remove front element.`;
    }

    if (lowerTitle.includes('delete element from rear of deque')) {
      return `${comment} Decrement rear index (with wrap-around) to remove rear element.`;
    }

    if (lowerTitle.includes('implement priority queue using array')) {
      return `${comment} Insert elements at correct position based on priority during enqueue.`;
    }

    if (lowerTitle.includes('insert element based on priority')) {
      return `${comment} Find the correct position by comparing priorities and insert the new element.`;
    }

    if (lowerTitle.includes('delete element with highest priority')) {
      return `${comment} Always remove the element at index 0 (highest priority) during dequeue.`;
    }

    if (lowerTitle.includes('implement priority queue using heap')) {
      return `${comment} Use a max-heap where parent nodes have higher priority than children.`;
    }

    if (lowerTitle.includes('simulate cpu scheduling using priority queue')) {
      return `${comment} Use a priority queue to always select the process with highest priority.`;
    }

    if (lowerTitle.includes('implement queue using two stacks')) {
      return `${comment} Use one stack for enqueue and another for dequeue, transferring elements when needed.`;
    }

    // Hard Problems Hints
    if (lowerTitle.includes('implement queue using one stack')) {
      return `${comment} For dequeue, move all elements except the last to the back of the stack.`;
    }

    if (lowerTitle.includes('demonstrate enqueue and dequeue using stack')) {
      return `${comment} Use two stacks where one is used for enqueue and the other for dequeue.`;
    }

    if (lowerTitle.includes('find maximum element in every sliding window')) {
      return `${comment} Use a deque to maintain indices of potential maximum elements in the current window.`;
    }

    if (lowerTitle.includes('find minimum element in every sliding window')) {
      return `${comment} Use a deque to maintain indices of potential minimum elements in the current window.`;
    }

    if (lowerTitle.includes('find sum of elements in every sliding window')) {
      return `${comment} Calculate the sum of the first window, then slide the window by adding new element and subtracting old element.`;
    }

    if (lowerTitle.includes('find first negative number in every window')) {
      return `${comment} Use a queue to keep track of negative numbers in the current window.`;
    }

    if (lowerTitle.includes('find sliding window maximum using deque')) {
      return `${comment} Maintain a deque that stores indices of elements in decreasing order of their values.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems Hints
    if (lowerTitle.includes('demonstrate basic queue operations')) {
      return `${comment} Use an array with push() for enqueue and shift() for dequeue.`;
    }

    if (lowerTitle.includes('implement a queue using array')) {
      return `${comment} Use an array with front and rear indices, handling wrap-around.`;
    }

    if (lowerTitle.includes('implement a queue using linked list')) {
      return `${comment} Create a linked list with head and tail pointers, adding to tail and removing from head.`;
    }

    // Medium Problems Hints
    if (lowerTitle.includes('implement deque using array')) {
      return `${comment} Use an array with front and rear indices, allowing operations at both ends.`;
    }

    if (lowerTitle.includes('implement queue using two stacks')) {
      return `${comment} Use one stack for enqueue operations and another for dequeue operations.`;
    }
  }

  // Default fallback
  return `${comment} Implement the queue using appropriate data structure and perform required operations.`;
};
export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};
