# AI Agent with Node.js

An interactive AI agent built with Node.js, LangChain, and Ollama that can answer questions and check real-time weather using OpenWeatherMap API.

## Features

- 🤖 Interactive chat interface in terminal
- 🌤️ Real-time weather data for any city worldwide
- 🔧 Built-in tool support (extensible architecture)
- 💬 Powered by local LLM via Ollama (completely free)
- 🚀 Production-ready code structure

## Prerequisites

- **Node.js** (v20 or higher)
- **Ollama** - Download from [ollama.ai](https://ollama.ai)
- **OpenWeatherMap API Key** - Get free key at [openweathermap.org/api](https://openweathermap.org/api)

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd ai-agentWithNodejs
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your OpenWeatherMap API key:
   ```env
   OPENWEATHER_API_KEY=your_actual_api_key_here
   ```

4. **Install and start Ollama**
   ```bash
   # Download a model (first time only)
   ollama pull mistral
   
   # Ollama runs automatically in the background
   # Or start manually: ollama serve
   ```

## Usage

**Start the agent**
```bash
node agent.js
```

**Example interaction**
```
✓ Agent created successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 AI Agent Chat Interface
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Type your questions and press Enter.
Commands: 'exit' or 'quit' to stop

You: What's the weather in London?

🤔 Thinking...

Agent: Weather in London, GB:
- Current Temperature: 12°C (feels like 10°C)
- Today's Range: 8°C to 14°C
- Conditions: light rain
- Humidity: 78%
- Wind Speed: 5.2 m/s
- UV Index: 2
- Visibility: 10.0 km

You: exit
👋 Goodbye!
```

## Configuration

Customize via environment variables in `.env`:

| Variable | Default | Description |
|----------|---------|-------------|
| `OPENWEATHER_API_KEY` | - | Your OpenWeatherMap API key (required) |
| `OLLAMA_MODEL` | `mistral` | LLM model to use |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_TEMPERATURE` | `0.7` | Model temperature (0.0-1.0) |

### Available Ollama Models

```bash
ollama pull mistral        # Recommended, balanced
ollama pull llama2         # Larger, better reasoning
ollama pull neural-chat    # Good for conversations
ollama pull orca-mini      # Smaller, faster
```

## Project Structure

```
ai-agentWithNodejs/
├── agent.js           # Main application
├── package.json       # Dependencies
├── .env              # Environment variables (gitignored)
├── .env.example      # Environment template
├── .gitignore        # Git ignore rules
└── README.md         # This file
```

## Adding New Tools

Extend the agent by adding more tools:

```javascript
const newTool = new DynamicTool({
  name: "tool_name",
  description: "What the tool does",
  func: async (input) => {
    // Tool logic here
    return "Tool result";
  }
});

const tools = [weatherTool, newTool];
```

## API Limits

- **OpenWeatherMap Free**: 1,000 calls/day
- **Ollama**: Unlimited, runs locally

## Troubleshooting

**"Cannot connect to Ollama"**
- Ensure Ollama is installed and running
- Check if a model is downloaded: `ollama list`
- Try: `ollama pull mistral`

**"Weather API authentication failed"**
- Verify your API key in `.env`
- Wait 10-15 minutes after creating new API key
- Check: [openweathermap.org/api](https://openweathermap.org/api)

**Slow responses**
- Use a smaller model: `OLLAMA_MODEL=orca-mini`
- Lower temperature: `OLLAMA_TEMPERATURE=0.3`

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
