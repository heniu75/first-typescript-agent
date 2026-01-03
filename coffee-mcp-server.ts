/**
 * Coffee Price Calculator MCP Server
 *
 * A Model Context Protocol (MCP) server that provides a tool for calculating
 * custom coffee order prices with support for multiple drink types, sizes,
 * extras, and currency conversions.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

// ============================================================================
// PRICING CONFIGURATION
// ============================================================================

/**
 * Base prices for different coffee drink types (in GBP)
 */
const DRINK_PRICES: Record<string, number> = {
    latte: 3.50,
    cappuccino: 3.50,
    americano: 2.80,
    mocha: 4.00
};

/**
 * Size multipliers applied to base drink price
 */
const SIZE_MULTIPLIERS: Record<string, number> = {
    small: 0.8,    // 80% of base price
    medium: 1.0,   // 100% of base price (default)
    large: 1.3     // 130% of base price
};

/**
 * Additional costs for extras (in GBP)
 */
const EXTRA_PRICES: Record<string, number> = {
    'oat milk': 0.50,
    'almond milk': 0.60,
    'vanilla syrup': 0.70
};

/**
 * Currency exchange rates (from GBP to other currencies)
 */
const EXCHANGE_RATES: Record<string, number> = {
    pounds: 1.0,      // GBP (base currency)
    dollars: 1.27,    // USD
    euros: 1.17       // EUR
};

/**
 * Currency symbols for display
 */
const CURRENCY_SYMBOLS: Record<string, string> = {
    pounds: '£',
    dollars: '$',
    euros: '€'
};

// ============================================================================
// CALCULATOR FUNCTION
// ============================================================================

interface CoffeeOrderInput {
    drinkType: string;
    size: string;
    extras?: string[];
    currency: string;
}

interface CoffeeOrderResult {
    drinkType: string;
    size: string;
    extras: string[];
    basePrice: number;
    extrasTotal: number;
    subtotal: number;
    currency: string;
    total: number;
    breakdown: string;
}

/**
 * Calculate the total price for a coffee order
 */
function calculateCoffeePrice(input: CoffeeOrderInput): CoffeeOrderResult {
    const { drinkType, size, extras = [], currency } = input;

    // Validate drink type
    if (!DRINK_PRICES[drinkType.toLowerCase()]) {
        throw new Error(`Invalid drink type: ${drinkType}. Available: ${Object.keys(DRINK_PRICES).join(', ')}`);
    }

    // Validate size
    if (!SIZE_MULTIPLIERS[size.toLowerCase()]) {
        throw new Error(`Invalid size: ${size}. Available: ${Object.keys(SIZE_MULTIPLIERS).join(', ')}`);
    }

    // Validate currency
    if (!EXCHANGE_RATES[currency.toLowerCase()]) {
        throw new Error(`Invalid currency: ${currency}. Available: ${Object.keys(EXCHANGE_RATES).join(', ')}`);
    }

    // Calculate base price (drink + size adjustment)
    const drinkBasePrice = DRINK_PRICES[drinkType.toLowerCase()];
    const sizeMultiplier = SIZE_MULTIPLIERS[size.toLowerCase()];
    const basePrice = drinkBasePrice * sizeMultiplier;

    // Calculate extras total
    let extrasTotal = 0;
    for (const extra of extras) {
        const extraLower = extra.toLowerCase();
        if (!EXTRA_PRICES[extraLower]) {
            throw new Error(`Invalid extra: ${extra}. Available: ${Object.keys(EXTRA_PRICES).join(', ')}`);
        }
        extrasTotal += EXTRA_PRICES[extraLower];
    }

    // Calculate subtotal in GBP
    const subtotalGBP = basePrice + extrasTotal;

    // Convert to requested currency
    const exchangeRate = EXCHANGE_RATES[currency.toLowerCase()];
    const total = subtotalGBP * exchangeRate;

    // Create breakdown
    const currencySymbol = CURRENCY_SYMBOLS[currency.toLowerCase()];
    const breakdown = [
        `${size.charAt(0).toUpperCase() + size.slice(1)} ${drinkType}: ${currencySymbol}${(basePrice * exchangeRate).toFixed(2)}`,
        ...extras.map(extra => `  + ${extra}: ${currencySymbol}${(EXTRA_PRICES[extra.toLowerCase()] * exchangeRate).toFixed(2)}`),
        `Total: ${currencySymbol}${total.toFixed(2)}`
    ].join('\n');

    return {
        drinkType,
        size,
        extras,
        basePrice: parseFloat((basePrice * exchangeRate).toFixed(2)),
        extrasTotal: parseFloat((extrasTotal * exchangeRate).toFixed(2)),
        subtotal: parseFloat((subtotalGBP * exchangeRate).toFixed(2)),
        currency,
        total: parseFloat(total.toFixed(2)),
        breakdown
    };
}

// ============================================================================
// MCP SERVER SETUP
// ============================================================================

/**
 * Create and configure the Coffee Price Calculator MCP Server
 */
export function createCoffeeMcpServer(): McpServer {
    const server = new McpServer({
        name: 'coffee-price-calculator',
        version: '1.0.0'
    });

    // Register the calculate_coffee_price tool
    server.tool(
        'calculate_coffee_price',
        'Calculate price for custom coffee orders. Supports different drink types (latte, cappuccino, americano, mocha), sizes (small, medium, large), extras (oat milk, almond milk, vanilla syrup), and currencies (pounds, dollars, euros).',
        {
            drinkType: z.enum(['latte', 'cappuccino', 'americano', 'mocha'])
                .describe('Type of coffee drink'),
            size: z.enum(['small', 'medium', 'large'])
                .describe('Size of the drink'),
            extras: z.array(z.enum(['oat milk', 'almond milk', 'vanilla syrup']))
                .optional()
                .describe('Optional extras to add to the drink'),
            currency: z.enum(['pounds', 'dollars', 'euros'])
                .describe('Currency for the price (pounds/GBP, dollars/USD, euros/EUR)')
        },
        async ({ drinkType, size, extras, currency }) => {
            try {
                const result = calculateCoffeePrice({
                    drinkType,
                    size,
                    extras: extras || [],
                    currency
                });

                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify(result, null, 2)
                        }
                    ]
                };
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                return {
                    content: [
                        {
                            type: 'text' as const,
                            text: JSON.stringify({ error: errorMessage }, null, 2)
                        }
                    ],
                    isError: true
                };
            }
        }
    );

    return server;
}
