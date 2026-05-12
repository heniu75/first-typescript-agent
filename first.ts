import { query } from "@anthropic-ai/claude-agent-sdk"
import { createCoffeeMcpServer } from "./coffee-mcp-server"
import { createInterface } from "node:readline/promises"

const SYSTEM_PROMPT = 'You are a helpful coding assistant specialized in TypeScript and Bun.';

// SDK auto-detection picks the wrong libc variant (musl vs glibc) on some Linux
// systems, so resolve the system `claude` binary explicitly.
const PATH_TO_CLAUDE = Bun.which("claude");
if (!PATH_TO_CLAUDE) {
    console.error("Could not find `claude` on PATH. Install Claude Code first.");
    process.exit(1);
}

const rl = createInterface({ input: process.stdin, output: process.stdout });

// Display colorful banner
console.log("\n╔════════════════════════════════════════════════════════╗");
console.log("║                                                        ║");
console.log("║  \x1b[36m✨ Claude Agent SDK Interactive Chat\x1b[0m               ║");
console.log("║  \x1b[33mPowered by Claude Sonnet 4.6\x1b[0m                      ║");
console.log("║                                                        ║");
console.log("║  \x1b[90mType '/exit' or 'exit' to quit\x1b[0m                    ║");
console.log("║                                                        ║");
console.log("╚════════════════════════════════════════════════════════╝\n");

// Main conversation loop
while (true) {
    const userInput = (await rl.question("\x1b[32mYou:\x1b[0m ")).trim();

    // Check for exit command
    if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === '/exit') {
        console.log("\n\x1b[35m👋 Goodbye! Thanks for chatting with Claude Agent SDK.\x1b[0m\n");
        process.exit(0);
    }

    // Skip empty input
    if (!userInput) {
        continue;
    }

    // Query Claude with user input
    const generator = query({
        prompt: userInput,
        options: {
            model: "claude-sonnet-4-6",
            pathToClaudeCodeExecutable: PATH_TO_CLAUDE,
            tools: ['Bash', 'Glob', 'Grep', 'Read', 'Write', 'Edit'],
            allowedTools: ['Read', 'Grep', 'mcp__coffee-calculator__calculate_coffee_price'],
            systemPrompt: SYSTEM_PROMPT,
            mcpServers: {
                'coffee-calculator': {
                    type: 'sdk',
                    name: 'coffee-price-calculator',
                    instance: createCoffeeMcpServer()
                }
            }
        }
    });

    console.log("\x1b[34mClaude:\x1b[0m ");

    while (true) {
        const { value, done } = await generator.next();

        if (done) break;

        const message = value;

        if (message.type === "assistant") {
            if (Array.isArray(message.message.content)) {
                for (const block of message.message.content) {
                    if (block.type === "tool_use") {
                        console.log(`  \x1b[33m🔧 Tool used: ${block.name}\x1b[0m`);
                    }
                }
            }
        } else if (message.type === "result") {
            if (message.subtype === "success") {
                console.log(message.result);
            } else {
                console.error("Error:", message);
            }
        }
    }

    console.log("\n");
}
