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
  if (lowerTitle.includes('read a string and print it')) {
    return {
      explanation: 'Write a program to read a string and print it as-is.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the input string exactly as received.',
      sampleInput: 'Hello World',
      sampleOutput: 'Hello World'
    };
  }

  if (lowerTitle.includes('traverse a string character by character')) {
    return {
      explanation: 'Write a program to traverse a string and print each character on a new line.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print each character of the string on a separate line.',
      sampleInput: 'Hello',
      sampleOutput: 'H\ne\nl\nl\no'
    };
  }

  if (lowerTitle.includes('print characters at even indices')) {
    return {
      explanation: 'Write a program to print characters at even indices (0-based) of a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print characters at even indices separated by spaces.',
      sampleInput: 'Hello',
      sampleOutput: 'H l o'
    };
  }

  if (lowerTitle.includes('print characters at odd indices')) {
    return {
      explanation: 'Write a program to print characters at odd indices (0-based) of a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print characters at odd indices separated by spaces.',
      sampleInput: 'Hello',
      sampleOutput: 'e l'
    };
  }

  if (lowerTitle.includes('find the length of a string without using built-in functions')) {
    return {
      explanation: 'Write a program to calculate the length of a string without using any built-in length functions.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the length of the string as an integer.',
      sampleInput: 'Hello',
      sampleOutput: '5'
    };
  }

  if (lowerTitle.includes('copy one string to another')) {
    return {
      explanation: 'Write a program to copy one string to another without using built-in functions.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the copied string.',
      sampleInput: 'Hello',
      sampleOutput: 'Hello'
    };
  }

  if (lowerTitle.includes('find the most frequent character')) {
    return {
      explanation: 'Write a program to find the most frequent character in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the most frequent character. If multiple characters have the same highest frequency, print the first one encountered.',
      sampleInput: 'hello',
      sampleOutput: 'l'
    };
  }

  if (lowerTitle.includes('find the least frequent character')) {
    return {
      explanation: 'Write a program to find the least frequent character in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the least frequent character. If multiple characters have the same lowest frequency, print the first one encountered.',
      sampleInput: 'hello',
      sampleOutput: 'h'
    };
  }

  if (lowerTitle.includes('print duplicate characters')) {
    return {
      explanation: 'Write a program to print all duplicate characters in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print all duplicate characters separated by spaces, in the order they first appear as duplicates.',
      sampleInput: 'hello',
      sampleOutput: 'l'
    };
  }

  if (lowerTitle.includes('reverse a string')) {
    return {
      explanation: 'Write a program to reverse a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the reversed string.',
      sampleInput: 'Hello',
      sampleOutput: 'olleH'
    };
  }

  if (lowerTitle.includes('reverse a string using recursion')) {
    return {
      explanation: 'Write a program to reverse a string using recursion.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the reversed string.',
      sampleInput: 'Hello',
      sampleOutput: 'olleH'
    };
  }

  if (lowerTitle.includes('reverse words in a sentence')) {
    return {
      explanation: 'Write a program to reverse the order of words in a sentence.',
      inputFormat: 'A single line containing a sentence.',
      outputFormat: 'Print the sentence with words in reverse order.',
      sampleInput: 'Hello World',
      sampleOutput: 'World Hello'
    };
  }

  if (lowerTitle.includes('reverse each word in a sentence')) {
    return {
      explanation: 'Write a program to reverse each word in a sentence while maintaining word order.',
      inputFormat: 'A single line containing a sentence.',
      outputFormat: 'Print the sentence with each word reversed.',
      sampleInput: 'Hello World',
      sampleOutput: 'olleH dlroW'
    };
  }

  if (lowerTitle.includes('reverse a string without using extra space')) {
    return {
      explanation: 'Write a program to reverse a string in-place without using extra space.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the reversed string.',
      sampleInput: 'Hello',
      sampleOutput: 'olleH'
    };
  }

  if (lowerTitle.includes('check whether a string is palindrome')) {
    return {
      explanation: 'Write a program to check if a string is a palindrome.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print "Palindrome" if the string is a palindrome, otherwise print "Not Palindrome".',
      sampleInput: 'madam',
      sampleOutput: 'Palindrome'
    };
  }

  // Medium Problems
  if (lowerTitle.includes('find maximum occurring vowel')) {
    return {
      explanation: 'Write a program to find the maximum occurring vowel in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the maximum occurring vowel. If no vowels are present, print "No vowels". If multiple vowels have the same highest frequency, print the first one encountered.',
      sampleInput: 'hello world',
      sampleOutput: 'o'
    };
  }

  if (lowerTitle.includes('remove vowels from a string')) {
    return {
      explanation: 'Write a program to remove all vowels from a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the string with all vowels removed.',
      sampleInput: 'hello world',
      sampleOutput: 'hll wrld'
    };
  }

  if (lowerTitle.includes('count total substrings')) {
    return {
      explanation: 'Write a program to count the total number of substrings in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the total number of possible substrings.',
      sampleInput: 'abc',
      sampleOutput: '6'
    };
  }

  if (lowerTitle.includes('print all subsequences of a string')) {
    return {
      explanation: 'Write a program to print all possible subsequences of a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print all subsequences, one per line, in any order.',
      sampleInput: 'abc',
      sampleOutput: 'a\nb\nc\nab\nac\nbc\nabc\n'
    };
  }

  if (lowerTitle.includes('count total subsequences')) {
    return {
      explanation: 'Write a program to count the total number of possible subsequences of a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the total number of possible subsequences (excluding the empty subsequence).',
      sampleInput: 'abc',
      sampleOutput: '7'
    };
  }

  if (lowerTitle.includes('check if one string is a subsequence of another')) {
    return {
      explanation: 'Write a program to check if one string is a subsequence of another string.',
      inputFormat: 'First line: string1. Second line: string2.',
      outputFormat: 'Print "Yes" if string2 is a subsequence of string1, otherwise print "No".',
      sampleInput: 'abcde\nace',
      sampleOutput: 'Yes'
    };
  }

  if (lowerTitle.includes('find longest substring without repeating characters')) {
    return {
      explanation: 'Write a program to find the length of the longest substring without repeating characters.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the length of the longest substring without repeating characters.',
      sampleInput: 'abcabcbb',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('find longest substring with all distinct characters')) {
    return {
      explanation: 'Write a program to find the length of the longest substring with all distinct characters.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the length of the longest substring with all distinct characters.',
      sampleInput: 'abcabcbb',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('find longest palindromic substring')) {
    return {
      explanation: 'Write a program to find the longest palindromic substring in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the longest palindromic substring. If there are multiple substrings of the same maximum length, print the first one encountered.',
      sampleInput: 'babad',
      sampleOutput: 'bab'
    };
  }

  if (lowerTitle.includes('find length of longest substring with same characters')) {
    return {
      explanation: 'Write a program to find the length of the longest substring with all characters the same.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the length of the longest substring with all characters the same.',
      sampleInput: 'aabbbcc',
      sampleOutput: '3'
    };
  }

  if (lowerTitle.includes('perform run-length encoding')) {
    return {
      explanation: 'Write a program to perform run-length encoding on a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the run-length encoded string.',
      sampleInput: 'aaabbbcc',
      sampleOutput: 'a3b3c2'
    };
  }

  // Hard Problems
  if (lowerTitle.includes('replace digits with *')) {
    return {
      explanation: 'Write a program to replace all digits in a string with *.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the string with all digits replaced by *.',
      sampleInput: 'a1b2c3',
      sampleOutput: 'a*b*c*'
    };
  }

  if (lowerTitle.includes('find first non-repeating character in a string')) {
    return {
      explanation: 'Write a program to find the first non-repeating character in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the first non-repeating character. If all characters repeat, print "All repeating".',
      sampleInput: 'swiss',
      sampleOutput: 'w'
    };
  }

  if (lowerTitle.includes('find first repeating character')) {
    return {
      explanation: 'Write a program to find the first repeating character in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the first repeating character. If no characters repeat, print "No repeating".',
      sampleInput: 'swiss',
      sampleOutput: 's'
    };
  }

  if (lowerTitle.includes('find all non-repeating characters')) {
    return {
      explanation: 'Write a program to find all non-repeating characters in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print all non-repeating characters separated by spaces. If all characters repeat, print "All repeating".',
      sampleInput: 'swiss',
      sampleOutput: 'w'
    };
  }

  if (lowerTitle.includes('find index of first non-repeating character')) {
    return {
      explanation: 'Write a program to find the index of the first non-repeating character in a string.',
      inputFormat: 'A single line containing a string.',
      outputFormat: 'Print the index of the first non-repeating character (0-based). If all characters repeat, print "-1".',
      sampleInput: 'swiss',
      sampleOutput: '2'
    };
  }

  // Default fallback
  return {
    explanation: 'Solve this string problem by writing efficient code that passes all test cases.',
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
  if (lowerTitle.includes('read a string and print it')) {
    return [
      { input: 'Hello World', expectedOutput: 'Hello World', description: 'Basic string' },
      { input: '123', expectedOutput: '123', description: 'Numeric string' },
      { input: '', expectedOutput: '', description: 'Empty string' }
    ];
  }

  if (lowerTitle.includes('traverse a string character by character')) {
    return [
      { input: 'Hello', expectedOutput: 'H e l l o', description: 'Basic traversal' },
      { input: 'A', expectedOutput: 'A', description: 'Single character' },
      { input: '', expectedOutput: '', description: 'Empty string' }
    ];
  }

  if (lowerTitle.includes('print characters at even indices')) {
    return [
      { input: 'Hello', expectedOutput: 'H l o', description: 'Basic even indices' },
      { input: 'Python', expectedOutput: 'P t n', description: 'Longer string' },
      { input: 'A', expectedOutput: 'A', description: 'Single character' }
    ];
  }

  if (lowerTitle.includes('print characters at odd indices')) {
    return [
      { input: 'Hello', expectedOutput: 'e l', description: 'Basic odd indices' },
      { input: 'Python', expectedOutput: 'y h o', description: 'Longer string' },
      { input: 'AB', expectedOutput: 'B', description: 'Two characters' }
    ];
  }

  if (lowerTitle.includes('find the length of a string without using built-in functions')) {
    return [
      { input: 'Hello', expectedOutput: '5', description: 'Basic length' },
      { input: '', expectedOutput: '0', description: 'Empty string' },
      { input: 'Space test', expectedOutput: '10', description: 'String with spaces' }
    ];
  }

  if (lowerTitle.includes('copy one string to another')) {
    return [
      { input: 'Hello', expectedOutput: 'Hello', description: 'Basic copy' },
      { input: '', expectedOutput: '', description: 'Empty string' },
      { input: 'Special@Chars!', expectedOutput: 'Special@Chars!', description: 'Special characters' }
    ];
  }

  if (lowerTitle.includes('find the most frequent character')) {
    return [
      { input: 'hello', expectedOutput: 'l', description: 'Basic frequency' },
      { input: 'mississippi', expectedOutput: 'i', description: 'Multiple modes' },
      { input: 'abc', expectedOutput: 'a', description: 'All unique' }
    ];
  }

  if (lowerTitle.includes('find the least frequent character')) {
    return [
      { input: 'hello', expectedOutput: 'h', description: 'Basic frequency' },
      { input: 'aabbcc', expectedOutput: 'a', description: 'All same frequency' },
      { input: 'abc', expectedOutput: 'a', description: 'All unique' }
    ];
  }

  if (lowerTitle.includes('print duplicate characters')) {
    return [
      { input: 'hello', expectedOutput: 'l', description: 'Basic duplicates' },
      { input: 'programming', expectedOutput: 'r g m', description: 'Multiple duplicates' },
      { input: 'abc', expectedOutput: '', description: 'No duplicates' }
    ];
  }

  if (lowerTitle.includes('reverse a string')) {
    return [
      { input: 'Hello', expectedOutput: 'olleH', description: 'Basic reverse' },
      { input: '', expectedOutput: '', description: 'Empty string' },
      { input: '123', expectedOutput: '321', description: 'Numeric string' }
    ];
  }

  if (lowerTitle.includes('reverse a string using recursion')) {
    return [
      { input: 'Hello', expectedOutput: 'olleH', description: 'Basic recursive reverse' },
      { input: '', expectedOutput: '', description: 'Empty string' },
      { input: 'A', expectedOutput: 'A', description: 'Single character' }
    ];
  }

  if (lowerTitle.includes('reverse words in a sentence')) {
    return [
      { input: 'Hello World', expectedOutput: 'World Hello', description: 'Two words' },
      { input: 'The quick brown fox', expectedOutput: 'fox brown quick The', description: 'Multiple words' },
      { input: 'Single', expectedOutput: 'Single', description: 'Single word' }
    ];
  }

  if (lowerTitle.includes('reverse each word in a sentence')) {
    return [
      { input: 'Hello World', expectedOutput: 'olleH dlroW', description: 'Two words' },
      { input: 'The quick brown fox', expectedOutput: 'ehT kciuq nworb xof', description: 'Multiple words' },
    ];
  }

  if (lowerTitle.includes('reverse a string without using extra space')) {
    return [
      { input: 'Hello', expectedOutput: 'olleH', description: 'Basic in-place reverse' },
      { input: '', expectedOutput: '', description: 'Empty string' },
      { input: 'A', expectedOutput: 'A', description: 'Single character' }
    ];
  }

  if (lowerTitle.includes('check whether a string is palindrome')) {
    return [
      { input: 'madam', expectedOutput: 'Palindrome', description: 'Basic palindrome' },
      { input: 'racecar', expectedOutput: 'Palindrome', description: 'Odd length palindrome' },
      { input: 'hello', expectedOutput: 'Not Palindrome', description: 'Not palindrome' },
      { input: '', expectedOutput: 'Palindrome', description: 'Empty string' }
    ];
  }

  // Medium Problems
  if (lowerTitle.includes('find maximum occurring vowel')) {
    return [
      { input: 'hello world', expectedOutput: 'o', description: 'Basic vowels' },
      { input: 'aeiou', expectedOutput: 'a', description: 'All vowels' },
      { input: 'xyz', expectedOutput: 'No vowels', description: 'No vowels' },
      { input: 'beautiful', expectedOutput: 'u', description: 'Multiple modes' }
    ];
  }

  if (lowerTitle.includes('remove vowels from a string')) {
    return [
      { input: 'hello world', expectedOutput: 'hll wrld', description: 'Basic vowel removal' },
      { input: 'aeiou', expectedOutput: '', description: 'All vowels' },
      { input: 'xyz', expectedOutput: 'xyz', description: 'No vowels' }
    ];
  }

  if (lowerTitle.includes('count total substrings')) {
    return [
      { input: 'abc', expectedOutput: '6', description: 'Basic substrings' },
      { input: 'a', expectedOutput: '1', description: 'Single character' },
      { input: '', expectedOutput: '0', description: 'Empty string' }
    ];
  }

  if (lowerTitle.includes('print all subsequences of a string')) {
    return [
      {
        input: 'abc',
        expectedOutput: 'a b c ab ac bc abc',
        description: 'All subsequences'
      },
      { input: 'a', expectedOutput: 'a\n', description: 'Single character' }
    ];
  }

  if (lowerTitle.includes('count total subsequences')) {
    return [
      { input: 'abc', expectedOutput: '7', description: 'Basic subsequences' },
      { input: 'a', expectedOutput: '1', description: 'Single character' },
      { input: '', expectedOutput: '0', description: 'Empty string' }
    ];
  }

  if (lowerTitle.includes('check if one string is a subsequence of another')) {
    return [
      { input: 'abcde\nace', expectedOutput: 'Yes', description: 'Valid subsequence' },
      { input: 'abcde\naec', expectedOutput: 'No', description: 'Invalid subsequence' },
      { input: 'abc\nabc', expectedOutput: 'Yes', description: 'Exact match' }
    ];
  }

  if (lowerTitle.includes('find longest substring without repeating characters')) {
    return [
      { input: 'abcabcbb', expectedOutput: '3', description: 'Basic case' },
      { input: 'bbbbb', expectedOutput: '1', description: 'All same characters' },
      { input: 'pwwkew', expectedOutput: '3', description: 'Mixed characters' }
    ];
  }

  if (lowerTitle.includes('find longest substring with all distinct characters')) {
    return [
      { input: 'abcabcbb', expectedOutput: '3', description: 'Basic case' },
      { input: 'bbbbb', expectedOutput: '1', description: 'All same characters' },
      { input: 'abcdef', expectedOutput: '6', description: 'All distinct' }
    ];
  }

  if (lowerTitle.includes('find longest palindromic substring')) {
    return [
      { input: 'babad', expectedOutput: 'bab', description: 'Basic palindrome' },
      { input: 'cbbd', expectedOutput: 'bb', description: 'Even length' },
      { input: 'a', expectedOutput: 'a', description: 'Single character' }
    ];
  }

  if (lowerTitle.includes('find length of longest substring with same characters')) {
    return [
      { input: 'aabbbcc', expectedOutput: '3', description: 'Basic case' },
      { input: 'aaaa', expectedOutput: '4', description: 'All same' },
      { input: 'abc', expectedOutput: '1', description: 'All distinct' }
    ];
  }

  if (lowerTitle.includes('perform run-length encoding')) {
    return [
      { input: 'aaabbbcc', expectedOutput: 'a3b3c2', description: 'Basic encoding' },
      { input: 'abc', expectedOutput: 'a1b1c1', description: 'All single' },
      { input: 'a', expectedOutput: 'a1', description: 'Single character' }
    ];
  }

  // Hard Problems
  if (lowerTitle.includes('replace digits with *')) {
    return [
      { input: 'a1b2c3', expectedOutput: 'a*b*c*', description: 'Basic replacement' },
      { input: '123', expectedOutput: '***', description: 'All digits' },
      { input: 'abc', expectedOutput: 'abc', description: 'No digits' }
    ];
  }

  if (lowerTitle.includes('find first non-repeating character in a string')) {
    return [
      { input: 'swiss', expectedOutput: 'w', description: 'Basic case' },
      { input: 'sTreSS', expectedOutput: 'T', description: 'Case sensitive' },
      { input: 'aabb', expectedOutput: 'All repeating', description: 'All repeating' }
    ];
  }

  if (lowerTitle.includes('find first repeating character')) {
    return [
      { input: 'swiss', expectedOutput: 's', description: 'Basic case' },
      { input: 'stress', expectedOutput: 's', description: 'Multiple repeats' },
      { input: 'abc', expectedOutput: 'No repeating', description: 'No repeats' }
    ];
  }

  if (lowerTitle.includes('find all non-repeating characters')) {
    return [
      { input: 'swiss', expectedOutput: 'w i', description: 'Basic case' },
      { input: 'look', expectedOutput: 'l k', description: 'Multiple non-repeating' },
      { input: 'aabb', expectedOutput: 'All repeating', description: 'All repeating' }
    ];
  }

  // Default test cases
  return [
    { input: 'test', expectedOutput: 'test', description: 'Sample input 1' },
    { input: '123', expectedOutput: '123', description: 'Sample input 2' }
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
    if (lowerTitle.includes('read a string and print it')) {
      return `${comment} Read a string using input() and print it.`;
    }

    if (lowerTitle.includes('traverse a string character by character')) {
      return `${comment} Use a for loop to iterate over each character in the string and print each character on a new line.`;
    }

    if (lowerTitle.includes('print characters at even indices')) {
      return `${comment} Use a for loop with step 2, starting from index 0, and print characters separated by spaces.`;
    }

    if (lowerTitle.includes('print characters at odd indices')) {
      return `${comment} Use a for loop with step 2, starting from index 1, and print characters separated by spaces.`;
    }

    if (lowerTitle.includes('find the length of a string without using built-in functions')) {
      return `${comment} Initialize a counter to 0, then increment it for each character in the string.`;
    }

    if (lowerTitle.includes('copy one string to another')) {
      return `${comment} Initialize an empty string, then append each character from the original string.`;
    }

    if (lowerTitle.includes('find the most frequent character')) {
      return `${comment} Use a dictionary to count character frequencies, then find the character with the maximum count.`;
    }

    if (lowerTitle.includes('find the least frequent character')) {
      return `${comment} Use a dictionary to count character frequencies, then find the character with the minimum count.`;
    }

    if (lowerTitle.includes('print duplicate characters')) {
      return `${comment} Use two sets: one to track seen characters, another to track duplicates.`;
    }

    if (lowerTitle.includes('reverse a string')) {
      return `${comment} Use slicing: s[::-1] to reverse the string.`;
    }

    if (lowerTitle.includes('reverse a string using recursion')) {
      return `${comment} Define a recursive function that moves the first character to the end until the string is empty.`;
    }

    if (lowerTitle.includes('reverse words in a sentence')) {
      return `${comment} Split the string into words, reverse the list of words, then join them back.`;
    }

    if (lowerTitle.includes('reverse each word in a sentence')) {
      return `${comment} Split the string into words, reverse each word, then join them back.`;
    }

    if (lowerTitle.includes('reverse a string without using extra space')) {
      return `${comment} Convert the string to a list, then swap characters from both ends until the middle is reached.`;
    }

    if (lowerTitle.includes('check whether a string is palindrome')) {
      return `${comment} Compare the string with its reverse.`;
    }

    // Medium Problems
    if (lowerTitle.includes('find maximum occurring vowel')) {
      return `${comment} Use a dictionary to count vowels, then find the vowel with the highest frequency.`;
    }

    if (lowerTitle.includes('remove vowels from a string')) {
      return `${comment} Filter out vowels using a set and list comprehension.`;
    }

    if (lowerTitle.includes('count total substrings')) {
      return `${comment} The number of substrings in a string of length n is n*(n+1)/2.`;
    }

    if (lowerTitle.includes('print all subsequences of a string')) {
      return `${comment} Use itertools.combinations to generate all possible subsequences and print each on a new line.`;
    }

    if (lowerTitle.includes('count total subsequences')) {
      return `${comment} The number of non-empty subsequences is 2^n - 1, where n is the string length.`;
    }

    if (lowerTitle.includes('check if one string is a subsequence of another')) {
      return `${comment} Use two pointers to traverse both strings and check if all characters of the second string appear in order in the first.`;
    }

    if (lowerTitle.includes('find longest substring without repeating characters')) {
      return `${comment} Use a sliding window approach with a set to track unique characters.`;
    }

    if (lowerTitle.includes('find longest substring with all distinct characters')) {
      return `${comment} Use a sliding window approach with a set to track unique characters.`;
    }

    if (lowerTitle.includes('find longest palindromic substring')) {
      return `${comment} Expand around each character (and between characters) to find the longest palindrome.`;
    }

    if (lowerTitle.includes('find length of longest substring with same characters')) {
      return `${comment} Traverse the string and count consecutive identical characters.`;
    }

    if (lowerTitle.includes('perform run-length encoding')) {
      return `${comment} Traverse the string and count consecutive characters, then build the encoded string.`;
    }

    // Hard Problems
    if (lowerTitle.includes('replace digits with *')) {
      return `${comment} Iterate over the string and replace each digit with '*'.`;
    }

    if (lowerTitle.includes('find first non-repeating character in a string')) {
      return `${comment} Use a frequency dictionary to count characters, then find the first character with frequency 1.`;
    }

    if (lowerTitle.includes('find first repeating character')) {
      return `${comment} Use a set to track seen characters and return the first duplicate.`;
    }

    if (lowerTitle.includes('find all non-repeating characters')) {
      return `${comment} Use a frequency dictionary to count characters, then collect all characters with frequency 1.`;
    }

    if (lowerTitle.includes('find index of first non-repeating character')) {
      return `${comment} Use a frequency dictionary to count characters, then find the index of the first character with frequency 1.`;
    }
  }

  if (language === 'javascript') {
    // Easy Problems
    if (lowerTitle.includes('read a string and print it')) {
      return `${comment} Read a string using fs.readFileSync and print it.`;
    }

    if (lowerTitle.includes('traverse a string character by character')) {
      return `${comment} Use a for...of loop to iterate over each character in the string and print each character on a new line.`;
    }

    if (lowerTitle.includes('print characters at even indices')) {
      return `${comment} Use a for loop with step 2, starting from index 0, and print characters separated by spaces.`;
    }

    if (lowerTitle.includes('print characters at odd indices')) {
      return `${comment} Use a for loop with step 2, starting from index 1, and print characters separated by spaces.`;
    }

    if (lowerTitle.includes('find the length of a string without using built-in functions')) {
      return `${comment} Initialize a counter to 0, then increment it for each character in the string.`;
    }

    if (lowerTitle.includes('copy one string to another')) {
      return `${comment} Initialize an empty string, then append each character from the original string.`;
    }

    if (lowerTitle.includes('find the most frequent character')) {
      return `${comment} Use an object to count character frequencies, then find the character with the maximum count.`;
    }

    if (lowerTitle.includes('find the least frequent character')) {
      return `${comment} Use an object to count character frequencies, then find the character with the minimum count.`;
    }

    if (lowerTitle.includes('print duplicate characters')) {
      return `${comment} Use two sets: one to track seen characters, another to track duplicates.`;
    }

    if (lowerTitle.includes('reverse a string')) {
      return `${comment} Convert the string to an array, reverse it, then join it back.`;
    }

    if (lowerTitle.includes('reverse a string using recursion')) {
      return `${comment} Define a recursive function that moves the first character to the end until the string is empty.`;
    }

    if (lowerTitle.includes('reverse words in a sentence')) {
      return `${comment} Split the string into words, reverse the array of words, then join them back.`;
    }

    if (lowerTitle.includes('reverse each word in a sentence')) {
      return `${comment} Split the string into words, reverse each word, then join them back.`;
    }

    if (lowerTitle.includes('reverse a string without using extra space')) {
      return `${comment} Convert the string to an array, then swap characters from both ends until the middle is reached.`;
    }

    if (lowerTitle.includes('check whether a string is palindrome')) {
      return `${comment} Compare the string with its reverse.`;
    }

    // Medium Problems
    if (lowerTitle.includes('find maximum occurring vowel')) {
      return `${comment} Use an object to count vowels, then find the vowel with the highest frequency.`;
    }

    if (lowerTitle.includes('remove vowels from a string')) {
      return `${comment} Filter out vowels using a set and string concatenation.`;
    }

    if (lowerTitle.includes('count total substrings')) {
      return `${comment} The number of substrings in a string of length n is n*(n+1)/2.`;
    }

    if (lowerTitle.includes('print all subsequences of a string')) {
      return `${comment} Use a recursive function to generate all possible subsequences and print each on a new line.`;
    }

    if (lowerTitle.includes('count total subsequences')) {
      return `${comment} The number of non-empty subsequences is 2^n - 1, where n is the string length.`;
    }

    if (lowerTitle.includes('check if one string is a subsequence of another')) {
      return `${comment} Use two pointers to traverse both strings and check if all characters of the second string appear in order in the first.`;
    }

    if (lowerTitle.includes('find longest substring without repeating characters')) {
      return `${comment} Use a sliding window approach with a set to track unique characters.`;
    }

    if (lowerTitle.includes('find longest substring with all distinct characters')) {
      return `${comment} Use a sliding window approach with a set to track unique characters.`;
    }

    if (lowerTitle.includes('find longest palindromic substring')) {
      return `${comment} Expand around each character (and between characters) to find the longest palindrome.`;
    }

    if (lowerTitle.includes('find length of longest substring with same characters')) {
      return `${comment} Traverse the string and count consecutive identical characters.`;
    }

    if (lowerTitle.includes('perform run-length encoding')) {
      return `${comment} Traverse the string and count consecutive characters, then build the encoded string.`;
    }

    // Hard Problems
    if (lowerTitle.includes('replace digits with *')) {
      return `${comment} Iterate over the string and replace each digit with '*'.`;
    }

    if (lowerTitle.includes('find first non-repeating character in a string')) {
      return `${comment} Use a frequency object to count characters, then find the first character with frequency 1.`;
    }

    if (lowerTitle.includes('find first repeating character')) {
      return `${comment} Use a set to track seen characters and return the first duplicate.`;
    }

    if (lowerTitle.includes('find all non-repeating characters')) {
      return `${comment} Use a frequency object to count characters, then collect all characters with frequency 1.`;
    }

    if (lowerTitle.includes('find index of first non-repeating character')) {
      return `${comment} Use a frequency object to count characters, then find the index of the first character with frequency 1.`;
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
