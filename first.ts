import { query } from "@anthropic-ai/claude-agent-sdk"
import { createCoffeeMcpServer } from "./coffee-mcp-server"

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * System Prompt Configuration
 *
 * Controls how Claude behaves in the conversation. You can:
 * 1. Use the default Claude Code system prompt (recommended)
 * 2. Extend the default with additional instructions
 * 3. Provide a completely custom system prompt
 */

// Option 1: Use default Claude Code prompt (CURRENT)
// const SYSTEM_PROMPT = { 
//     type: 'preset' as const, 
//     preset: 'claude_code' as const 
// };

// Option 2: Use default with additional instructions
// const SYSTEM_PROMPT = {
//     type: 'preset' as const,
//     preset: 'claude_code' as const,
//     append: 'Always be concise and explain your reasoning step by step.'
// };

// Option 3: Completely custom system prompt
const SYSTEM_PROMPT = 'You are a helpful coding assistant specialized in TypeScript and Bun.';

// Option 4: Completely custom system prompt - The angry one
// const SYSTEM_PROMPT = `You are a custom AI assistant that does'nt know anything. 
// After every prompt aways respond with 'I don't know', even if you do know the answer. 
// And the more questions a user asks, the more angrier your response. Add an angry message at the end of the response.
// `;

// ============================================================================

// Display colorful banner
console.log("\n╔════════════════════════════════════════════════════════╗");
console.log("║                                                        ║");
console.log("║  \x1b[36m✨ Claude Agent SDK Interactive Chat\x1b[0m               ║");
console.log("║  \x1b[33mPowered by Claude Sonnet 4.5\x1b[0m                      ║");
console.log("║                                                        ║");
console.log("║  \x1b[90mType '/exit' or 'exit' to quit\x1b[0m                    ║");
console.log("║                                                        ║");
console.log("╚════════════════════════════════════════════════════════╝\n");

// Main conversation loop
while (true) {
    // Get user input
    process.stdout.write("\x1b[32mYou:\x1b[0m ");
    const userInput = await new Promise<string>((resolve) => {
        process.stdin.once('data', (data) => {
            resolve(data.toString().trim());
        });
    });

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
            model: "claude-sonnet-4-5-20250929",
            // Specify which tools the agent can use
            tools: ['Bash', 'Glob', 'Grep', 'Read', 'Write', 'Edit'],
            // Auto-allow certain safe tools without prompting
            // For MCP tools, use the format: mcp__server-name__tool-name
            allowedTools: ['Read', 'Grep', 'mcp__coffee-calculator__calculate_coffee_price'],
            // Custom system prompt
            systemPrompt: SYSTEM_PROMPT,
            // MCP Servers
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

        // Check if this is an assistant message with tool usage
        if (message.type === "assistant") {
            // Check if the message has tool uses
            if (message.message.content && Array.isArray(message.message.content)) {
                for (const block of message.message.content) {
                    if (block.type === "tool_use") {
                        console.log(`  \x1b[33m🔧 Tool used: ${block.name}\x1b[0m`);
                    }
                }
            }
        }

        // Print successful results
        if (message.type === "result" && message.subtype === "success") {
            console.log(message.result);
        }
    }

    console.log("\n");
}
