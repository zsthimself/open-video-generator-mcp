# OpenVideoGenerator MCP Server

[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/zsthimself/open-video-generator-mcp)
[![zsthimself/open-video-generator-mcp MCP server](https://glama.ai/mcp/servers/zsthimself/open-video-generator-mcp/badges/score.svg)](https://glama.ai/mcp/servers/zsthimself/open-video-generator-mcp)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-zsthimself-open-video-generator-mcp-31302535/badge.svg)](https://www.tensorblock.co/mcp/servers/github-zsthimself-open-video-generator-mcp-31302535)


Official Model Context Protocol (MCP) server and zero-dependency stdio bridge for [OpenVideoGenerator](https://openvideogenerator.com) — a multi-engine AI video & image studio with **11 live video engines** and **5 live image engines** under one shared credit wallet.

**v1.1.0** — the hosted Streamable HTTP endpoint now serves **4 key-free read-only discovery tools**: no API key or `Authorization` header is needed to list engines, estimate credit costs, search prompt blueprints, or read the pricing overview. `generate_video`, `get_video_status`, and `get_user_balance` still require `Authorization: Bearer sk_...`.

## Available Tools

### Key-free read-only discovery (no `Authorization` header)

| Tool | Description |
| --- | --- |
| `list_supported_engines` | List all 11 live video engines and 5 live image engines with aspect ratios, max duration, resolution, native-audio flags, credit costs and best-fit use cases. |
| `estimate_credit_cost` | Estimate exact credit and USD costs across video, image, video_swap, video_upscale, video_extend, talking_avatar and fast_draft tasks using live catalog pricing. |
| `search_prompt_blueprints` | Search curated cinema-grade video prompt blueprints with camera movements, lighting, recommended models and direct blueprint URLs. |
| `get_pricing_overview` | Read verified CC BY 4.0 credit packs, subscriptions, free-access boundaries and refund policy, aligned with `/data/model-prices.json`. |

### Requires `Authorization: Bearer sk_...`

| Tool | Description |
| --- | --- |
| `generate_video` | Queue an asynchronous text-to-video or image-to-video render job and immediately receive a `taskId`. |
| `get_video_status` | Poll render progress, stage status, and retrieve the final MP4 URL. |
| `get_user_balance` | Check remaining account credits and estimated generation capacity. |

Calling a key-protected tool without a key returns a normal MCP tool error (`authentication_required`) pointing to [openvideogenerator.com/settings/apikeys](https://openvideogenerator.com/settings/apikeys).

## Live Engines (verified 2026-12-30)

**11 live video engines** — Kling 2.5 Turbo Pro, Kling 4.0 Flash, Kling 4.5 Preview, MiniMax Hailuo 2.3, Luma Ray 3.2, Alibaba Wan 3.0, Alibaba HappyWan (Wan 4.0), Seedance 2.5 Flash, ByteDance Seedance 2.6, Meta Muse Video 2, Google Veo 3.1 Fast.

**5 live image engines** — Nano Banana 2.1, GPT Image 2.6 Flare, GPT Image 2.6 Sunburst, Seedream 5.5, FLUX.1 Kontext Pro.

## Pricing & Free Access (verified 2026-12-30)

- **$4.90 / 120 credits** — Starter Try Pack, one-time purchase, credits never expire, no subscription required.
- **$19.90 / 550 credits** — Creator Credit Pack; **$49.90 / 1,600 credits** — Studio Credit Pack (also one-time, never expire).
- **5 credits** — one-time welcome trial for new accounts signing in with Google.
- **5/day** — shared guest preview pool of 1K watermarked image previews, no sign-in required (image only, not video).
- Machine-readable CC BY 4.0 datasets: [`/data/model-prices.json`](https://openvideogenerator.com/data/model-prices.json) and [`/data/price-compare.json`](https://openvideogenerator.com/data/price-compare.json).

## Option 1: Direct Streamable HTTP (Recommended)

Most modern MCP clients (Cursor, Claude Code, Antigravity) connect directly to the hosted Streamable HTTP endpoint:

- **Endpoint**: `https://openvideogenerator.com/api/mcp` (short alias: `https://openvideogenerator.com/mcp`)
- **Discovery card**: `https://openvideogenerator.com/.well-known/mcp/server-card.json`
- **API Key**: Optional for the 4 read-only tools; required (`Bearer sk_...`) for `generate_video`, `get_video_status`, and `get_user_balance`. Create one at [openvideogenerator.com/settings/apikeys](https://openvideogenerator.com/settings/apikeys).

Read-only discovery (no key required):

```json
{
  "mcpServers": {
    "open-video-generator": {
      "url": "https://openvideogenerator.com/api/mcp"
    }
  }
}
```

With video generation enabled:

```json
{
  "mcpServers": {
    "open-video-generator": {
      "url": "https://openvideogenerator.com/api/mcp",
      "headers": {
        "Authorization": "Bearer sk_YOUR_API_KEY_HERE"
      }
    }
  }
}
```

## Option 2: Local Stdio Bridge (`npx`)

For clients that require a local stdio command, run the zero-dependency Node.js 18+ bridge directly from GitHub. The bridge forwards JSON-RPC untouched: `OPENVIDEO_API_KEY` is optional and is only sent as `Authorization: Bearer ...` when set, so key-free read-only discovery works out of the box.

```json
{
  "mcpServers": {
    "open-video-generator": {
      "command": "npx",
      "args": ["-y", "github:zsthimself/open-video-generator-mcp"],
      "env": {
        "OPENVIDEO_API_KEY": "sk_YOUR_API_KEY_HERE"
      }
    }
  }
}
```

Omit the `env` block to use the bridge for key-free read-only discovery only.

### Verify Connectivity

```bash
npx -y github:zsthimself/open-video-generator-mcp --check
```

## Links

- Homepage: https://openvideogenerator.com
- MCP Documentation: https://openvideogenerator.com/developers/mcp
- API Keys: https://openvideogenerator.com/settings/apikeys
- Pricing: https://openvideogenerator.com/pricing
- Prompt Library: https://openvideogenerator.com/prompts
- LLM Documentation: https://openvideogenerator.com/llms.txt
- Open Pricing Dataset (CC BY 4.0): https://openvideogenerator.com/data/model-prices.json

## License

MIT
