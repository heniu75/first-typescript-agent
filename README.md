# Claude Agent SDK Interactive Chat

An interactive command-line chat application powered by Claude Sonnet 4.5 with a custom MCP server for calculating coffee prices.

## Features

- 🤖 Interactive chat loop with Claude Sonnet 4.5
- ☕ Custom MCP server for coffee price calculations
- 🛠️ Tool usage tracking and display
- 🎨 Colorful CLI interface
- ⚙️ Configurable system prompts
- 🔧 Multiple tool support (Bash, Glob, Grep, Read, Write, Edit)

## Installation

```bash
bun install
```

## Usage

```bash
bun first.ts
```

Type your questions and press Enter. Type `exit` or `/exit` to quit.

## Coffee Price Calculator MCP Server

The integrated MCP server provides a `calculate_coffee_price` tool that calculates prices for custom coffee orders.

### Supported Options

**Drink Types:**
- Latte (£3.50)
- Cappuccino (£3.50)
- Americano (£2.80)
- Mocha (£4.00)

**Sizes:**
- Small (80% of base price)
- Medium (100% of base price)
- Large (130% of base price)

**Extras:**
- Oat milk (+£0.50)
- Almond milk (+£0.50)
- Vanilla syrup (+£0.60)

**Currencies:**
- Pounds (GBP) - Base currency
- Dollars (USD) - 1.27 exchange rate
- Euros (EUR) - 1.17 exchange rate

### Example Queries

Try asking Claude:
- "How much is a large latte with oat milk in dollars?"
- "Calculate the price of a small cappuccino with vanilla syrup in euros"
- "What's the cost of a medium mocha with almond milk and vanilla syrup in pounds?"

## Configuration

### System Prompt

Edit the `SYSTEM_PROMPT` constant in `first.ts` to customize Claude's behavior:

```typescript
// Option 1: Use default Claude Code prompt
const SYSTEM_PROMPT = { type: 'preset', preset: 'claude_code' };

// Option 2: Extend with custom instructions
const SYSTEM_PROMPT = {
    type: 'preset',
    preset: 'claude_code',
    append: 'Always be concise and explain your reasoning.'
};

// Option 3: Completely custom
const SYSTEM_PROMPT = 'You are a helpful coding assistant.';
```

### Tools

Modify the `tools` and `allowedTools` options in the query configuration:

```typescript
tools: ['Bash', 'Glob', 'Grep', 'Read', 'Write', 'Edit'],
allowedTools: ['Read', 'Grep', 'calculate_coffee_price']
```

## File Structure

- `first.ts` - Main interactive chat application
- `coffee-mcp-server.ts` - MCP server implementation for coffee price calculations
- `package.json` - Project dependencies
- `README.md` - This file

## Dependencies

- `@anthropic-ai/claude-agent-sdk` - Claude Agent SDK
- `@modelcontextprotocol/sdk` - Model Context Protocol SDK
- `zod` - Schema validation

This project was created using `bun init` in bun v1.3.2. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
