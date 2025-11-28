#!/usr/bin/env node

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const { program } = require('commander');
require('dotenv').config();

// CLI configuration
program
  .name('qwen-code-api')
  .description('CLI wrapper that provides an OpenAI API compatible interface for Qwen Code')
  .version('1.0.0')
  .option('-p, --port <number>', 'Port to run the server on', '3000')
  .option('-k, --api-key <key>', 'Qwen API key (or use QWEN_API_KEY environment variable)')
  .option('-u, --api-url <url>', 'Qwen API base URL', 'https://dashscope.aliyuncs.com/compatible-mode/v1')
  .parse();

const options = program.opts();

// Get API key from CLI option or environment variable
const QWEN_API_KEY = options.apiKey || process.env.QWEN_API_KEY;
const QWEN_API_URL = options.apiUrl;
const PORT = options.port;

if (!QWEN_API_KEY) {
  console.error('Error: Qwen API key is required. Provide it using --api-key option or QWEN_API_KEY environment variable.');
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use(cors());

// Middleware to log requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// OpenAI-compatible /chat/completions endpoint
app.post('/v1/chat/completions', async (req, res) => {
  try {
    const { model, messages, temperature, max_tokens, stream } = req.body;

    // Map OpenAI request to Qwen-compatible format
    const qwenRequest = {
      model: model || 'qwen-max', // Default to qwen-max if no model specified
      input: {
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      },
      parameters: {
        temperature: temperature || 0.7,
        max_tokens: max_tokens || 1024,
        stream: stream || false
      }
    };

    // Call Qwen API
    const response = await axios.post(
      `${QWEN_API_URL}/chat/completions`,
      qwenRequest,
      {
        headers: {
          'Authorization': `Bearer ${QWEN_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Convert Qwen response to OpenAI-compatible format
    const openAIResponse = {
      id: response.data.id || `chatcmpl-${Date.now()}`,
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: response.data.model || model || 'qwen-max',
      choices: response.data.choices?.map((choice, index) => ({
        index: index,
        message: {
          role: choice.message?.role || 'assistant',
          content: choice.message?.content || ''
        },
        finish_reason: choice.finish_reason || 'stop'
      })) || [],
      usage: response.data.usage || {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0
      }
    };

    res.json(openAIResponse);
  } catch (error) {
    console.error('Error calling Qwen API:', error.message);
    res.status(500).json({
      error: {
        message: error.response?.data?.error?.message || error.message || 'Internal server error',
        type: error.response?.data?.error?.type || 'api_error',
        code: error.response?.data?.error?.code || null
      }
    });
  }
});

// OpenAI-compatible /completions endpoint (for code completion)
app.post('/v1/completions', async (req, res) => {
  try {
    const { model, prompt, suffix, max_tokens, temperature, stream } = req.body;

    // Map OpenAI request to Qwen-compatible format
    // For code completion, we'll format the prompt to be more code-specific
    const messages = [{
      role: 'user',
      content: prompt + (suffix ? suffix : '')
    }];

    const qwenRequest = {
      model: model || 'qwen-max',
      input: {
        messages: messages
      },
      parameters: {
        temperature: temperature || 0.7,
        max_tokens: max_tokens || 1024,
        stream: stream || false
      }
    };

    // Call Qwen API
    const response = await axios.post(
      `${QWEN_API_URL}/chat/completions`,
      qwenRequest,
      {
        headers: {
          'Authorization': `Bearer ${QWEN_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Convert Qwen response to OpenAI-compatible format for completions
    const openAIResponse = {
      id: response.data.id || `cmpl-${Date.now()}`,
      object: 'text_completion',
      created: Math.floor(Date.now() / 1000),
      model: response.data.model || model || 'qwen-max',
      choices: response.data.choices?.map((choice, index) => ({
        text: choice.message?.content || '',
        index: index,
        logprobs: null,
        finish_reason: choice.finish_reason || 'stop'
      })) || [],
      usage: response.data.usage || {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0
      }
    };

    res.json(openAIResponse);
  } catch (error) {
    console.error('Error calling Qwen API:', error.message);
    res.status(500).json({
      error: {
        message: error.response?.data?.error?.message || error.message || 'Internal server error',
        type: error.response?.data?.error?.type || 'api_error',
        code: error.response?.data?.error?.code || null
      }
    });
  }
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Qwen Code API Wrapper is running',
    status: 'ok',
    endpoints: {
      'chat/completions': '/v1/chat/completions',
      'completions': '/v1/completions'
    }
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Qwen Code API Wrapper is running on port ${PORT}`);
  console.log(`Qwen API endpoint: ${QWEN_API_URL}`);
  console.log(`OpenAI-compatible endpoints available:`);
  console.log(`  POST /v1/chat/completions`);
  console.log(`  POST /v1/completions`);
});

module.exports = app;