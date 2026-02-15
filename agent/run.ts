import "dotenv/config";
import { Agent } from "./agent";
import readline from "readline";

const agent = new Agent();
const cwd = `${process.cwd()}/agent_workspace`;

console.log("Interactive Agent CLI (type 'exit' to quit):");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "> ",
});

rl.prompt();

rl.on("line", async (line) => {
  const input = line.trim();

  if (input.toLowerCase() === "exit") {
    console.log("Exiting Agent CLI...");
    rl.close();
    process.exit(0);
  }

  try {
    const result = await agent.run(cwd, input);
    console.log("Agent result:", result);
  } catch (err) {
    console.error("Error running agent:", err);
  }

  rl.prompt();
});
