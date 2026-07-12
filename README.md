# AI Chat Box 💬

A clean, responsive web chatbot powered by OpenAI's GPT-4, equipped with custom function-calling tools to check the weather and geolocate users.

---

## What this does

This application is a simple chat interface that connects to OpenAI's API. It handles normal conversation, but if you ask it something that requires real-time information (like weather details or location info), it will automatically choose and run local JavaScript tools (using OpenAI's `runFunctions` helper) to get the answer before responding.

Currently, it has access to two tools:
- **`getLocation`**: Fetches the user's current city/region using the ipapi.co service.
- **`getCurrentWeather`**: Fetches the weather for any specified city using the 
                        OpenWeatherMap API proxy.

---

## How to set it up

1. **Install dependencies**  
   Run this in your terminal to install Vite and the OpenAI SDK:
   ```bash
   npm install
   ```

2. **Configure your API Key**  
   Create a file named `.env` in the root of the project and add your OpenAI API key:
   ```env
   OPENAI_API_KEY=your-api-key-here
   ```
   *Note: If the key isn't provided, the app will show a helpful warning in the chat instead of crashing.*

3. **Start the local server**  
   Run the Vite development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## How it works under the hood

- **`index.html` & `index.css`**: Simple styling with a dark-grey background wrapper, glassmorphism-adjacent bubbles, and automatic flex alignment.
- **`dom.js`**: Contains a helper function to append user/assistant messages to the DOM and smoothly scroll the chat viewport.
- **`tools.js`**: Defines the actual API fetch calls and exports a `functions` array declaring their schemas so the AI knows how and when to use them.
- **`index.js`**: Manages the chatbot logic. When you submit a message, it calls OpenAI's function-runner. The runner determines if a tool needs to be called, runs it, passes the results back to the AI, and returns the final response. It keeps track of the entire conversation thread (including tool runs) so the chatbot remembers context across multiple turns.
