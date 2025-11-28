/**
 * Example usage of the Qwen Code API wrapper
 * This demonstrates how to make requests to the OpenAI-compatible API
 */

const axios = require('axios');

// Configuration
const API_BASE_URL = 'http://localhost:3000/v1';
const API_KEY = 'your-qwen-api-key'; // Can be any non-empty string when using the wrapper

async function testChatCompletions() {
  console.log('Testing /v1/chat/completions endpoint...');
  
  try {
    const response = await axios.post(
      `${API_BASE_URL}/chat/completions`,
      {
        model: "qwen-max",
        messages: [
          {
            role: "user",
            content: "Write a JavaScript function to calculate the factorial of a number recursively."
          }
        ],
        temperature: 0.7,
        max_tokens: 200
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('Response received:');
    console.log(response.data.choices[0].message.content);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

async function testCompletions() {
  console.log('\nTesting /v1/completions endpoint...');
  
  try {
    const response = await axios.post(
      `${API_BASE_URL}/completions`,
      {
        model: "qwen-max",
        prompt: "// Function to calculate fibonacci sequence\nfunction fibonacci(n) {",
        max_tokens: 100,
        temperature: 0.5
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('Response received:');
    console.log(response.data.choices[0].text);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

// Run examples
async function runExamples() {
  console.log('Starting Qwen Code API examples...\n');
  
  await testChatCompletions();
  await testCompletions();
  
  console.log('\nExamples completed!');
}

// Only run if this file is executed directly
if (require.main === module) {
  runExamples().catch(console.error);
}

module.exports = {
  testChatCompletions,
  testCompletions,
  runExamples
};