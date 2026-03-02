import "dotenv/config";
import * as readline from "readline";
import { ChatOllama } from "@langchain/ollama";
import { DynamicTool } from "@langchain/core/tools";
import { createAgent } from "langchain";

const weatherTool = new DynamicTool({
    name: "get_weather",
    description: "Get the current weather for a given city. Input should be the city name.",

    func: async (city) => {
        try {
            const apiKey = process.env.OPENWEATHER_API_KEY;

            if (!apiKey) {
                return "Weather API key not configured. Please set OPENWEATHER_API_KEY in your .env file.";
            }

            const geocodeUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;
            const geocodeResponse = await fetch(geocodeUrl);

            if (!geocodeResponse.ok) {
                if (geocodeResponse.status === 401) {
                    return "Weather API authentication failed. Please check your API key.";
                }
                return `Unable to geocode city. Status: ${geocodeResponse.status}`;
            }

            const geocodeData = await geocodeResponse.json();

            if (!geocodeData || geocodeData.length === 0) {
                return `City "${city}" not found. Please check the spelling.`;
            }

            const { lat, lon, name, country } = geocodeData[0];

            const weatherUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&exclude=minutely,hourly,alerts`;
            const weatherResponse = await fetch(weatherUrl);

            if (!weatherResponse.ok) {
                const fallbackUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
                const fallbackResponse = await fetch(fallbackUrl);

                if (!fallbackResponse.ok) {
                    return `Unable to fetch weather data. Status: ${fallbackResponse.status}`;
                }

                const fallbackData = await fallbackResponse.json();
                const temp = Math.round(fallbackData.main.temp);
                const feelsLike = Math.round(fallbackData.main.feels_like);
                const description = fallbackData.weather[0].description;
                const humidity = fallbackData.main.humidity;
                const windSpeed = fallbackData.wind.speed;

                return `Weather in ${name}, ${country}:
- Temperature: ${temp}°C (feels like ${feelsLike}°C)
- Conditions: ${description}
- Humidity: ${humidity}%
- Wind Speed: ${windSpeed} m/s
- Coordinates: ${lat}, ${lon}`;
            }

            const weatherData = await weatherResponse.json();

            const current = weatherData.current;
            const temp = Math.round(current.temp);
            const feelsLike = Math.round(current.feels_like);
            const description = current.weather[0].description;
            const humidity = current.humidity;
            const windSpeed = current.wind_speed;
            const uvIndex = current.uvi;
            const visibility = (current.visibility / 1000).toFixed(1);

            const today = weatherData.daily[0];
            const tempMin = Math.round(today.temp.min);
            const tempMax = Math.round(today.temp.max);

            return `Weather in ${name}, ${country}:
- Current Temperature: ${temp}°C (feels like ${feelsLike}°C)
- Today's Range: ${tempMin}°C to ${tempMax}°C
- Conditions: ${description}
- Humidity: ${humidity}%
- Wind Speed: ${windSpeed} m/s
- UV Index: ${uvIndex}
- Visibility: ${visibility} km
- Coordinates: ${lat.toFixed(2)}, ${lon.toFixed(2)}`;

        } catch (error) {
            return `Error fetching weather data: ${error.message}`;
        }
    }
});

const tools = [weatherTool];

const initializeAgent = async () => {
    const llm = new ChatOllama({
        model: process.env.OLLAMA_MODEL || "mistral",
        baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
        temperature: parseFloat(process.env.OLLAMA_TEMPERATURE || "0.7")
    });

    const agent = await createAgent({
        model: llm,
        tools: tools
    });

    console.log("✓ Agent created successfully!");
    console.log("AI Agent Chat Interface");
    console.log("Type your questions and press Enter.");
    console.log("Commands: 'exit' or 'quit' to stop\n");
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: "You: "
    });

    rl.prompt();
    rl.on("line", async (userInput) => {
        const input = userInput.trim();

        if (input.toLowerCase() === "exit" || input.toLowerCase() === "quit") {
            console.log("\nGoodbye!");
            rl.close();
            process.exit(0);
        }

        if (!input) {
            rl.prompt();
            return;
        }

        try {
            console.log("\nThinking...\n");

            const response = await agent.graph.invoke({
                messages: [{ role: "user", content: input }]
            });

            const answer = response.messages[response.messages.length - 1].content;
            console.log("Agent:", answer);
            console.log();
        } catch (err) {
            console.error("Error:", err.message);
            console.log();
        }

        rl.prompt();
    });

    rl.on("close", () => {
        console.log("\n👋 Goodbye!");
        process.exit(0);
    });
};

initializeAgent().catch((error) => {
    if (error.message?.includes("ECONNREFUSED") || error.cause?.code === "ECONNREFUSED") {
        console.error("Error: Cannot connect to Ollama.");
        console.error("Please ensure Ollama is running on", process.env.OLLAMA_BASE_URL || "http://localhost:11434");
    } else {
        console.error("Error:", error.message);
    }
    process.exit(1);
});