# Qwen Code CLI Wrapper

A Node.js CLI wrapper that provides an OpenAI API compatible interface for Qwen Code. This allows you to use Qwen Code with any application that expects an OpenAI-compatible API.

## Features

- OpenAI-compatible `/v1/chat/completions` endpoint
- OpenAI-compatible `/v1/completions` endpoint (for code completion)
- Command-line interface with configuration options
- CORS support for browser applications
- Environment variable support

## Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd qwen-code-cli-wrapper

# Install dependencies
npm install
```

## Usage

### Setting up your API key

You need a Qwen API key from Alibaba Cloud's DashScope service. You can provide it in two ways:

1. Using environment variable:
```bash
export QWEN_API_KEY=your_api_key_here
npm start
```

2. Using command line option:
```bash
node index.js --api-key your_api_key_here
```

### Running the server

```bash
# With default settings (port 3000)
npm start

# With custom port
node index.js --port 8080

# With custom API URL (if using a different endpoint)
node index.js --api-url https://your-custom-endpoint.com/v1

# Full example
node index.js --port 8080 --api-key your_api_key_here
```

### Using with environment variables

Create a `.env` file in the project root:

```env
QWEN_API_KEY=your_api_key_here
```

Then run:
```bash
npm start
```

## API Endpoints

The server provides OpenAI-compatible endpoints:

### Chat Completions
```
POST /v1/chat/completions
```

Example request:
```json
{
  "model": "qwen-max",
  "messages": [
    {
      "role": "user",
      "content": "Write a JavaScript function to calculate factorial"
    }
  ],
  "temperature": 0.7
}
```

### Completions (for code completion)
```
POST /v1/completions
```

Example request:
```json
{
  "model": "qwen-max",
  "prompt": "function fibonacci(n) {",
  "max_tokens": 100,
  "temperature": 0.5
}
```

## Using with OpenAI SDK

You can use this wrapper with the official OpenAI SDK by pointing it to your local server:

```javascript
import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'http://localhost:3000/v1',
  apiKey: 'your-qwen-api-key',  // Still required but can be any non-empty string
});

// Use the client as normal
const completion = await openai.chat.completions.create({
  model: "qwen-max",
  messages: [{"role": "user", "content": "Hello!"}],
});

console.log(completion.choices[0].message.content);
```

## Configuration Options

- `--port, -p`: Port to run the server on (default: 3000)
- `--api-key, -k`: Qwen API key (or use QWEN_API_KEY environment variable)
- `--api-url, -u`: Qwen API base URL (default: https://dashscope.aliyuncs.com/compatible-mode/v1)

## Supported Models

This wrapper works with various Qwen models including:
- `qwen-max`
- `qwen-plus`
- `qwen-turbo`
- `qwen-coder` (for code-specific tasks)

## License

MIT