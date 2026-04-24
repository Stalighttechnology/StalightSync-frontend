// =============================================
// Linked List Problems: Problem Details, Test Cases, and Code Hints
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

  // Easy Problems - Singly Linked List
  if (lowerTitle.includes('create a singly linked list')) {
    return {
      explanation: 'Create a singly linked list with a single node containing given data. The node should have a data field and a next pointer.',
      inputFormat: 'First line: data (integer value for the node).',
      outputFormat: 'Print "Linked list created with node: [data]".',
      sampleInput: '5',
      sampleOutput: 'Linked list created with node: 5'
    };
  }

  if (lowerTitle.includes('insert nodes into a singly linked list')) {
    return {
      explanation: 'Insert multiple nodes into an existing singly linked list. Each new node should be appended at the end of the list.',
      inputFormat: 'First line: n (number of nodes to insert). Next n lines: data for each node.',
      outputFormat: 'Print the data of all nodes in the list, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('delete a node from a singly linked list')) {
    return {
      explanation: 'Delete the first node from a singly linked list. Handle edge cases like empty list or single node list.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of remaining nodes, space-separated, or "List is empty" if all nodes are deleted.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '20 30'
    };
  }

  if (lowerTitle.includes('display a singly linked list')) {
    return {
      explanation: 'Traverse and display all elements of a singly linked list from head to tail.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of all nodes in the list, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('count the number of nodes in a singly linked list')) {
    return {
      explanation: 'Traverse the singly linked list and count the number of nodes present.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the count of nodes in the list.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('create a node dynamically')) {
    return {
      explanation: 'Dynamically create a single node with given data and print its memory address and data.',
      inputFormat: 'First line: data (integer value for the node).',
      outputFormat: 'Print "Node created with data: [data]".',
      sampleInput: '5',
      sampleOutput: 'Node created with data: 5'
    };
  }

  if (lowerTitle.includes('link multiple nodes together')) {
    return {
      explanation: 'Create multiple nodes and link them together to form a linked list. Each node should point to the next node in sequence.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of all nodes in the list, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('initialize head pointer of linked list')) {
    return {
      explanation: 'Create a linked list and properly initialize its head pointer to point to the first node.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print "Head initialized to node with data: [first_node_data]".',
      sampleInput: '2\n10\n20',
      sampleOutput: 'Head initialized to node with data: 10'
    };
  }

  if (lowerTitle.includes('create a linked list from array elements')) {
    return {
      explanation: 'Create a linked list where each node contains an element from the given array, in the same order.',
      inputFormat: 'First line: n (size of array). Second line: n space-separated integers.',
      outputFormat: 'Print the data of all nodes in the list, space-separated.',
      sampleInput: '3\n10 20 30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('traverse a linked list iteratively')) {
    return {
      explanation: 'Traverse a linked list from head to tail using iteration and print each nodes data.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of all nodes in the list, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '10 20 30'
    };
  }

  // Easy Problems - Doubly Linked List
  if (lowerTitle.includes('create a doubly linked list')) {
    return {
      explanation: 'Create a doubly linked list with a single node containing given data. The node should have data, next, and prev pointers.',
      inputFormat: 'First line: data (integer value for the node).',
      outputFormat: 'Print "Doubly linked list created with node: [data]".',
      sampleInput: '5',
      sampleOutput: 'Doubly linked list created with node: 5'
    };
  }

  if (lowerTitle.includes('insert nodes into a doubly linked list')) {
    return {
      explanation: 'Insert multiple nodes into an existing doubly linked list. Each new node should be appended at the end.',
      inputFormat: 'First line: n (number of nodes to insert). Next n lines: data for each node.',
      outputFormat: 'Print the data of all nodes in forward order, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('delete a node from a doubly linked list')) {
    return {
      explanation: 'Delete the first node from a doubly linked list, updating both next and prev pointers appropriately.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of remaining nodes in forward order, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '20 30'
    };
  }

  if (lowerTitle.includes('traverse a doubly linked list forward')) {
    return {
      explanation: 'Traverse a doubly linked list from head to tail and print each nodes data.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of all nodes in forward order, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('traverse a doubly linked list backward')) {
    return {
      explanation: 'Traverse a doubly linked list from tail to head using the prev pointers and print each nodes data.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of all nodes in backward order, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '30 20 10'
    };
  }

  // Medium Problems - Singly Linked List Operations
  if (lowerTitle.includes('search an element in linked list')) {
    return {
      explanation: 'Search for a given element in a linked list and return its position (1-based index) if found, otherwise return -1.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node. Last line: target element to search.',
      outputFormat: 'Print the 1-based position of the element if found, otherwise print -1.',
      sampleInput: '3\n10\n20\n30\n20',
      sampleOutput: '2'
    };
  }

  if (lowerTitle.includes('insert a node at the beginning of linked list')) {
    return {
      explanation: 'Insert a new node with given data at the beginning of a linked list, making it the new head.',
      inputFormat: 'First line: n (number of existing nodes). Next n lines: data for each existing node. Last line: data for new node.',
      outputFormat: 'Print the data of all nodes in the list after insertion, space-separated.',
      sampleInput: '2\n20\n30\n10',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('insert a node at the end of linked list')) {
    return {
      explanation: 'Insert a new node with given data at the end of a linked list.',
      inputFormat: 'First line: n (number of existing nodes). Next n lines: data for each existing node. Last line: data for new node.',
      outputFormat: 'Print the data of all nodes in the list after insertion, space-separated.',
      sampleInput: '2\n10\n20\n30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('insert a node at a given position')) {
    return {
      explanation: 'Insert a new node with given data at a specified position (1-based index) in the linked list.',
      inputFormat: 'First line: n (number of existing nodes). Next n lines: data for each existing node. Last two lines: position and data for new node.',
      outputFormat: 'Print the data of all nodes in the list after insertion, space-separated.',
      sampleInput: '2\n10\n30\n2\n20',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('insert a node after a given node')) {
    return {
      explanation: 'Insert a new node with given data after a specified node (identified by its data) in the linked list.',
      inputFormat: 'First line: n (number of existing nodes). Next n lines: data for each existing node. Last two lines: target node data and new node data.',
      outputFormat: 'Print the data of all nodes in the list after insertion, space-separated.',
      sampleInput: '2\n10\n30\n10\n20',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('insert a node before a given node')) {
    return {
      explanation: 'Insert a new node with given data before a specified node (identified by its data) in the linked list.',
      inputFormat: 'First line: n (number of existing nodes). Next n lines: data for each existing node. Last two lines: target node data and new node data.',
      outputFormat: 'Print the data of all nodes in the list after insertion, space-separated.',
      sampleInput: '2\n10\n30\n30\n20',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('delete a node from beginning of linked list')) {
    return {
      explanation: 'Delete the first node from the linked list and update the head pointer.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of remaining nodes, space-separated, or "List is empty" if all nodes are deleted.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '20 30'
    };
  }

  if (lowerTitle.includes('delete a node from the end of a linked list')) {
    return {
      explanation: 'Delete the last node from the linked list while maintaining the links between other nodes.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of remaining nodes, space-separated, or "List is empty" if all nodes are deleted.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '10 20'
    };
  }

  if (lowerTitle.includes('delete a node at a given position')) {
    return {
      explanation: 'Delete the node at a specified position (1-based index) in the linked list.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node. Last line: position to delete.',
      outputFormat: 'Print the data of remaining nodes, space-separated.',
      sampleInput: '3\n10\n20\n30\n2',
      sampleOutput: '10 30'
    };
  }

  if (lowerTitle.includes('delete a node with a given key from a singly linked list')) {
    return {
      explanation: 'Delete the first occurrence of a node with given data from the linked list.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node. Last line: key to delete.',
      outputFormat: 'Print the data of remaining nodes, space-separated.',
      sampleInput: '3\n10\n20\n30\n20',
      sampleOutput: '10 30'
    };
  }

  if (lowerTitle.includes('delete entire linked list')) {
    return {
      explanation: 'Delete all nodes from a linked list and set the head pointer to null.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print "All nodes deleted. List is empty."',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: 'All nodes deleted. List is empty.'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('find the starting point of a cycle in a linked list')) {
    return {
      explanation: 'Detect and find the starting node of a cycle in a linked list using Floyds cycle-finding algorithm.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node. Last line: position to create cycle (0 for no cycle).',
      outputFormat: 'Print the data of the node where cycle starts, or "No cycle found".',
      sampleInput: '5\n1\n2\n3\n4\n5\n3',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('convert circular linked list to linear list')) {
    return {
      explanation: 'Convert a circular linked list to a linear linked list by breaking the cycle at the tail node.',
      inputFormat: 'First line: n (number of nodes). Next n lines: data for each node.',
      outputFormat: 'Print the data of all nodes in the converted linear list, space-separated.',
      sampleInput: '3\n10\n20\n30',
      sampleOutput: '10 20 30'
    };
  }

  if (lowerTitle.includes('merge two sorted linked lists')) {
    return {
      explanation: 'Merge two sorted linked lists into one sorted linked list by comparing nodes and linking them in order.',
      inputFormat: 'First line: n (size of first list). Next n lines: data for first list. Next line: m (size of second list). Next m lines: data for second list.',
      outputFormat: 'Print the data of all nodes in the merged list, space-separated.',
      sampleInput: '2\n10\n30\n2\n20\n40',
      sampleOutput: '10 20 30 40'
    };
  }

  if (lowerTitle.includes('merge two unsorted linked lists')) {
    return {
      explanation: 'Merge two unsorted linked lists by appending the second list to the end of the first list.',
      inputFormat: 'First line: n (size of first list). Next n lines: data for first list. Next line: m (size of second list). Next m lines: data for second list.',
      outputFormat: 'Print the data of all nodes in the merged list, space-separated.',
      sampleInput: '2\n10\n30\n2\n20\n40',
      sampleOutput: '10 30 20 40'
    };
  }

  if (lowerTitle.includes('merge two linked lists alternately')) {
    return {
      explanation: 'Merge two linked lists by alternating nodes from each list until one list is exhausted, then append the remaining nodes.',
      inputFormat: 'First line: n (size of first list). Next n lines: data for first list. Next line: m (size of second list). Next m lines: data for second list.',
      outputFormat: 'Print the data of all nodes in the merged list, space-separated.',
      sampleInput: '2\n10\n30\n2\n20\n40',
      sampleOutput: '10 20 30 40'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this linked list problem by writing efficient code that passes all test cases.',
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

  // Singly Linked List Test Cases
  if (lowerTitle.includes('create a singly linked list')) {
    return [
      { input: '5', expectedOutput: 'Linked list created with node: 5', description: 'Single node creation' },
      { input: '10', expectedOutput: 'Linked list created with node: 10', description: 'Different data value' }
    ];
  }

  if (lowerTitle.includes('insert nodes into a singly linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '10 20 30', description: 'Three nodes inserted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single node inserted' },
      { input: '4\n1\n2\n3\n4', expectedOutput: '1 2 3 4', description: 'Four nodes inserted' }
    ];
  }

  if (lowerTitle.includes('delete a node from a singly linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '20 30', description: 'Delete from three-node list' },
      { input: '1\n5', expectedOutput: 'List is empty', description: 'Delete from single-node list' },
      { input: '2\n10\n20', expectedOutput: '20', description: 'Delete from two-node list' }
    ];
  }

  if (lowerTitle.includes('display a singly linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '10 20 30', description: 'Three-node list' },
      { input: '1\n5', expectedOutput: '5', description: 'Single-node list' },
      { input: '0', expectedOutput: '', description: 'Empty list' }
    ];
  }

  if (lowerTitle.includes('count the number of nodes in a singly linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '3', description: 'Three-node list' },
      { input: '1\n5', expectedOutput: '1', description: 'Single-node list' },
      { input: '0', expectedOutput: '0', description: 'Empty list' },
      { input: '5\n1\n2\n3\n4\n5', expectedOutput: '5', description: 'Five-node list' }
    ];
  }

  if (lowerTitle.includes('create a node dynamically')) {
    return [
      { input: '5', expectedOutput: 'Node created with data: 5', description: 'Create node with data 5' },
      { input: '10', expectedOutput: 'Node created with data: 10', description: 'Create node with data 10' }
    ];
  }

  if (lowerTitle.includes('link multiple nodes together')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '10 20 30', description: 'Three nodes linked' },
      { input: '1\n5', expectedOutput: '5', description: 'Single node' },
      { input: '4\n1\n2\n3\n4', expectedOutput: '1 2 3 4', description: 'Four nodes linked' }
    ];
  }

  if (lowerTitle.includes('initialize head pointer of linked list')) {
    return [
      { input: '2\n10\n20', expectedOutput: 'Head initialized to node with data: 10', description: 'Two-node list' },
      { input: '1\n5', expectedOutput: 'Head initialized to node with data: 5', description: 'Single-node list' }
    ];
  }

  if (lowerTitle.includes('create a linked list from array elements')) {
    return [
      { input: '3\n10 20 30', expectedOutput: '10 20 30', description: 'Three-element array' },
      { input: '1\n5', expectedOutput: '5', description: 'Single-element array' },
      { input: '0', expectedOutput: '', description: 'Empty array' }
    ];
  }

  if (lowerTitle.includes('traverse a linked list iteratively')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '10 20 30', description: 'Three-node list' },
      { input: '1\n5', expectedOutput: '5', description: 'Single-node list' },
      { input: '0', expectedOutput: '', description: 'Empty list' }
    ];
  }

  // Doubly Linked List Test Cases
  if (lowerTitle.includes('create a doubly linked list')) {
    return [
      { input: '5', expectedOutput: 'Doubly linked list created with node: 5', description: 'Single node creation' },
      { input: '10', expectedOutput: 'Doubly linked list created with node: 10', description: 'Different data value' }
    ];
  }

  if (lowerTitle.includes('insert nodes into a doubly linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '10 20 30', description: 'Three nodes inserted' },
      { input: '1\n5', expectedOutput: '5', description: 'Single node inserted' }
    ];
  }

  if (lowerTitle.includes('delete a node from a doubly linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '20 30', description: 'Delete from three-node list' },
      { input: '1\n5', expectedOutput: '', description: 'Delete from single-node list' }
    ];
  }

  if (lowerTitle.includes('traverse a doubly linked list forward')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '10 20 30', description: 'Three-node list' },
      { input: '1\n5', expectedOutput: '5', description: 'Single-node list' }
    ];
  }

  if (lowerTitle.includes('traverse a doubly linked list backward')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '30 20 10', description: 'Three-node list' },
      { input: '1\n5', expectedOutput: '5', description: 'Single-node list' }
    ];
  }

  // Medium Problems Test Cases
  if (lowerTitle.includes('search an element in linked list')) {
    return [
      { input: '3\n10\n20\n30\n20', expectedOutput: '2', description: 'Element found in middle' },
      { input: '3\n10\n20\n30\n10', expectedOutput: '1', description: 'Element found at beginning' },
      { input: '3\n10\n20\n30\n40', expectedOutput: '-1', description: 'Element not found' },
      { input: '1\n5\n5', expectedOutput: '1', description: 'Single node list' }
    ];
  }

  if (lowerTitle.includes('insert a node at the beginning of linked list')) {
    return [
      { input: '2\n20\n30\n10', expectedOutput: '10 20 30', description: 'Insert at beginning of two-node list' },
      { input: '0\n5', expectedOutput: '5', description: 'Insert into empty list' },
      { input: '1\n20\n10', expectedOutput: '10 20', description: 'Insert into single-node list' }
    ];
  }

  if (lowerTitle.includes('insert a node at the end of linked list')) {
    return [
      { input: '2\n10\n20\n30', expectedOutput: '10 20 30', description: 'Insert at end of two-node list' },
      { input: '0\n5', expectedOutput: '5', description: 'Insert into empty list' },
      { input: '1\n10\n20', expectedOutput: '10 20', description: 'Insert into single-node list' }
    ];
  }

  if (lowerTitle.includes('insert a node at a given position')) {
    return [
      { input: '2\n10\n30\n2\n20', expectedOutput: '10 20 30', description: 'Insert in middle position' },
      { input: '2\n10\n30\n1\n5', expectedOutput: '5 10 30', description: 'Insert at beginning position' },
      { input: '2\n10\n30\n3\n40', expectedOutput: '10 30 40', description: 'Insert at end position' }
    ];
  }

  if (lowerTitle.includes('insert a node after a given node')) {
    return [
      { input: '2\n10\n30\n10\n20', expectedOutput: '10 20 30', description: 'Insert after first node' },
      { input: '2\n10\n30\n30\n40', expectedOutput: '10 30 40', description: 'Insert after last node' },
      { input: '1\n10\n10\n20', expectedOutput: '10 20', description: 'Insert after single node' }
    ];
  }

  if (lowerTitle.includes('insert a node before a given node')) {
    return [
      { input: '2\n10\n30\n30\n20', expectedOutput: '10 20 30', description: 'Insert before last node' },
      { input: '2\n10\n30\n10\n5', expectedOutput: '5 10 30', description: 'Insert before first node' },
      { input: '1\n10\n10\n5', expectedOutput: '5 10', description: 'Insert before single node' }
    ];
  }

  if (lowerTitle.includes('delete a node from beginning of linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '20 30', description: 'Delete from three-node list' },
      { input: '1\n5', expectedOutput: 'List is empty', description: 'Delete from single-node list' },
      { input: '2\n10\n20', expectedOutput: '20', description: 'Delete from two-node list' }
    ];
  }

  if (lowerTitle.includes('delete a node from the end of a linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '10 20', description: 'Delete from three-node list' },
      { input: '1\n5', expectedOutput: 'List is empty', description: 'Delete from single-node list' },
      { input: '2\n10\n20', expectedOutput: '10', description: 'Delete from two-node list' }
    ];
  }

  if (lowerTitle.includes('delete a node at a given position')) {
    return [
      { input: '3\n10\n20\n30\n2', expectedOutput: '10 30', description: 'Delete middle node' },
      { input: '3\n10\n20\n30\n1', expectedOutput: '20 30', description: 'Delete first node' },
      { input: '3\n10\n20\n30\n3', expectedOutput: '10 20', description: 'Delete last node' }
    ];
  }

  if (lowerTitle.includes('delete a node with a given key from a singly linked list')) {
    return [
      { input: '3\n10\n20\n30\n20', expectedOutput: '10 30', description: 'Delete middle node' },
      { input: '3\n10\n20\n30\n10', expectedOutput: '20 30', description: 'Delete first node' },
      { input: '3\n10\n20\n30\n40', expectedOutput: '10 20 30', description: 'Delete non-existent node' }
    ];
  }

  if (lowerTitle.includes('delete entire linked list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: 'All nodes deleted. List is empty.', description: 'Delete three-node list' },
      { input: '1\n5', expectedOutput: 'All nodes deleted. List is empty.', description: 'Delete single-node list' }
    ];
  }

  // Hard Problems Test Cases
  if (lowerTitle.includes('find the starting point of a cycle in a linked list')) {
    return [
      { input: '5\n1\n2\n3\n4\n5\n3', expectedOutput: '3', description: 'Cycle starting at node 3' },
      { input: '4\n1\n2\n3\n4\n0', expectedOutput: 'No cycle found', description: 'No cycle in list' },
      { input: '3\n1\n2\n3\n1', expectedOutput: '1', description: 'Cycle starting at head' }
    ];
  }

  if (lowerTitle.includes('convert circular linked list to linear list')) {
    return [
      { input: '3\n10\n20\n30', expectedOutput: '10 20 30', description: 'Three-node circular list' },
      { input: '1\n5', expectedOutput: '5', description: 'Single-node circular list' }
    ];
  }

  if (lowerTitle.includes('merge two sorted linked lists')) {
    return [
      { input: '2\n10\n30\n2\n20\n40', expectedOutput: '10 20 30 40', description: 'Merge two sorted lists' },
      { input: '0\n2\n10\n20', expectedOutput: '10 20', description: 'Merge with empty first list' },
      { input: '2\n10\n20\n0', expectedOutput: '10 20', description: 'Merge with empty second list' }
    ];
  }

  if (lowerTitle.includes('merge two unsorted linked lists')) {
    return [
      { input: '2\n10\n30\n2\n20\n40', expectedOutput: '10 30 20 40', description: 'Append second list to first' },
      { input: '0\n2\n10\n20', expectedOutput: '10 20', description: 'First list empty' },
      { input: '2\n10\n20\n0', expectedOutput: '10 20', description: 'Second list empty' }
    ];
  }

  if (lowerTitle.includes('merge two linked lists alternately')) {
    return [
      { input: '2\n10\n30\n2\n20\n40', expectedOutput: '10 20 30 40', description: 'Alternate merge of equal length lists' },
      { input: '3\n10\n30\n50\n2\n20\n40', expectedOutput: '10 20 30 40 50', description: 'Alternate merge with first list longer' },
      { input: '2\n10\n30\n3\n20\n40\n60', expectedOutput: '10 20 30 40 60', description: 'Alternate merge with second list longer' }
    ];
  }

  // Default test cases
  return [
    { input: '3\n10\n20\n30', expectedOutput: '10 20 30', description: 'Sample linked list' },
    { input: '1\n5', expectedOutput: '5', description: 'Single node list' }
  ];
};

// =============================================
// 4. Code Hints - Clear instructions
// =============================================

const getDefaultCodeForProblem = (title: string, language: string): string => {
  const lowerTitle = title.toLowerCase();
  const comment = language === 'python' ? '#' : '//';

  if (language === 'python') {
    // Singly Linked List Hints
    if (lowerTitle.includes('create a singly linked list')) {
      return `${comment} Define a Node class with data and next attributes, then create a single node.`;
    }

    if (lowerTitle.includes('insert nodes into a singly linked list')) {
      return `${comment} Start with head node, then for each new node, traverse to the end and append it.`;
    }

    if (lowerTitle.includes('delete a node from a singly linked list')) {
      return `${comment} Update head to point to head.next, handling empty list case.`;
    }

    if (lowerTitle.includes('display a singly linked list')) {
      return `${comment} Start at head and traverse through each node using next pointers until reaching None.`;
    }

    if (lowerTitle.includes('count the number of nodes in a singly linked list')) {
      return `${comment} Initialize counter to 0, then increment for each node while traversing the list.`;
    }

    if (lowerTitle.includes('create a node dynamically')) {
      return `${comment} Define a Node class and create an instance with the given data.`;
    }

    if (lowerTitle.includes('link multiple nodes together')) {
      return `${comment} Create nodes and set each node's next pointer to the following node.`;
    }

    if (lowerTitle.includes('initialize head pointer of linked list')) {
      return `${comment} Create the first node and assign it to the head variable.`;
    }

    if (lowerTitle.includes('create a linked list from array elements')) {
      return `${comment} Iterate through the array, creating a new node for each element and linking them.`;
    }

    if (lowerTitle.includes('traverse a linked list iteratively')) {
      return `${comment} Start at head and follow next pointers until reaching the end (None).`;
    }

    // Doubly Linked List Hints
    if (lowerTitle.includes('create a doubly linked list')) {
      return `${comment} Define a Node class with data, next, and prev attributes, then create a single node.`;
    }

    if (lowerTitle.includes('insert nodes into a doubly linked list')) {
      return `${comment} For each new node, set its prev to the current tail and update the tail's next pointer.`;
    }

    if (lowerTitle.includes('delete a node from a doubly linked list')) {
      return `${comment} Update head to head.next and set the new head's prev to None.`;
    }

    if (lowerTitle.includes('traverse a doubly linked list forward')) {
      return `${comment} Start at head and follow next pointers until reaching None.`;
    }

    if (lowerTitle.includes('traverse a doubly linked list backward')) {
      return `${comment} Start at tail and follow prev pointers until reaching None.`;
    }

    // Medium Problems Hints
    if (lowerTitle.includes('search an element in linked list')) {
      return `${comment} Traverse the list while comparing each node's data with the target.`;
    }

    if (lowerTitle.includes('insert a node at the beginning of linked list')) {
      return `${comment} Create new node, set its next to current head, then update head to point to new node.`;
    }

    if (lowerTitle.includes('insert a node at the end of linked list')) {
      return `${comment} Traverse to the last node and set its next pointer to the new node.`;
    }

    if (lowerTitle.includes('insert a node at a given position')) {
      return `${comment} Traverse to the node before the position, then insert the new node by updating pointers.`;
    }

    if (lowerTitle.includes('insert a node after a given node')) {
      return `${comment} Find the target node, then set new node's next to target's next and update target's next.`;
    }

    if (lowerTitle.includes('insert a node before a given node')) {
      return `${comment} Find the node before target, then insert new node by updating next and prev pointers.`;
    }

    if (lowerTitle.includes('delete a node from beginning of linked list')) {
      return `${comment} Update head to head.next and handle the case when list becomes empty.`;
    }

    if (lowerTitle.includes('delete a node from the end of a linked list')) {
      return `${comment} Traverse to the second last node and set its next to None.`;
    }

    if (lowerTitle.includes('delete a node at a given position')) {
      return `${comment} Traverse to the node before the position, then update its next pointer to skip the target node.`;
    }

    if (lowerTitle.includes('delete a node with a given key from a singly linked list')) {
      return `${comment} Traverse the list to find the node, then update the previous node's next pointer.`;
    }

    if (lowerTitle.includes('delete entire linked list')) {
      return `${comment} Traverse the list and set each node's next to None, then set head to None.`;
    }

    // Hard Problems Hints
    if (lowerTitle.includes('find the starting point of a cycle in a linked list')) {
      return `${comment} Use Floyd's cycle-finding algorithm to detect cycle, then find the start node.`;
    }

    if (lowerTitle.includes('convert circular linked list to linear list')) {
      return `${comment} Traverse to find the tail node, then set its next pointer to None.`;
    }

    if (lowerTitle.includes('merge two sorted linked lists')) {
      return `${comment} Compare nodes from both lists and link the smaller one to the result list.`;
    }

    if (lowerTitle.includes('merge two unsorted linked lists')) {
      return `${comment} Traverse to the end of first list and set its next to the head of second list.`;
    }

    if (lowerTitle.includes('merge two linked lists alternately')) {
      return `${comment} Alternate between taking nodes from first and second lists until one is exhausted.`;
    }
  }

  if (language === 'javascript') {
    // Singly Linked List Hints
    if (lowerTitle.includes('create a singly linked list')) {
      return `${comment} Define a Node class with data and next properties, then create a single node.`;
    }

    if (lowerTitle.includes('insert nodes into a singly linked list')) {
      return `${comment} Start with head node, then for each new node, traverse to the end and append it.`;
    }

    if (lowerTitle.includes('delete a node from a singly linked list')) {
      return `${comment} Update head to point to head.next, handling empty list case.`;
    }

    if (lowerTitle.includes('display a singly linked list')) {
      return `${comment} Start at head and traverse through each node using next properties until reaching null.`;
    }

    if (lowerTitle.includes('count the number of nodes in a singly linked list')) {
      return `${comment} Initialize counter to 0, then increment for each node while traversing the list.`;
    }

    // Doubly Linked List Hints
    if (lowerTitle.includes('create a doubly linked list')) {
      return `${comment} Define a Node class with data, next, and prev properties, then create a single node.`;
    }

    if (lowerTitle.includes('insert nodes into a doubly linked list')) {
      return `${comment} For each new node, set its prev to the current tail and update the tail's next property.`;
    }

    // Medium Problems Hints
    if (lowerTitle.includes('search an element in linked list')) {
      return `${comment} Traverse the list while comparing each node's data with the target value.`;
    }

    if (lowerTitle.includes('insert a node at the beginning of linked list')) {
      return `${comment} Create new node, set its next to current head, then update head to point to new node.`;
    }

    if (lowerTitle.includes('merge two sorted linked lists')) {
      return `${comment} Compare nodes from both lists and link the smaller one to the result list.`;
    }
  }

  // Default fallback
  return `${comment} Define appropriate node class and implement the required linked list operations.`;
};

export {
  getProblemDetails,
  getTestCasesForProblem,
  getDefaultCodeForProblem
};
