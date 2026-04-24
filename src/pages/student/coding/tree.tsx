// =============================================
// Binary Tree Problems: Problem Details, Test Cases, and Code Hints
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
  if (lowerTitle.includes('create a binary tree')) {
    return {
      explanation: 'Write a program to create a basic binary tree structure with a root node.',
      inputFormat: 'No input required. The program should create a simple binary tree with a root node and two children.',
      outputFormat: 'Print the tree structure or node values.',
      sampleInput: '',
      sampleOutput: 'Root: 1\nLeft Child: 2\nRight Child: 3'
    };
  }

  if (lowerTitle.includes('create a tree node')) {
    return {
      explanation: 'Write a program to create a single tree node with data, left, and right pointers.',
      inputFormat: 'First line: value for the node.',
      outputFormat: 'Print the node value and its left/right pointers (should be null).',
      sampleInput: '5',
      sampleOutput: 'Node: 5\nLeft: null\nRight: null'
    };
  }

  if (lowerTitle.includes('insert nodes into a binary tree')) {
    return {
      explanation: 'Write a program to insert nodes into a binary tree at specified positions.',
      inputFormat: 'First line: root value. Next lines: parentValue direction childValue (direction is "left" or "right").',
      outputFormat: 'Print the tree structure using inorder traversal.',
      sampleInput: '1\n1 left 2\n1 right 3\n2 left 4',
      sampleOutput: '4 2 1 3'
    };
  }

  if (lowerTitle.includes('represent a tree using pointers')) {
    return {
      explanation: 'Write a program to represent a binary tree using node pointers.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the tree structure using inorder traversal.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '2 1 3'
    };
  }

  if (lowerTitle.includes('display basic tree structure')) {
    return {
      explanation: 'Write a program to display a simple binary tree structure.',
      inputFormat: 'First line: root value. Next lines: parentValue direction childValue.',
      outputFormat: 'Print a simple ASCII representation of the tree.',
      sampleInput: '1\n1 left 2\n1 right 3',
      sampleOutput: '    1\n   / \\\n  2   3'
    };
  }

  if (lowerTitle.includes('create a binary tree using user input')) {
    return {
      explanation: 'Write a program to create a binary tree based on user input for each node.',
      inputFormat: 'First line: n (number of nodes). For each node: value, left child value, right child value (-1 for null).',
      outputFormat: 'Print the tree using inorder traversal.',
      sampleInput: '3\n1 2 3\n2 -1 -1\n3 -1 -1',
      sampleOutput: '2 1 3'
    };
  }

  if (lowerTitle.includes('count total nodes in a binary tree')) {
    return {
      explanation: 'Write a program to count the total number of nodes in a binary tree.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the total number of nodes.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('find maximum element in a binary tree')) {
    return {
      explanation: 'Write a program to find the maximum element in a binary tree.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the maximum element value.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('search an element in a binary tree')) {
    return {
      explanation: 'Write a program to search for an element in a binary tree.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null). Last line: element to search.',
      outputFormat: 'Print "Found" or "Not Found".',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1\n2',
      sampleOutput: 'Found'
    };
  }

  if (lowerTitle.includes('delete a node from a binary tree')) {
    return {
      explanation: 'Write a program to delete a node from a binary tree (replace with deepest rightmost node).',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null). Last line: value to delete.',
      outputFormat: 'Print the tree using inorder traversal after deletion.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1\n2',
      sampleOutput: '3 1'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('create a binary search tree')) {
    return {
      explanation: 'Write a program to create a binary search tree from given elements.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print the BST using inorder traversal.',
      sampleInput: '5\n3 1 4 2 5',
      sampleOutput: '1 2 3 4 5'
    };
  }

  if (lowerTitle.includes('insert an element into bst')) {
    return {
      explanation: 'Write a program to insert an element into a binary search tree.',
      inputFormat: 'First line: n (number of existing elements). Second line: n space-separated integers. Third line: element to insert.',
      outputFormat: 'Print the BST using inorder traversal after insertion.',
      sampleInput: '4\n3 1 4 2\n5',
      sampleOutput: '1 2 3 4 5'
    };
  }

  if (lowerTitle.includes('search an element in bst')) {
    return {
      explanation: 'Write a program to search for an element in a binary search tree.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers. Third line: element to search.',
      outputFormat: 'Print "Found" or "Not Found".',
      sampleInput: '5\n3 1 4 2 5\n4',
      sampleOutput: 'Found'
    };
  }

  if (lowerTitle.includes('find minimum and maximum element in bst')) {
    return {
      explanation: 'Write a program to find the minimum and maximum elements in a binary search tree.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers.',
      outputFormat: 'Print "Minimum: x\nMaximum: y".',
      sampleInput: '5\n3 1 4 2 5',
      sampleOutput: 'Minimum: 1\nMaximum: 5'
    };
  }

  if (lowerTitle.includes('delete a node from bst')) {
    return {
      explanation: 'Write a program to delete a node from a binary search tree while maintaining BST properties.',
      inputFormat: 'First line: n (number of elements). Second line: n space-separated integers. Third line: element to delete.',
      outputFormat: 'Print the BST using inorder traversal after deletion.',
      sampleInput: '5\n3 1 4 2 5\n4',
      sampleOutput: '1 2 3 5'
    };
  }

  if (lowerTitle.includes('inorder traversal of a binary tree')) {
    return {
      explanation: 'Write a program to perform inorder traversal of a binary tree.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the inorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '2 1 3'
    };
  }

  if (lowerTitle.includes('perform inorder traversal using recursion')) {
    return {
      explanation: 'Write a program to perform inorder traversal of a binary tree using recursion.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the inorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '2 1 3'
    };
  }

  if (lowerTitle.includes('perform inorder traversal without recursion')) {
    return {
      explanation: 'Write a program to perform inorder traversal of a binary tree without using recursion (iterative approach).',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the inorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '2 1 3'
    };
  }

  if (lowerTitle.includes('perform preorder traversal of a binary tree')) {
    return {
      explanation: 'Write a program to perform preorder traversal of a binary tree.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the preorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '1 2 3'
    };
  }

  if (lowerTitle.includes('perform preorder traversal using recursion')) {
    return {
      explanation: 'Write a program to perform preorder traversal of a binary tree using recursion.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the preorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '1 2 3'
    };
  }

  if (lowerTitle.includes('perform preorder traversal without recursion')) {
    return {
      explanation: 'Write a program to perform preorder traversal of a binary tree without using recursion (iterative approach).',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the preorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '1 2 3'
    };
  }

  if (lowerTitle.includes('perform postorder traversal of a binary tree')) {
    return {
      explanation: 'Write a program to perform postorder traversal of a binary tree.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the postorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '2 3 1'
    };
  }

  if (lowerTitle.includes('perform postorder traversal using recursion')) {
    return {
      explanation: 'Write a program to perform postorder traversal of a binary tree using recursion.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the postorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '2 3 1'
    };
  }

  if (lowerTitle.includes('perform postorder traversal without recursion')) {
    return {
      explanation: 'Write a program to perform postorder traversal of a binary tree without using recursion (iterative approach).',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the postorder traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '2 3 1'
    };
  }

  if (lowerTitle.includes('perform level order traversal of a binary tree')) {
    return {
      explanation: 'Write a program to perform level order traversal (BFS) of a binary tree.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the level order traversal result.',
      sampleInput: '3\n1 1 2\n2 -1 -1\n3 -1 -1',
      sampleOutput: '1 2 3'
    };
  }

  if (lowerTitle.includes('print binary tree level by level')) {
    return {
      explanation: 'Write a program to print a binary tree level by level (each level on a new line).',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print each level on a separate line.',
      sampleInput: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1',
      sampleOutput: '1\n2 5\n3 4'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('find height of binary tree using level order traversal')) {
    return {
      explanation: 'Write a program to find the height of a binary tree using level order traversal.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the height of the tree.',
      sampleInput: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('print zigzag level order traversal of a binary tree')) {
    return {
      explanation: 'Write a program to print nodes in zigzag level order traversal (first level left to right, next right to left, etc.).',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the zigzag level order traversal.',
      sampleInput: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1',
      sampleOutput: '1 5 2 3 4'
    };
  }

  if (lowerTitle.includes('find height of a binary tree using recursion')) {
    return {
      explanation: 'Write a program to find the height of a binary tree using recursion.',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the height of the tree.',
      sampleInput: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('find height of a binary tree using iterative approach')) {
    return {
      explanation: 'Write a program to find the height of a binary tree using an iterative approach (without recursion).',
      inputFormat: 'First line: n (number of nodes). Next n lines: value leftIndex rightIndex (-1 for null).',
      outputFormat: 'Print the height of the tree.',
      sampleInput: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1',
      sampleOutput: '3'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this binary tree problem by writing efficient code that passes all test cases.',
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
  if (lowerTitle.includes('create a binary tree')) {
    return [
      { input: '', expectedOutput: 'Root: 1\nLeft Child: 2\nRight Child: 3', description: 'Basic binary tree with root and two children' }
    ];
  }

  if (lowerTitle.includes('create a tree node')) {
    return [
      { input: '5', expectedOutput: 'Node: 5\nLeft: null\nRight: null', description: 'Single node with value 5' },
      { input: '10', expectedOutput: 'Node: 10\nLeft: null\nRight: null', description: 'Single node with value 10' }
    ];
  }

  if (lowerTitle.includes('insert nodes into a binary tree')) {
    return [
      { input: '1\n1 left 2\n1 right 3\n2 left 4', expectedOutput: '4 2 1 3', description: 'Insert nodes at specific positions' },
      { input: '10\n10 left 5\n10 right 15\n5 left 3\n5 right 7', expectedOutput: '3 5 7 10 15', description: 'Insert multiple nodes' }
    ];
  }

  if (lowerTitle.includes('represent a tree using pointers')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2 1 3', description: 'Tree with 3 nodes' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 2 4 1 5', description: 'Tree with 5 nodes' }
    ];
  }

  if (lowerTitle.includes('display basic tree structure')) {
    return [
      { input: '1\n1 left 2\n1 right 3', expectedOutput: '    1\n   / \\\n  2   3', description: 'Simple 3-node tree' },
      { input: '1\n1 left 2\n1 right 3\n2 left 4', expectedOutput: '      1\n     / \\\n    2   3\n   /\n  4', description: '4-node tree' }
    ];
  }

  if (lowerTitle.includes('create a binary tree using user input')) {
    return [
      { input: '3\n1 2 3\n2 -1 -1\n3 -1 -1', expectedOutput: '2 1 3', description: '3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 2 4 1 5', description: '5-node tree' }
    ];
  }

  if (lowerTitle.includes('count total nodes in a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '3', description: 'Tree with 3 nodes' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '5', description: 'Tree with 5 nodes' }
    ];
  }

  if (lowerTitle.includes('find maximum element in a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '3', description: 'Max is 3' },
      { input: '5\n10 1 2\n5 -1 -1\n15 -1 -1\n20 -1 -1\n30 -1 -1', expectedOutput: '30', description: 'Max is 30' }
    ];
  }

  if (lowerTitle.includes('search an element in a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1\n2', expectedOutput: 'Found', description: 'Element exists' },
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1\n5', expectedOutput: 'Not Found', description: 'Element does not exist' }
    ];
  }

  if (lowerTitle.includes('delete a node from a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1\n2', expectedOutput: '3 1', description: 'Delete node with value 2' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1\n1', expectedOutput: '3 5 4 2', description: 'Delete root node' }
    ];
  }

  // Medium Problems
  if (lowerTitle.includes('create a binary search tree')) {
    return [
      { input: '5\n3 1 4 2 5', expectedOutput: '1 2 3 4 5', description: 'BST with 5 elements' },
      { input: '3\n5 3 7', expectedOutput: '3 5 7', description: 'BST with 3 elements' }
    ];
  }

  if (lowerTitle.includes('insert an element into bst')) {
    return [
      { input: '4\n3 1 4 2\n5', expectedOutput: '1 2 3 4 5', description: 'Insert 5 into BST' },
      { input: '3\n5 3 7\n4', expectedOutput: '3 4 5 7', description: 'Insert 4 into BST' }
    ];
  }

  if (lowerTitle.includes('search an element in bst')) {
    return [
      { input: '5\n3 1 4 2 5\n4', expectedOutput: 'Found', description: 'Element exists in BST' },
      { input: '5\n3 1 4 2 5\n6', expectedOutput: 'Not Found', description: 'Element does not exist in BST' }
    ];
  }

  if (lowerTitle.includes('find minimum and maximum element in bst')) {
    return [
      { input: '5\n3 1 4 2 5', expectedOutput: 'Minimum: 1\nMaximum: 5', description: 'BST with min 1 and max 5' },
      { input: '3\n5 3 7', expectedOutput: 'Minimum: 3\nMaximum: 7', description: 'BST with min 3 and max 7' }
    ];
  }

  if (lowerTitle.includes('delete a node from bst')) {
    return [
      { input: '5\n3 1 4 2 5\n4', expectedOutput: '1 2 3 5', description: 'Delete node with value 4' },
      { input: '5\n3 1 4 2 5\n3', expectedOutput: '1 2 4 5', description: 'Delete root node' }
    ];
  }

  if (lowerTitle.includes('inorder traversal of a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2 1 3', description: 'Inorder traversal of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 2 4 1 5', description: 'Inorder traversal of 5-node tree' }
    ];
  }

  if (lowerTitle.includes('perform inorder traversal using recursion')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2 1 3', description: 'Recursive inorder traversal' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 2 4 1 5', description: 'Recursive inorder traversal of larger tree' }
    ];
  }

  if (lowerTitle.includes('perform inorder traversal without recursion')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2 1 3', description: 'Iterative inorder traversal' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 2 4 1 5', description: 'Iterative inorder traversal of larger tree' }
    ];
  }

  if (lowerTitle.includes('perform preorder traversal of a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '1 2 3', description: 'Preorder traversal of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '1 2 3 4 5', description: 'Preorder traversal of 5-node tree' }
    ];
  }

  if (lowerTitle.includes('perform preorder traversal using recursion')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '1 2 3', description: 'Recursive preorder traversal' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '1 2 3 4 5', description: 'Recursive preorder traversal of larger tree' }
    ];
  }

  if (lowerTitle.includes('perform preorder traversal without recursion')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '1 2 3', description: 'Iterative preorder traversal' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '1 2 3 4 5', description: 'Iterative preorder traversal of larger tree' }
    ];
  }

  if (lowerTitle.includes('perform postorder traversal of a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2 3 1', description: 'Postorder traversal of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 4 2 5 1', description: 'Postorder traversal of 5-node tree' }
    ];
  }

  if (lowerTitle.includes('perform postorder traversal using recursion')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2 3 1', description: 'Recursive postorder traversal' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 4 2 5 1', description: 'Recursive postorder traversal of larger tree' }
    ];
  }

  if (lowerTitle.includes('perform postorder traversal without recursion')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2 3 1', description: 'Iterative postorder traversal' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 4 2 5 1', description: 'Iterative postorder traversal of larger tree' }
    ];
  }

  if (lowerTitle.includes('perform level order traversal of a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '1 2 3', description: 'Level order traversal of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '1 2 5 3 4', description: 'Level order traversal of 5-node tree' }
    ];
  }

  if (lowerTitle.includes('print binary tree level by level')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '1\n2 3', description: 'Level by level printing of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '1\n2 5\n3 4', description: 'Level by level printing of 5-node tree' }
    ];
  }

  // Hard Problems
  if (lowerTitle.includes('find height of binary tree using level order traversal')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2', description: 'Height of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3', description: 'Height of 5-node tree' }
    ];
  }

  if (lowerTitle.includes('print zigzag level order traversal of a binary tree')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '1 3 2', description: 'Zigzag traversal of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '1 5 2 3 4', description: 'Zigzag traversal of 5-node tree' }
    ];
  }

  if (lowerTitle.includes('find height of a binary tree using recursion')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2', description: 'Recursive height of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3', description: 'Recursive height of 5-node tree' }
    ];
  }

  if (lowerTitle.includes('find height of a binary tree using iterative approach')) {
    return [
      { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2', description: 'Iterative height of 3-node tree' },
      { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3', description: 'Iterative height of 5-node tree' }
    ];
  }

  // Default test cases
  return [
    { input: '3\n1 1 2\n2 -1 -1\n3 -1 -1', expectedOutput: '2 1 3', description: 'Sample inorder traversal' },
    { input: '5\n1 1 2\n2 3 4\n3 -1 -1\n4 -1 -1\n5 -1 -1', expectedOutput: '3 2 4 1 5', description: 'Sample inorder traversal of larger tree' }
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
    if (lowerTitle.includes('create a binary tree')) {
      return `${comment} Define a TreeNode class with val, left, and right attributes. Create a root node and attach left and right children.`;
    }

    if (lowerTitle.includes('create a tree node')) {
      return `${comment} Define a TreeNode class with val, left, and right attributes. Create a node with a user-provided value.`;
    }

    if (lowerTitle.includes('insert nodes into a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive insert function. Insert nodes based on parent value and direction (left/right).`;
    }

    if (lowerTitle.includes('represent a tree using pointers')) {
      return `${comment} Define a TreeNode class and a recursive build_tree function. Use indices to link nodes.`;
    }

    if (lowerTitle.includes('display basic tree structure')) {
      return `${comment} Define a TreeNode class and a print_tree function. Print nodes with indentation to show hierarchy.`;
    }

    if (lowerTitle.includes('create a binary tree using user input')) {
      return `${comment} Define a TreeNode class and a recursive build_tree function. Read node values and indices from input.`;
    }

    if (lowerTitle.includes('count total nodes in a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive count_nodes function. Sum 1 + nodes in left and right subtrees.`;
    }

    if (lowerTitle.includes('find maximum element in a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive find_max function. Compare root value with max of left and right subtrees.`;
    }

    if (lowerTitle.includes('search an element in a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive search function. Return True if the value is found in the tree.`;
    }

    if (lowerTitle.includes('delete a node from a binary tree')) {
      return `${comment} Define a TreeNode class and a delete_node function. Replace the node with the deepest node, then delete the deepest node.`;
    }

    // Medium Problems
    if (lowerTitle.includes('create a binary search tree')) {
      return `${comment} Define a TreeNode class and an insert function. Insert values according to BST rules (left < root < right).`;
    }

    if (lowerTitle.includes('insert an element into bst')) {
      return `${comment} Define a TreeNode class and an insert function. Insert the new value in the correct position.`;
    }

    if (lowerTitle.includes('search an element in bst')) {
      return `${comment} Define a TreeNode class and a search function. Traverse left or right based on value comparison.`;
    }

    if (lowerTitle.includes('find minimum and maximum element in bst')) {
      return `${comment} Define a TreeNode class and find_min/find_max functions. Traverse left for min, right for max.`;
    }

    if (lowerTitle.includes('delete a node from bst')) {
      return `${comment} Define a TreeNode class and a delete_node function. Handle cases: no child, one child, two children (use inorder successor).`;
    }

    if (lowerTitle.includes('inorder traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive inorder function. Traverse left, visit root, traverse right.`;
    }

    if (lowerTitle.includes('perform inorder traversal using recursion')) {
      return `${comment} Define a TreeNode class and a recursive inorder function. Traverse left, visit root, traverse right.`;
    }

    if (lowerTitle.includes('perform inorder traversal without recursion')) {
      return `${comment} Define a TreeNode class and an iterative inorder function. Use a stack to simulate recursion.`;
    }

    if (lowerTitle.includes('perform preorder traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive preorder function. Visit root, traverse left, traverse right.`;
    }

    if (lowerTitle.includes('perform preorder traversal using recursion')) {
      return `${comment} Define a TreeNode class and a recursive preorder function. Visit root, traverse left, traverse right.`;
    }

    if (lowerTitle.includes('perform preorder traversal without recursion')) {
      return `${comment} Define a TreeNode class and an iterative preorder function. Use a stack to simulate recursion.`;
    }

    if (lowerTitle.includes('perform postorder traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive postorder function. Traverse left, traverse right, visit root.`;
    }

    if (lowerTitle.includes('perform postorder traversal using recursion')) {
      return `${comment} Define a TreeNode class and a recursive postorder function. Traverse left, traverse right, visit root.`;
    }

    if (lowerTitle.includes('perform postorder traversal without recursion')) {
      return `${comment} Define a TreeNode class and an iterative postorder function. Use two stacks to simulate recursion.`;
    }

    if (lowerTitle.includes('perform level order traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a level_order function. Use a queue to traverse level by level.`;
    }

    if (lowerTitle.includes('print binary tree level by level')) {
      return `${comment} Define a TreeNode class and a print_level_by_level function. Use a queue to print each level separately.`;
    }

    // Hard Problems
    if (lowerTitle.includes('find height of binary tree using level order traversal')) {
      return `${comment} Define a TreeNode class and a height_level_order function. Use a queue and count levels.`;
    }

    if (lowerTitle.includes('print zigzag level order traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a zigzag_level_order function. Use a queue and alternate direction for each level.`;
    }

    if (lowerTitle.includes('find height of a binary tree using recursion')) {
      return `${comment} Define a TreeNode class and a recursive height_recursive function. Return 1 + max height of left and right subtrees.`;
    }

    if (lowerTitle.includes('find height of a binary tree using iterative approach')) {
      return `${comment} Define a TreeNode class and an iterative height_iterative function. Use a queue and count levels.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems
    if (lowerTitle.includes('create a binary tree')) {
      return `${comment} Define a TreeNode class with val, left, and right attributes. Create a root node and attach left and right children.`;
    }

    if (lowerTitle.includes('create a tree node')) {
      return `${comment} Define a TreeNode class with val, left, and right attributes. Create a node with a user-provided value.`;
    }

    if (lowerTitle.includes('insert nodes into a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive insert function. Insert nodes based on parent value and direction (left/right).`;
    }

    if (lowerTitle.includes('represent a tree using pointers')) {
      return `${comment} Define a TreeNode class and a recursive buildTree function. Use indices to link nodes.`;
    }

    if (lowerTitle.includes('display basic tree structure')) {
      return `${comment} Define a TreeNode class and a printTree function. Print nodes with indentation to show hierarchy.`;
    }

    if (lowerTitle.includes('create a binary tree using user input')) {
      return `${comment} Define a TreeNode class and a recursive buildTree function. Read node values and indices from input.`;
    }

    if (lowerTitle.includes('count total nodes in a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive countNodes function. Sum 1 + nodes in left and right subtrees.`;
    }

    if (lowerTitle.includes('find maximum element in a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive findMax function. Compare root value with max of left and right subtrees.`;
    }

    if (lowerTitle.includes('search an element in a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive search function. Return true if the value is found in the tree.`;
    }

    if (lowerTitle.includes('delete a node from a binary tree')) {
      return `${comment} Define a TreeNode class and a deleteNode function. Replace the node with the deepest node, then delete the deepest node.`;
    }

    // Medium Problems
    if (lowerTitle.includes('create a binary search tree')) {
      return `${comment} Define a TreeNode class and an insert function. Insert values according to BST rules (left < root < right).`;
    }

    if (lowerTitle.includes('insert an element into bst')) {
      return `${comment} Define a TreeNode class and an insert function. Insert the new value in the correct position.`;
    }

    if (lowerTitle.includes('search an element in bst')) {
      return `${comment} Define a TreeNode class and a search function. Traverse left or right based on value comparison.`;
    }

    if (lowerTitle.includes('find minimum and maximum element in bst')) {
      return `${comment} Define a TreeNode class and findMin/findMax functions. Traverse left for min, right for max.`;
    }

    if (lowerTitle.includes('delete a node from bst')) {
      return `${comment} Define a TreeNode class and a deleteNode function. Handle cases: no child, one child, two children (use inorder successor).`;
    }

    if (lowerTitle.includes('inorder traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive inorder function. Traverse left, visit root, traverse right.`;
    }

    if (lowerTitle.includes('perform inorder traversal using recursion')) {
      return `${comment} Define a TreeNode class and a recursive inorder function. Traverse left, visit root, traverse right.`;
    }

    if (lowerTitle.includes('perform inorder traversal without recursion')) {
      return `${comment} Define a TreeNode class and an iterative inorder function. Use a stack to simulate recursion.`;
    }

    if (lowerTitle.includes('perform preorder traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive preorder function. Visit root, traverse left, traverse right.`;
    }

    if (lowerTitle.includes('perform preorder traversal using recursion')) {
      return `${comment} Define a TreeNode class and a recursive preorder function. Visit root, traverse left, traverse right.`;
    }

    if (lowerTitle.includes('perform preorder traversal without recursion')) {
      return `${comment} Define a TreeNode class and an iterative preorder function. Use a stack to simulate recursion.`;
    }

    if (lowerTitle.includes('perform postorder traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a recursive postorder function. Traverse left, traverse right, visit root.`;
    }

    if (lowerTitle.includes('perform postorder traversal using recursion')) {
      return `${comment} Define a TreeNode class and a recursive postorder function. Traverse left, traverse right, visit root.`;
    }

    if (lowerTitle.includes('perform postorder traversal without recursion')) {
      return `${comment} Define a TreeNode class and an iterative postorder function. Use two stacks to simulate recursion.`;
    }

    if (lowerTitle.includes('perform level order traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a levelOrder function. Use a queue to traverse level by level.`;
    }

    if (lowerTitle.includes('print binary tree level by level')) {
      return `${comment} Define a TreeNode class and a printLevelByLevel function. Use a queue to print each level separately.`;
    }

    // Hard Problems
    if (lowerTitle.includes('find height of binary tree using level order traversal')) {
      return `${comment} Define a TreeNode class and a heightLevelOrder function. Use a queue and count levels.`;
    }

    if (lowerTitle.includes('print zigzag level order traversal of a binary tree')) {
      return `${comment} Define a TreeNode class and a zigzagLevelOrder function. Use a queue and alternate direction for each level.`;
    }

    if (lowerTitle.includes('find height of a binary tree using recursion')) {
      return `${comment} Define a TreeNode class and a recursive heightRecursive function. Return 1 + max height of left and right subtrees.`;
    }

    if (lowerTitle.includes('find height of a binary tree using iterative approach')) {
      return `${comment} Define a TreeNode class and an iterative heightIterative function. Use a queue and count levels.`;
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
