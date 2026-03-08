'use strict';

// resources/tools.js
// V1 function definitions for DeepInfra function calling

module.exports = [
    {
        type: 'function',
        function: {
            name: 'getBurkinaNews',
            description: 'Get latest news from Burkina Faso and West Africa. Use when user asks about current events, news, actualités, or what is happening.',
            parameters: {
                type: 'object',
                properties: {
                    category: {
                        type: 'string',
                        enum: ['politics', 'economy', 'security', 'sports', 'culture', 'general'],
                        description: 'News category to filter by (optional)'
                    },
                    country: {
                        type: 'string',
                        description: 'Country code, e.g. BF for Burkina Faso (default BF)'
                    }
                }
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'getBurkinaKnowledge',
            description: 'Query centralized Burkina Faso knowledge (institutions, sectors, transport, health, mining, sports, culture, economy, governance). Use for contextual facts and local ecosystem understanding.',
            parameters: {
                type: 'object',
                properties: {
                    query: {
                        type: 'string',
                        description: 'Natural language query, e.g. "leading transport companies in Burkina Faso"'
                    },
                    domain: {
                        type: 'string',
                        enum: ['governance', 'transport', 'health', 'education', 'mines', 'industry', 'sports', 'culture', 'economy', 'security', 'general'],
                        description: 'Optional domain filter'
                    },
                    limit: {
                        type: 'integer',
                        description: 'Optional number of entries to return (default 5, max 20)'
                    }
                }
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'webSearch',
            description: 'Search the web for current information, facts, or anything that may have changed recently. Use when you need up-to-date information.',
            parameters: {
                type: 'object',
                properties: {
                    query: {
                        type: 'string',
                        description: 'Search query string'
                    }
                },
                required: ['query']
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'generateImage',
            description: 'Generate an AI image from a text description. Use when user explicitly asks to create, generate, or draw an image.',
            parameters: {
                type: 'object',
                properties: {
                    prompt: {
                        type: 'string',
                        description: 'Detailed text description of the image to generate'
                    }
                },
                required: ['prompt']
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'getExchangeRates',
            description: 'Get current exchange rates. Use when user asks about currency conversion, taux de change, exchange rates, or prices in different currencies.',
            parameters: {
                type: 'object',
                properties: {
                    base: {
                        type: 'string',
                        description: 'Base currency code (default: XOF)'
                    },
                    targets: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'Target currency codes to convert to'
                    }
                }
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'getWeatherWestAfrica',
            description: 'Get current weather and forecast for cities in West Africa. Use when user asks about weather, météo, or conditions climatiques.',
            parameters: {
                type: 'object',
                properties: {
                    city: {
                        type: 'string',
                        description: 'City name, e.g. Ouagadougou, Bobo-Dioulasso, Abidjan, Dakar'
                    }
                },
                required: ['city']
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'getLocalTime',
            description: 'Get current local time for a city or timezone. Use when user asks about the current time.',
            parameters: {
                type: 'object',
                properties: {
                    city: {
                        type: 'string',
                        description: 'City name or timezone (default: Ouagadougou)'
                    }
                }
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'subscriptionStatus',
            description: 'Check the user\'s current subscription status and usage. Use when user asks about their plan, account, or remaining messages.',
            parameters: {
                type: 'object',
                properties: {}
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'getCommunityJoinLink',
            description: 'Get a join link for the TASS community membership form. Use when user asks to join the community, visibility opportunities, catalog listing, or business recommendations.',
            parameters: {
                type: 'object',
                properties: {
                    campaignType: {
                        type: 'string',
                        enum: ['join_invite', 'winner_invite', 'general'],
                        description: 'Community campaign source'
                    }
                }
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'generatePaymentLink',
            description: 'Generate a payment link for upgrading to Tass Pro. Use when user says UPGRADE, asks about subscription, or wants to pay.',
            parameters: {
                type: 'object',
                properties: {
                    period: {
                        type: 'string',
                        enum: ['monthly', 'yearly'],
                        description: 'Subscription period'
                    }
                }
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'summarizeConversation',
            description: 'Create a summary of the current conversation. Use when user asks to summarize or recap the discussion.',
            parameters: {
                type: 'object',
                properties: {}
            }
        }
    }
];
