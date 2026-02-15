import { Message, GoogleLLMService } from "./llm";
import { exec } from "child_process";
import * as fs from "fs/promises";
import * as path from "path";

export class Agent {
  private readonly llm: GoogleLLMService;

  constructor(private readonly maxTurns: number = 10) {
    this.llm = new GoogleLLMService();
  }

  private async run_command(
    command: string,
    cwd: string,
  ): Promise<{ output: string }> {
    console.log(`> Executing: ${command}`);
    return new Promise((resolve) => {
      exec(command, { cwd }, (error, stdout, stderr) => {
        if (error) {
          resolve({
            output: `EXIT CODE: ${error.code}\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}\nERROR:\n${error.message}`,
          });
        } else {
          resolve({
            output: `STDOUT:\n${stdout}\nSTDERR:\n${stderr}`,
          });
        }
      });
    });
  }

  private async read_file(filePath: string): Promise<string> {
    try {
      console.log(`> Reading: ${filePath}`);
      return fs.readFile(filePath, "utf-8");
    } catch (error: any) {
      return `Error reading file: ${error.message}`;
    }
  }

  private async write_file(filePath: string, content: string): Promise<string> {
    try {
      console.log(`> Writing: ${filePath}`);
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, content, "utf-8");
      return `File written successfully to ${filePath}`;
    } catch (error: any) {
      return `Error writing file: ${error.message}`;
    }
  }

  async run(working_dir: string, prompt: string): Promise<void> {
    const systemPrompt = `
      You are an autonomous coding agent. You are in the directory: ${working_dir}

      You have access to the following tools. You MUST use the exact JSON format below to call them.

      TOOLS:
      1. run_command
        - args: { "command": "string" }
        - Description: Run a shell command (e.g., ls, npm test).
        
      2. read_file
        - args: { "path": "string" }
        - Description: Read contents of a file.

      3. write_file
        - args: { "path": "string", "content": "string" }
        - Description: Write code to a file. OVERWRITES existing content.

      4. task_completed
        - args: { "summary": "string" }
        - Description: Call this when you have satisfied the user's request with a response summary.

      RESPONSE FORMAT:
      You must respond with a SINGLE JSON object block.
      {
        "thought": "Reasoning...",
        "tool": "tool_name",
        "args": { ... }
      }
    `;

    const messages: Message[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ];

    for (let i = 0; i < this.maxTurns; i++) {
      console.log(`\n=== Turn ${i + 1} ===`);

      const response = await this.llm.call(messages);
      messages.push({ role: "assistant", content: response });

      let action;
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("No JSON found");
        action = JSON.parse(jsonMatch[0]);
        console.log(`Thought: ${action.thought}`);
        console.log(`Tool: ${action.tool}`);
      } catch (error) {
        messages.push({
          role: "user",
          content: "Error: Invalid JSON format. Please retry.",
        });
        continue;
      }

      if (action.tool === "task_completed") {
        console.log("✅ Task completed.");
        return action.args.summary;
      }

      let toolOutput = "";
      if (action.tool === "run_command") {
        const res = await this.run_command(action.args.command, working_dir);
        toolOutput = res.output;
      } else if (action.tool === "read_file") {
        toolOutput = await this.read_file(
          path.resolve(working_dir, action.args.path),
        );
      } else if (action.tool === "write_file") {
        toolOutput = await this.write_file(
          path.resolve(working_dir, action.args.path),
          action.args.content,
        );
      }

      messages.push({ role: "user", content: `Tool Output:\n${toolOutput}` });
    }
  }
}
