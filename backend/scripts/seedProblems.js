const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config.env' });

// Import Problem model
const Problem = require('../models/Problem');

const sampleProblems = [
  {
    title: "Two Sum",
    slug: "two-sum",
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

Example 1:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].

Example 2:
Input: nums = [3,2,4], target = 6
Output: [1,2]

Example 3:
Input: nums = [3,3], target = 6
Output: [0,1]

Constraints:
- 2 <= nums.length <= 10^4
- -10^9 <= nums[i] <= 10^9
- -10^9 <= target <= 10^9
- Only one valid answer exists.`,
    difficulty: "easy",
    category: "dsa",
    tags: ["array", "hash-table"],
    constraints: {
      timeLimit: 1000,
      memoryLimit: 256
    },
    sampleTestCases: [
      {
        input: "[2,7,11,15]\n9",
        output: "[0,1]",
        isHidden: false
      },
      {
        input: "[3,2,4]\n6",
        output: "[1,2]",
        isHidden: false
      },
      {
        input: "[3,3]\n6",
        output: "[0,1]",
        isHidden: false
      }
    ],
    hiddenTestCases: [
      {
        input: "[1,5,8,10,13]\n18",
        output: "[2,4]",
        isHidden: true
      }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
    
};`,
      python: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        `,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        
    }
}`,
      cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        
    }
};`
    },
    solution: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
    const map = new Map();
    
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        
        map.set(nums[i], i);
    }
    
    return [];
};`,
    author: "507f1f77bcf86cd799439011", // Default admin user ID
    stats: {
      totalSubmissions: 1250,
      acceptedSubmissions: 1063,
      acceptanceRate: 85.2
    }
  },
  {
    title: "Valid Parentheses",
    slug: "valid-parentheses",
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:

1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

Example 1:
Input: s = "()"
Output: true

Example 2:
Input: s = "()[]{}"
Output: true

Example 3:
Input: s = "(]"
Output: false

Example 4:
Input: s = "([)]"
Output: false

Example 5:
Input: s = "{[]}"
Output: true

Constraints:
- 1 <= s.length <= 10^4
- s consists of parentheses only '()[]{}'`,
    difficulty: "easy",
    category: "dsa",
    tags: ["stack", "string"],
    constraints: {
      timeLimit: 1000,
      memoryLimit: 256
    },
    sampleTestCases: [
      {
        input: '"()"',
        output: "true",
        isHidden: false
      },
      {
        input: '"()[]{}"',
        output: "true",
        isHidden: false
      },
      {
        input: '"(]"',
        output: "false",
        isHidden: false
      },
      {
        input: '"([)]"',
        output: "false",
        isHidden: false
      },
      {
        input: '"{[]}"',
        output: "true",
        isHidden: false
      }
    ],
    hiddenTestCases: [],
    codeTemplates: {
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
var isValid = function(s) {
    
};`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        `,
      java: `class Solution {
    public boolean isValid(String s) {
        
    }
}`,
      cpp: `class Solution {
public:
    bool isValid(string s) {
        
    }
};`
    },
    solution: `/**
 * @param {string} s
 * @return {boolean}
 */
var isValid = function(s) {
    const stack = [];
    const brackets = {
        ')': '(',
        '}': '{',
        ']': '['
    };
    
    for (let char of s) {
        if (char in brackets) {
            if (stack.pop() !== brackets[char]) {
                return false;
            }
        } else {
            stack.push(char);
        }
    }
    
    return stack.length === 0;
};`,
    author: "507f1f77bcf86cd799439011", // Default admin user ID
    stats: {
      totalSubmissions: 980,
      acceptedSubmissions: 769,
      acceptanceRate: 78.5
    }
  },
  {
    title: "Maximum Subarray",
    slug: "maximum-subarray",
    description: `Given an integer array nums, find the subarray with the largest sum, and return its sum.

Example 1:
Input: nums = [-2,1,-3,4,-1,2,1,-5,4]
Output: 6
Explanation: The subarray [4,-1,2,1] has the largest sum 6.

Example 2:
Input: nums = [1]
Output: 1

Example 3:
Input: nums = [5,4,-1,7,8]
Output: 23

Constraints:
- 1 <= nums.length <= 10^5
- -10^4 <= nums[i] <= 10^4

Follow up: If you have figured out the O(n) solution, try coding another solution using the divide and conquer approach, which is more subtle.`,
    difficulty: "medium",
    category: "dsa",
    tags: ["array", "divide-and-conquer", "dynamic-programming"],
    constraints: {
      timeLimit: 1000,
      memoryLimit: 256
    },
    sampleTestCases: [
      {
        input: "[-2,1,-3,4,-1,2,1,-5,4]",
        output: "6",
        isHidden: false
      },
      {
        input: "[1]",
        output: "1",
        isHidden: false
      },
      {
        input: "[5,4,-1,7,8]",
        output: "23",
        isHidden: false
      }
    ],
    hiddenTestCases: [
      {
        input: "[-1,-2,-3,-4]",
        output: "-1",
        isHidden: true
      }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
var maxSubArray = function(nums) {
    
};`,
      python: `class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        `,
      java: `class Solution {
    public int maxSubArray(int[] nums) {
        
    }
}`,
      cpp: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        
    }
};`
    },
    solution: `/**
 * @param {number[]} nums
 * @return {number}
 */
var maxSubArray = function(nums) {
    let maxSum = nums[0];
    let currentSum = nums[0];
    
    for (let i = 1; i < nums.length; i++) {
        currentSum = Math.max(nums[i], currentSum + nums[i]);
        maxSum = Math.max(maxSum, currentSum);
    }
    
    return maxSum;
};`,
    author: "507f1f77bcf86cd799439011", // Default admin user ID
    stats: {
      totalSubmissions: 850,
      acceptedSubmissions: 613,
      acceptanceRate: 72.1
    }
  }
];

async function seedProblems() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing problems
    await Problem.deleteMany({});
    console.log('🗑️  Cleared existing problems');

    // Insert sample problems
    const insertedProblems = await Problem.insertMany(sampleProblems);
    console.log(`✅ Inserted ${insertedProblems.length} problems`);

    console.log('🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedProblems();
