// =============================================
// Graph Problems: Problem Details, Test Cases, and Code Hints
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
  if (lowerTitle.includes('create a graph using adjacency list')) {
    return {
      explanation: 'Create a graph using adjacency list representation from given vertices and edges.',
      inputFormat: 'First line: V E (vertices and edges). Next E lines: u v (edge from u to v).',
      outputFormat: 'Print adjacency list representation.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0: 1 2\n1: 0 2\n2: 0 1 3\n3: 2 0'
    };
  }

  if (lowerTitle.includes('represent a graph using vertices and edges')) {
    return {
      explanation: 'Represent a graph by listing its vertices and edges separately.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'First line: Vertices list. Second line: Edges list.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: 'Vertices: 0 1 2 3\nEdges: 0-1 0-2 1-2 2-3 3-0'
    };
  }

  if (lowerTitle.includes('determine whether a graph is directed or undirected')) {
    return {
      explanation: 'Determine if a graph is directed or undirected by checking edge symmetry.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print "Directed" or "Undirected".',
      sampleInput: '3 3\n0 1\n1 2\n0 2',
      sampleOutput: 'Undirected'
    };
  }

  if (lowerTitle.includes('count vertices and edges in a graph')) {
    return {
      explanation: 'Count and print the number of vertices and edges in a graph.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print vertex count and edge count.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: 'Vertices: 4\nEdges: 5'
    };
  }

  if (lowerTitle.includes('represent a graph using adjacency list')) {
    return {
      explanation: 'Convert given edges into adjacency list representation.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print adjacency list.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0: 1 2\n1: 0 2\n2: 0 1 3\n3: 2 0'
    };
  }

  if (lowerTitle.includes('convert adjacency matrix to adjacency list')) {
    return {
      explanation: 'Convert adjacency matrix to adjacency list representation.',
      inputFormat: 'First line: V. Next V lines: matrix row (0s and 1s).',
      outputFormat: 'Print adjacency list.',
      sampleInput: '4\n0 1 1 0\n1 0 1 0\n1 1 0 1\n0 0 1 0',
      sampleOutput: '0: 1 2\n1: 0 2\n2: 0 1 3\n3: 2'
    };
  }

  if (lowerTitle.includes('convert adjacency list to adjacency matrix')) {
    return {
      explanation: 'Convert adjacency list to adjacency matrix representation.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print adjacency matrix.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0 1 1 0\n1 0 1 0\n1 1 0 1\n0 0 1 0'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('print adjacency list representation')) {
    return {
      explanation: 'Print adjacency list with formatted output showing connections.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print formatted adjacency list.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0 -> 1 -> 2\n1 -> 0 -> 2\n2 -> 0 -> 1 -> 3\n3 -> 2 -> 0'
    };
  }

  if (lowerTitle.includes('represent a graph using adjacency matrix')) {
    return {
      explanation: 'Create adjacency matrix from given edges.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print adjacency matrix.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0 1 1 0\n1 0 1 0\n1 1 0 1\n0 0 1 0'
    };
  }

  if (lowerTitle.includes('perform breadth first search traversal')) {
    return {
      explanation: 'Perform BFS traversal starting from vertex 0.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print BFS traversal order.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0 1 2 3'
    };
  }

  if (lowerTitle.includes('bfs starting from given source')) {
    return {
      explanation: 'Perform BFS traversal starting from a given source vertex.',
      inputFormat: 'First line: V E. Next E lines: u v. Last line: source vertex.',
      outputFormat: 'Print BFS traversal order.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n2',
      sampleOutput: '2 0 1 3'
    };
  }

  if (lowerTitle.includes('find shortest path from source using bfs')) {
    return {
      explanation: 'Find shortest path distances from source to all vertices using BFS.',
      inputFormat: 'First line: V E. Next E lines: u v. Last line: source vertex.',
      outputFormat: 'Print distances from source to each vertex.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0',
      sampleOutput: '0: 0\n1: 1\n2: 1\n3: 2'
    };
  }

  if (lowerTitle.includes('find level of each node using bfs')) {
    return {
      explanation: 'Find the level (distance from source) of each node using BFS.',
      inputFormat: 'First line: V E. Next E lines: u v. Last line: source vertex.',
      outputFormat: 'Print each vertex and its level.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0',
      sampleOutput: '0: 0\n1: 1\n2: 1\n3: 2'
    };
  }

  if (lowerTitle.includes('check if graph is connected using bfs')) {
    return {
      explanation: 'Check if all vertices are reachable from any starting vertex using BFS.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print "Connected" or "Not Connected".',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: 'Connected'
    };
  }

  if (lowerTitle.includes('perform dfs traversal of a graph')) {
    return {
      explanation: 'Perform DFS traversal starting from vertex 0.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print DFS traversal order.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0 1 2 3'
    };
  }

  if (lowerTitle.includes('dfs traversal using recursion')) {
    return {
      explanation: 'Implement DFS traversal using recursion.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print DFS traversal order.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0 1 2 3'
    };
  }

  if (lowerTitle.includes('dfs traversal using stack')) {
    return {
      explanation: 'Implement DFS traversal using a stack (iterative approach).',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print DFS traversal order.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: '0 2 3 1'
    };
  }

  if (lowerTitle.includes('find connected components using dfs')) {
    return {
      explanation: 'Find all connected components in a graph using DFS.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print each connected component on a separate line.',
      sampleInput: '5 3\n0 1\n2 3\n4 4',
      sampleOutput: '0 1\n2 3\n4'
    };
  }

  if (lowerTitle.includes('detect cycle in graph using dfs')) {
    return {
      explanation: 'Detect if a graph contains any cycles using DFS.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print "Cycle detected" or "No cycle".',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0',
      sampleOutput: 'Cycle detected'
    };
  }

  if (lowerTitle.includes('count number of connected components in a graph')) {
    return {
      explanation: 'Count the number of connected components in a graph.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print the count of connected components.',
      sampleInput: '5 3\n0 1\n2 3\n4 4',
      sampleOutput: '3'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('print all connected components')) {
    return {
      explanation: 'Print all connected components with their vertices and edges.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print each component with its vertices and edges.',
      sampleInput: '6 4\n0 1\n1 2\n3 4\n5 5',
      sampleOutput: 'Component 1: 0 1 2\nComponent 2: 3 4\nComponent 3: 5'
    };
  }

  if (lowerTitle.includes('check if two vertices are in same component')) {
    return {
      explanation: 'Check if two given vertices belong to the same connected component.',
      inputFormat: 'First line: V E. Next E lines: u v. Last line: u v (vertices to check).',
      outputFormat: 'Print "Same component" or "Different components".',
      sampleInput: '5 3\n0 1\n2 3\n4 4\n0 3',
      sampleOutput: 'Different components'
    };
  }

  if (lowerTitle.includes('detect cycle in an undirected graph')) {
    return {
      explanation: 'Detect cycles in an undirected graph.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print "Cycle detected" or "No cycle".',
      sampleInput: '4 4\n0 1\n1 2\n2 3\n3 0',
      sampleOutput: 'Cycle detected'
    };
  }

  if (lowerTitle.includes('detect cycle in a directed graph')) {
    return {
      explanation: 'Detect cycles in a directed graph.',
      inputFormat: 'First line: V E. Next E lines: u v (directed edges).',
      outputFormat: 'Print "Cycle detected" or "No cycle".',
      sampleInput: '4 4\n0 1\n1 2\n2 3\n3 1',
      sampleOutput: 'Cycle detected'
    };
  }

  if (lowerTitle.includes('detect cycle using bfs')) {
    return {
      explanation: 'Detect cycles in an undirected graph using BFS.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print "Cycle detected" or "No cycle".',
      sampleInput: '4 4\n0 1\n1 2\n2 3\n3 0',
      sampleOutput: 'Cycle detected'
    };
  }

  if (lowerTitle.includes('detect cycle using dfs')) {
    return {
      explanation: 'Detect cycles in an undirected graph using DFS.',
      inputFormat: 'First line: V E. Next E lines: u v.',
      outputFormat: 'Print "Cycle detected" or "No cycle".',
      sampleInput: '4 4\n0 1\n1 2\n2 3\n3 0',
      sampleOutput: 'Cycle detected'
    };
  }

  if (lowerTitle.includes('check if graph is bipartite')) {
    return {
      explanation: 'Determine whether a graph is bipartite using BFS or DFS coloring.',
      inputFormat: 'First line: V E. Next E lines: u v representing edges.',
      outputFormat: 'Print "Bipartite" if the graph is bipartite, otherwise print "Not Bipartite".',
      sampleInput: '4 4\n0 1\n1 2\n2 3\n3 0',
      sampleOutput: 'Bipartite'
    };
  }

  if (lowerTitle.includes('find shortest path in an unweighted graph')) {
    return {
      explanation: 'Find the shortest path between two vertices in an unweighted graph.',
      inputFormat: 'First line: V E. Next E lines: u v. Last line: source destination.',
      outputFormat: 'Print the shortest path or "No path exists".',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0 3',
      sampleOutput: '0 2 3'
    };
  }

  if (lowerTitle.includes('find shortest distance from source to all vertices')) {
    return {
      explanation: 'Find shortest distances from a source vertex to all other vertices.',
      inputFormat: 'First line: V E. Next E lines: u v. Last line: source vertex.',
      outputFormat: 'Print distances from source to each vertex.',
      sampleInput: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0',
      sampleOutput: '0: 0\n1: 1\n2: 1\n3: 2'
    };
  }

  if (lowerTitle.includes('print shortest path from source to destination')) {
    return {
      explanation: 'Print the shortest path from source to destination vertex.',
      inputFormat: 'First line: V E. Next E lines: u v. Last line: source destination.',
      outputFormat: 'Print the shortest path or "No path exists".',
      sampleInput: '5 6\n0 1\n0 2\n1 3\n2 3\n3 4\n1 4\n0 4',
      sampleOutput: '0 1 3 4'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this graph problem by writing efficient code that passes all test cases.',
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
  if (lowerTitle.includes('create a graph using adjacency list')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0: 1 2\n1: 0 2\n2: 0 1 3\n3: 2 0', description: 'Basic undirected graph' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0: 1\n1: 0 2\n2: 1', description: 'Linear graph' }
    ];
  }

  if (lowerTitle.includes('represent a graph using vertices and edges')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: 'Vertices: 0 1 2 3\nEdges: 0-1 0-2 1-2 2-3 3-0', description: 'Basic undirected graph' },
      { input: '3 2\n0 1\n1 2', expectedOutput: 'Vertices: 0 1 2\nEdges: 0-1 1-2', description: 'Linear graph' }
    ];
  }

  if (lowerTitle.includes('determine whether a graph is directed or undirected')) {
    return [
     {
       input: '3 4\n0 1\n1 0\n1 2\n2 1',
       expectedOutput: 'Undirected',
       description: 'Edges are symmetric'
      },
     {
       input: '3 3\n0 1\n1 2\n2 0',
       expectedOutput: 'Directed',
       description: 'Edges are not symmetric'
      }
    ];
  }

  if (lowerTitle.includes('count vertices and edges in a graph')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: 'Vertices: 4\nEdges: 5', description: 'Basic graph' },
      { input: '3 0', expectedOutput: 'Vertices: 3\nEdges: 0', description: 'Graph with no edges' }
    ];
  }

  if (lowerTitle.includes('represent a graph using adjacency list')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0: 1 2\n1: 0 2\n2: 0 1 3\n3: 2 0', description: 'Basic undirected graph' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0: 1\n1: 0 2\n2: 1', description: 'Linear graph' }
    ];
  }

  if (lowerTitle.includes('convert adjacency matrix to adjacency list')) {
    return [
      { input: '4\n0 1 1 0\n1 0 1 0\n1 1 0 1\n0 0 1 0', expectedOutput: '0: 1 2\n1: 0 2\n2: 0 1 3\n3: 2', description: 'Basic adjacency matrix' },
      { input: '3\n0 1 0\n1 0 1\n0 1 0', expectedOutput: '0: 1\n1: 0 2\n2: 1', description: 'Linear graph matrix' }
    ];
  }

  if (lowerTitle.includes('convert adjacency list to adjacency matrix')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 1 1 0\n1 0 1 0\n1 1 0 1\n0 0 1 0', description: 'Basic undirected graph' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0 1 0\n1 0 1\n0 1 0', description: 'Linear graph' }
    ];
  }

  // Medium Problems
  if (lowerTitle.includes('print adjacency list representation')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 -> 1 -> 2\n1 -> 0 -> 2\n2 -> 0 -> 1 -> 3\n3 -> 2 -> 0', description: 'Basic undirected graph' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0 -> 1\n1 -> 0 -> 2\n2 -> 1', description: 'Linear graph' }
    ];
  }

  if (lowerTitle.includes('represent a graph using adjacency matrix')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 1 1 0\n1 0 1 0\n1 1 0 1\n0 0 1 0', description: 'Basic undirected graph' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0 1 0\n1 0 1\n0 1 0', description: 'Linear graph' }
    ];
  }

  if (lowerTitle.includes('perform breadth first search traversal')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 1 2 3', description: 'Basic BFS traversal' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0 1 2', description: 'Linear graph BFS' }
    ];
  }

  if (lowerTitle.includes('bfs starting from given source')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n2', expectedOutput: '2 0 1 3', description: 'BFS from vertex 2' },
      { input: '3 2\n0 1\n1 2\n0', expectedOutput: '0 1 2', description: 'BFS from vertex 0' }
    ];
  }

  if (lowerTitle.includes('find shortest path from source using bfs')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0', expectedOutput: '0: 0\n1: 1\n2: 1\n3: 2', description: 'Shortest paths from vertex 0' },
      { input: '5 4\n0 1\n1 2\n2 3\n3 4\n1', expectedOutput: '0: 1\n1: 0\n2: 1\n3: 2\n4: 3', description: 'Shortest paths from vertex 1' }
    ];
  }

  if (lowerTitle.includes('find level of each node using bfs')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0', expectedOutput: '0: 0\n1: 1\n2: 1\n3: 2', description: 'Levels from vertex 0' },
      { input: '5 4\n0 1\n1 2\n2 3\n3 4\n1', expectedOutput: '0: 1\n1: 0\n2: 1\n3: 2\n4: 3', description: 'Levels from vertex 1' }
    ];
  }

  if (lowerTitle.includes('check if graph is connected using bfs')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: 'Connected', description: 'Connected graph' },
      { input: '5 3\n0 1\n2 3\n4 4', expectedOutput: 'Not Connected', description: 'Disconnected graph' }
    ];
  }

  if (lowerTitle.includes('perform dfs traversal of a graph')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 1 2 3', description: 'Basic DFS traversal' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0 1 2', description: 'Linear graph DFS' }
    ];
  }

  if (lowerTitle.includes('dfs traversal using recursion')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 1 2 3', description: 'Recursive DFS traversal' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0 1 2', description: 'Linear graph recursive DFS' }
    ];
  }

  if (lowerTitle.includes('dfs traversal using stack')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 2 3 1', description: 'Stack-based DFS traversal' },
      { input: '3 2\n0 1\n1 2', expectedOutput: '0 1 2', description: 'Linear graph stack-based DFS' }
    ];
  }

  if (lowerTitle.includes('find connected components using dfs')) {
    return [
      { input: '5 3\n0 1\n2 3\n4 4', expectedOutput: '0 1\n2 3\n4', description: 'Three connected components' },
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 1 2 3', description: 'Single connected component' }
    ];
  }

  if (lowerTitle.includes('detect cycle in graph using dfs')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: 'Cycle detected', description: 'Graph with cycle' },
      { input: '3 2\n0 1\n1 2', expectedOutput: 'No cycle', description: 'Graph without cycle' }
    ];
  }

  if (lowerTitle.includes('count number of connected components in a graph')) {
    return [
      { input: '5 3\n0 1\n2 3\n4 4', expectedOutput: '3', description: 'Three connected components' },
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '1', description: 'Single connected component' }
    ];
  }

  // Hard Problems
  if (lowerTitle.includes('print all connected components')) {
    return [
      { input: '6 4\n0 1\n1 2\n3 4\n5 5', expectedOutput: '0 1 2\n3 4\n5', description: 'Three components' },
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0', expectedOutput: '0 1 2 3', description: 'Single component' }
    ];
  }

  if (lowerTitle.includes('check if two vertices are in same component')) {
    return [
      { input: '5 3\n0 1\n2 3\n4 4\n0 3', expectedOutput: 'Different components', description: 'Vertices in different components' },
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0 2', expectedOutput: 'Same component', description: 'Vertices in same component' }
    ];
  }

  if (lowerTitle.includes('detect cycle in an undirected graph')) {
    return [
      { input: '4 4\n0 1\n1 2\n2 3\n3 0', expectedOutput: 'Cycle detected', description: 'Undirected graph with cycle' },
      { input: '3 2\n0 1\n1 2', expectedOutput: 'No cycle', description: 'Undirected graph without cycle' }
    ];
  }

  if (lowerTitle.includes('detect cycle in a directed graph')) {
    return [
      { input: '4 4\n0 1\n1 2\n2 3\n3 1', expectedOutput: 'Cycle detected', description: 'Directed graph with cycle' },
      { input: '3 3\n0 1\n1 2\n0 2', expectedOutput: 'No cycle', description: 'Directed graph without cycle' }
    ];
  }

  if (lowerTitle.includes('detect cycle using bfs')) {
    return [
      { input: '4 4\n0 1\n1 2\n2 3\n3 0', expectedOutput: 'Cycle detected', description: 'Undirected graph with cycle detected by BFS' },
      { input: '3 2\n0 1\n1 2', expectedOutput: 'No cycle', description: 'Undirected graph without cycle detected by BFS' }
    ];
  }

  if (lowerTitle.includes('detect cycle using dfs')) {
    return [
      { input: '4 4\n0 1\n1 2\n2 3\n3 0', expectedOutput: 'Cycle detected', description: 'Undirected graph with cycle detected by DFS' },
      { input: '3 2\n0 1\n1 2', expectedOutput: 'No cycle', description: 'Undirected graph without cycle detected by DFS' }
    ];
  }

  if (lowerTitle.includes('check if graph is bipartite')) {
    return [
     {
       input: '4 4\n0 1\n1 2\n2 3\n3 0',
       expectedOutput: 'Bipartite',
       description: 'Even cycle graph'
      },
     {
       input: '3 3\n0 1\n1 2\n2 0',
       expectedOutput: 'Not Bipartite',
       description: 'Odd cycle graph'
      },
     {
       input: '5 4\n0 1\n0 2\n3 4\n2 3',
       expectedOutput: 'Bipartite',
       description: 'Disconnected bipartite graph'
      },
     {
       input: '5 5\n0 1\n1 2\n2 3\n3 4\n4 1',
       expectedOutput: 'Not Bipartite',
       description: 'Graph containing odd cycle'
      },
     {
       input: '2 1\n0 1',
       expectedOutput: 'Bipartite',
       description: 'Simple two-node graph'
      }
    ];
  }

  if (lowerTitle.includes('find shortest path in an unweighted graph')) {
   return [
     {
       input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0 3',
       expectedOutput: '0 3',
       description: 'Direct edge gives shortest path'
      },
     {
       input: '5 4\n0 1\n1 2\n2 3\n3 4\n0 4',
       expectedOutput: '0 1 2 3 4',
       description: 'Shortest path in a linear graph'
      }
    ];
  }

  if (lowerTitle.includes('find shortest distance from source to all vertices')) {
    return [
      { input: '4 5\n0 1\n0 2\n1 2\n2 3\n3 0\n0', expectedOutput: '0: 0\n1: 1\n2: 1\n3: 2', description: 'Shortest distances from vertex 0' },
      { input: '5 4\n0 1\n1 2\n2 3\n3 4\n1', expectedOutput: '0: 1\n1: 0\n2: 1\n3: 2\n4: 3', description: 'Shortest distances from vertex 1' }
    ];
  }

  if (lowerTitle.includes('print shortest path from source to destination')) {
    return [
      { input: '5 6\n0 1\n0 2\n1 3\n2 3\n3 4\n1 4\n0 4', expectedOutput: '0 1 3 4', description: 'Shortest path from 0 to 4' },
      { input: '4 3\n0 1\n1 2\n2 3\n0 3', expectedOutput: '0 1 2 3', description: 'Shortest path in a linear graph' }
    ];
  }

  // Default test cases
  return [
    { input: '3 2\n0 1\n1 2', expectedOutput: '0 1 2', description: 'Sample input 1' },
    { input: '4 4\n0 1\n1 2\n2 3\n3 0', expectedOutput: 'Cycle detected', description: 'Sample input 2' }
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
    if (lowerTitle.includes('create a graph using adjacency list')) {
      return `${comment} Read the number of vertices and edges, then build an adjacency list by adding each edge to the list of its vertices.`;
    }

    if (lowerTitle.includes('represent a graph using vertices and edges')) {
      return `${comment} Read the number of vertices and edges, then print the list of vertices and edges.`;
    }

    if (lowerTitle.includes('determine whether a graph is directed or undirected')) {
      return `${comment} Check if for every edge (u, v), there exists a reverse edge (v, u). If not, the graph is directed.`;
    }

    if (lowerTitle.includes('count vertices and edges in a graph')) {
      return `${comment} Simply print the number of vertices and edges as given in the input.`;
    }

    if (lowerTitle.includes('represent a graph using adjacency list')) {
      return `${comment} Read the number of vertices and edges, then build an adjacency list by adding each edge to the list of its vertices.`;
    }

    if (lowerTitle.includes('convert adjacency matrix to adjacency list')) {
      return `${comment} For each row in the matrix, add the column index to the adjacency list of the row index if the value is 1.`;
    }

    if (lowerTitle.includes('convert adjacency list to adjacency matrix')) {
      return `${comment} Initialize a VxV matrix with zeros, then set matrix[u][v] = 1 for each edge (u, v) in the adjacency list.`;
    }

    // Medium Problems
    if (lowerTitle.includes('print adjacency list representation')) {
      return `${comment} Build an adjacency list and print each vertex followed by its neighbors.`;
    }

    if (lowerTitle.includes('represent a graph using adjacency matrix')) {
      return `${comment} Initialize a VxV matrix with zeros, then set matrix[u][v] = 1 for each edge (u, v).`;
    }

    if (lowerTitle.includes('perform breadth first search traversal')) {
      return `${comment} Use a queue to traverse the graph level by level, starting from vertex 0.`;
    }

    if (lowerTitle.includes('bfs starting from given source')) {
      return `${comment} Use a queue to traverse the graph level by level, starting from the given source vertex.`;
    }

    if (lowerTitle.includes('find shortest path from source using bfs')) {
      return `${comment} Use BFS to calculate the shortest distance from the source to all vertices.`;
    }

    if (lowerTitle.includes('find level of each node using bfs')) {
      return `${comment} Use BFS to assign a level to each vertex based on its distance from the source.`;
    }

    if (lowerTitle.includes('check if graph is connected using bfs')) {
      return `${comment} Use BFS to check if all vertices are reachable from vertex 0.`;
    }

    if (lowerTitle.includes('perform dfs traversal of a graph')) {
      return `${comment} Use a stack to traverse the graph depth-first, starting from vertex 0.`;
    }

    if (lowerTitle.includes('dfs traversal using recursion')) {
      return `${comment} Implement DFS recursively, visiting each neighbor of the current vertex.`;
    }

    if (lowerTitle.includes('dfs traversal using stack')) {
      return `${comment} Use a stack to simulate DFS, pushing neighbors in reverse order to visit them in order.`;
    }

    if (lowerTitle.includes('find connected components using dfs')) {
      return `${comment} Use DFS to find all connected components in the graph.`;
    }

    if (lowerTitle.includes('detect cycle in graph using dfs')) {
      return `${comment} Use DFS to detect cycles by checking for back edges (edges to already visited vertices that are not the parent).`;
    }

    if (lowerTitle.includes('count number of connected components in a graph')) {
      return `${comment} Use DFS to count the number of connected components in the graph.`;
    }

    // Hard Problems
    if (lowerTitle.includes('print all connected components')) {
      return `${comment} Use DFS to find and print all connected components in the graph.`;
    }

    if (lowerTitle.includes('check if two vertices are in same component')) {
      return `${comment} Use DFS or BFS to check if the two vertices are in the same connected component.`;
    }

    if (lowerTitle.includes('detect cycle in an undirected graph')) {
      return `${comment} Use DFS to detect cycles by checking for back edges (edges to already visited vertices that are not the parent).`;
    }

    if (lowerTitle.includes('detect cycle in a directed graph')) {
      return `${comment} Use DFS with a recursion stack to detect cycles in a directed graph.`;
    }

    if (lowerTitle.includes('detect cycle using bfs')) {
      return `${comment} Use BFS to detect cycles by checking for back edges (edges to already visited vertices that are not the parent).`;
    }

    if (lowerTitle.includes('detect cycle using dfs')) {
      return `${comment} Use DFS to detect cycles by checking for back edges (edges to already visited vertices that are not the parent).`;
    }

    if (lowerTitle.includes('check if graph is bipartite')) {
      return `${comment} Use two-coloring with BFS or DFS. Start from any vertex, assign it a color (say 0), and color all its neighbors with the opposite color (1). Continue traversing the graph; if you ever find an edge connecting two vertices with the same color, the graph is not bipartite. If you finish without conflicts (checking all components), the graph is bipartite..`;
    }

    if (lowerTitle.includes('find shortest path in an unweighted graph')) {
      return `${comment} Use BFS to find the shortest path from the source to the destination in an unweighted graph.`;
    }

    if (lowerTitle.includes('find shortest distance from source to all vertices')) {
      return `${comment} Use BFS to calculate the shortest distance from the source to all vertices.`;
    }

    if (lowerTitle.includes('print shortest path from source to destination')) {
      return `${comment} Use BFS to find and print the shortest path from the source to the destination.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems
    if (lowerTitle.includes('create a graph using adjacency list')) {
      return `${comment} Read the number of vertices and edges, then build an adjacency list by adding each edge to the list of its vertices.`;
    }

    if (lowerTitle.includes('represent a graph using vertices and edges')) {
      return `${comment} Read the number of vertices and edges, then print the list of vertices and edges.`;
    }

    if (lowerTitle.includes('determine whether a graph is directed or undirected')) {
      return `${comment} Check if for every edge (u, v), there exists a reverse edge (v, u). If not, the graph is directed.`;
    }

    if (lowerTitle.includes('count vertices and edges in a graph')) {
      return `${comment} Simply print the number of vertices and edges as given in the input.`;
    }

    if (lowerTitle.includes('represent a graph using adjacency list')) {
      return `${comment} Read the number of vertices and edges, then build an adjacency list by adding each edge to the list of its vertices.`;
    }

    if (lowerTitle.includes('convert adjacency matrix to adjacency list')) {
      return `${comment} For each row in the matrix, add the column index to the adjacency list of the row index if the value is 1.`;
    }

    if (lowerTitle.includes('convert adjacency list to adjacency matrix')) {
      return `${comment} Initialize a VxV matrix with zeros, then set matrix[u][v] = 1 for each edge (u, v) in the adjacency list.`;
    }

    // Medium Problems
    if (lowerTitle.includes('print adjacency list representation')) {
      return `${comment} Build an adjacency list and print each vertex followed by its neighbors.`;
    }

    if (lowerTitle.includes('represent a graph using adjacency matrix')) {
      return `${comment} Initialize a VxV matrix with zeros, then set matrix[u][v] = 1 for each edge (u, v).`;
    }

    if (lowerTitle.includes('perform breadth first search traversal')) {
      return `${comment} Use a queue to traverse the graph level by level, starting from vertex 0.`;
    }

    if (lowerTitle.includes('bfs starting from given source')) {
      return `${comment} Use a queue to traverse the graph level by level, starting from the given source vertex.`;
    }

    if (lowerTitle.includes('find shortest path from source using bfs')) {
      return `${comment} Use BFS to calculate the shortest distance from the source to all vertices.`;
    }

    if (lowerTitle.includes('find level of each node using bfs')) {
      return `${comment} Use BFS to assign a level to each vertex based on its distance from the source.`;
    }

    if (lowerTitle.includes('check if graph is connected using bfs')) {
      return `${comment} Use BFS to check if all vertices are reachable from vertex 0.`;
    }

    if (lowerTitle.includes('perform dfs traversal of a graph')) {
      return `${comment} Use a stack to traverse the graph depth-first, starting from vertex 0.`;
    }

    if (lowerTitle.includes('dfs traversal using recursion')) {
      return `${comment} Implement DFS recursively, visiting each neighbor of the current vertex.`;
    }

    if (lowerTitle.includes('dfs traversal using stack')) {
      return `${comment} Use a stack to simulate DFS, pushing neighbors in reverse order to visit them in order.`;
    }

    if (lowerTitle.includes('find connected components using dfs')) {
      return `${comment} Use DFS to find all connected components in the graph.`;
    }

    if (lowerTitle.includes('detect cycle in graph using dfs')) {
      return `${comment} Use DFS to detect cycles by checking for back edges (edges to already visited vertices that are not the parent).`;
    }

    if (lowerTitle.includes('count number of connected components in a graph')) {
      return `${comment} Use DFS to count the number of connected components in the graph.`;
    }

    // Hard Problems
    if (lowerTitle.includes('print all connected components')) {
      return `${comment} Use DFS to find and print all connected components in the graph.`;
    }

    if (lowerTitle.includes('check if two vertices are in same component')) {
      return `${comment} Use DFS or BFS to check if the two vertices are in the same connected component.`;
    }

    if (lowerTitle.includes('detect cycle in an undirected graph')) {
      return `${comment} Use DFS to detect cycles by checking for back edges (edges to already visited vertices that are not the parent).`;
    }

    if (lowerTitle.includes('detect cycle in a directed graph')) {
      return `${comment} Use DFS with a recursion stack to detect cycles in a directed graph.`;
    }

    if (lowerTitle.includes('detect cycle using bfs')) {
      return `${comment} Use BFS to detect cycles by checking for back edges (edges to already visited vertices that are not the parent).`;
    }

    if (lowerTitle.includes('detect cycle using dfs')) {
      return `${comment} Use DFS to detect cycles by checking for back edges (edges to already visited vertices that are not the parent).`;
    }

    if (lowerTitle.includes('check if graph is bipartite')) {
      return `${comment} Use two-coloring with BFS or DFS. Start from any vertex, assign it a color (say 0), and color all its neighbors with the opposite color (1). Continue traversing the graph; if you ever find an edge connecting two vertices with the same color, the graph is not bipartite. If you finish without conflicts (checking all components), the graph is bipartite.`;
    }

    if (lowerTitle.includes('find shortest path in an unweighted graph')) {
      return `${comment} Use BFS to find the shortest path from the source to the destination in an unweighted graph.`;
    }

    if (lowerTitle.includes('find shortest distance from source to all vertices')) {
      return `${comment} Use BFS to calculate the shortest distance from the source to all vertices.`;
    }

    if (lowerTitle.includes('print shortest path from source to destination')) {
      return `${comment} Use BFS to find and print the shortest path from the source to the destination.`;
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
