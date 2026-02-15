# AI Coding Agent 🤖

A command-line coding assistant powered by **Google Gemini 2.0 Flash**. This agent can autonomously plan tasks, write code, read files, and execute shell commands to help you build software faster.

## Features

- **Autonomous Reasoning:** Breaks down complex requests into step-by-step actions.
- **File Operations:** Can read (`read_file`) and write (`write_file`) code directly to your disk.
- **Shell Integration:** Executes terminal commands (`run_command`) to run tests, install packages, or manage files.
- **Interactive CLI:** Chat with the agent directly from your terminal.

## Prerequisites

- Node.js (v18 or higher)
- A Google Gemini API Key

## Setup

1.  **Install dependencies:**

    ```bash
    npm install
    ```

2.  **Configure Environment:**
    Create a `.env` file in the root directory and add your API key:
    ```env
    GEMINI_API_KEY=your_actual_api_key_here
    ```

## Usage

Start the agent:

```bash
npx tsx run.ts
```
