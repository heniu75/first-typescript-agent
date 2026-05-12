# Sample Prompts

Test prompts for the coffee price calculator MCP server. Each section targets a
different aspect of the tool — argument coverage, error handling, multi-call
reasoning, or model behavior under ambiguity.

## Basic happy paths

Single tool call with the minimum required arguments.

- What's a small americano in dollars?
- Price a medium cappuccino in pounds.
- How much for a large mocha with extra vanilla syrup in euros please?

## Multiple extras

Exercises the `extras` array with more than one item.

- I'd like a large latte with oat milk and vanilla syrup, in euros.
- Cappuccino with almond milk AND oat milk, medium, dollars.

## Comparison (forces multiple tool calls)

The model has to call the tool more than once and reason over the results.

- Compare the price of a large mocha vs a large latte, both with vanilla syrup, in euros.
- Which is cheaper across all three sizes: cappuccino or americano? Show me in pounds.
- If I buy 3 large mochas with oat milk in dollars, what's the total?

## Conversational / indirect phrasing

Tests whether the model maps natural language onto the correct enum values.

- My friend wants a fancy coffee with almond milk and the chocolate one — large please, charge in euros.
- Just the cheapest thing on the menu, smallest size, in pounds.

## Invalid inputs

Should be rejected by the Zod enum schema and surface a clear error.

- Can I get a flat white, large, in pounds?  _(drink not in menu)_
- Extra large mocha in dollars please.  _(size not in menu)_
- Latte with caramel syrup, medium, euros.  _(extra not in menu)_
- Medium americano in yen.  _(currency not supported)_

## Tempting shortcuts

Simple enough that the model might answer from "common knowledge" instead of
calling the tool. Good check that the tool description nudges it correctly.

- What's a medium latte with no extras in pounds?
