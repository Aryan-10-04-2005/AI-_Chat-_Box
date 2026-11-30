# AI Chat Box

AI Chat Box is a small browser-based chatbot built with HTML, CSS, JavaScript,
Vite, and the OpenAI JavaScript SDK. A user types a message, the app sends the
conversation to an OpenAI chat model, and the model can request local JavaScript
functions to retrieve weather or approximate IP-based location information.

This guide covers the current implementation in detail: how to run it, what
each file does, how messages and tools move through the app, and what is needed
before using it outside local experimentation.

## Contents

- [Features](#features)
- [Project structure](#project-structure)
- [Requirements-and-setup](#requirements-and-setup)
- [Application-flow](#application-flow)
- [Files-in-detail](#files-in-detail)
- [Available-tools](#available-tools)
- [Configuration](#configuration)
- [Security-and-privacy](#security-and-privacy)
- [Limitations-and-next-steps](#limitations-and-next-steps)

## Features

- A simple chat page with user and assistant message bubbles.
- OpenAI chat completions using the SDK's `runFunctions` helper.
- In-memory multi-turn conversation history while the page remains open.
- Weather lookup through wttr.in.
- Approximate IP-based location lookup through ipapi.
- A chat warning when the application has no configured API key.
- User text rendered as text rather than interpreted as HTML.

## Project structure

```text
AI _Chat _Box/
|-- images/
|   `-- send-btn-icon.png
|-- README.md
|-- dom.js
|-- index.css
|-- index.html
|-- index.js
|-- package.json
|-- tools.js
`-- vite.config.js
```

## Requirements and setup

You need Node.js, npm, and an OpenAI API key for actual AI responses. The
weather and location tools also need internet access.

1. Open a terminal in the project directory.
2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root and add your key:

   ```env
   OPENAI_API_KEY=your-api-key
   ```

4. Start Vite:

   ```bash
   npm run dev
   ```

5. Open the local URL printed in the terminal, typically
   `http://localhost:5173`.

Vite loads the `.env` value when it starts. Restart the dev server after
changing the environment file.

The only npm script currently defined is `dev`. `package.json` does not define
test, lint, or production-build scripts.

## Application flow

### Sending a normal message

1. The page loads `index.js` as a JavaScript module.
2. `index.js` attaches a submit listener to the form with the ID `form`.
3. On submit, the handler prevents a page reload, reads the named form field
   `user-input`, resets the form, and focuses the input again.
4. `agent()` adds the user message to the conversation history and asks
   `dom.js` to display it.
5. If the API key is empty, the app displays its configuration warning and
   returns without calling OpenAI.
6. Otherwise, the app calls the configured model with the full conversation
   history and the available function definitions.
7. When the model returns a final answer, the app synchronizes the runner's
   message list back into its local history and displays the answer.

### Using a tool

If a user asks for information that a tool can provide, the model may request a
tool call. The SDK runs the matching JavaScript function, sends its returned
data back through the model conversation, and obtains a response to show the
user. For example, a weather question may result in `getCurrentWeather` being
called with a location name.

Tools are available to the model; the app does not directly decide which one
to run based on keywords.

### Conversation history

The `messages` array in `index.js` starts with a system message and stays in
browser memory. After a successful call, it is replaced with the SDK runner's
message history, which includes relevant assistant and tool messages. This
history lets the model use prior turns as context.

There is no database or browser storage. Reloading the page clears the
conversation. A missing-key warning and request errors are displayed, but are
not persisted across page reloads.

## Files in detail

### `index.html` — page structure

Defines the document viewport, loads the Inter font from Google Fonts, links
`index.css`, and provides the chat UI:

- A `<main>` wrapper for the app.
- A `<section id="conversation">` containing the initial greeting.
- A `<form id="form">` with a required text input named `user-input`.
- A submit button containing the send icon.
- A module script that loads `index.js`.

The IDs `conversation`, `form`, and `user-input` are queried by `dom.js` or
`index.js`; changing them requires updating those JavaScript selectors as well.

### `index.css` — presentation

The stylesheet:

- Applies `box-sizing: border-box` globally and resets page margins.
- Uses a dark page background and a light, rounded main panel.
- Makes the conversation a vertically scrolling flex column.
- Limits message width and aligns user messages to the right and assistant
  messages to the left.
- Uses pseudo-elements to create the small message-bubble tails.
- Places the input and send button next to one another and sizes the icon.

The stylesheet uses Inter from Google Fonts, so the preferred font requires
network access; a generic sans-serif font is the fallback.

### `index.js` — chat and OpenAI integration

This file:

- Imports the OpenAI SDK, the tool definitions, and the DOM message renderer.
- Reads `process.env.OPENAI_API_KEY`, which `vite.config.js` defines from the
  Vite environment.
- Creates the OpenAI client. `dangerouslyAllowBrowser: true` allows the SDK to
  run in the browser, but has important security consequences described below.
- Initializes `messages` with a system instruction. It tells the assistant to
  be conversational, answer specifically, and prefer the provided tools when
  useful.
- Uses `showAssistantMessage()` for warning and error messages. It displays
  the message and appends it to the conversation history.
- Uses `agent()` to add the user's text, check for a missing key, call the
  model, synchronize the SDK runner history, and render the final response.
- Logs SDK messages to the browser console through the runner's `message`
  event handler.
- Catches errors from the OpenAI/tool execution flow, logs them, and displays
  an error message in the chat.
- Registers the form submission listener.

The model configured in the request is `gpt-4-1106-preview`. That model name
may no longer be available; select a currently supported model if the API
rejects it.

### `dom.js` — message rendering

`renderNewMessage(text, role)` looks up the conversation container, creates an
`article` and a `p` element, assigns the appropriate message class, inserts the
message using `textContent`, and appends it to the conversation. Then it calls
`scrollToBottom()`, which schedules a smooth scroll using
`requestAnimationFrame`.

Using `textContent` means user and assistant content is treated as plain text.
HTML tags included in a message are shown as text and are not run as markup.

### `tools.js` — external data functions

`fetchJson(url)` is a shared helper. It uses `fetch`, throws an error when the
HTTP response is not successful, and parses the response body as JSON.

`getCurrentWeather({ location })` URL-encodes the supplied location, requests
wttr.in's JSON endpoint, selects the first entry in `current_condition`, and
returns that record as a JSON string.

`getLocation()` requests JSON from ipapi's location endpoint and returns the
response as a JSON string.

The exported `functions` array tells the OpenAI SDK which functions the model
can call and describes their argument schemas. Weather requires a string
`location`; location lookup takes no arguments. The weather definition also
provides `JSON.parse` as its parser for the returned JSON string.

### `vite.config.js` — development environment handling

Uses Vite's `loadEnv()` to read environment values for the active mode. It
defines the literal `process.env.OPENAI_API_KEY` in the client bundle so the
reference in `index.js` can be replaced during Vite's build/serve process.

This makes the current frontend lookup work with Vite when the variable is
configured. It does **not** make the key private: the replacement is delivered
to the browser.

### `package.json` — dependencies and commands

- `openai` is the OpenAI JavaScript SDK dependency.
- `vite` is the development server and frontend build tool.
- The `dev` script runs `vite`.
- `"type": "module"` enables JavaScript ES module syntax in Node-based
  configuration files.

### `images/send-btn-icon.png` — send icon

The image is used inside the form's submit button and sized by the
`.send-btn-icon` CSS class.

## Available tools

### Weather: `getCurrentWeather`

- **Input:** a place name in the `location` string.
- **Service:** `https://wttr.in/`.
- **Request format:** JSON via the `?format=j1` query parameter.
- **Returned value:** the first current-condition object, encoded as JSON text.
- **Example user request:** “What's the weather in Paris?”

### Approximate location: `getLocation`

- **Input:** none.
- **Service:** `https://ipapi.co/json/`.
- **Returned value:** the JSON response from ipapi as JSON text.
- **Accuracy:** based on the public IP address seen by the service; it is not
  GPS and may only identify a broad region.

Both services are third parties. Requests may fail due to connectivity,
service limits, CORS or service policy changes, or invalid/unexpected response
data. The app does not add retries or validate the shape of the returned JSON
against a detailed schema.

## Configuration

### Environment variable

The app expects:

```env
OPENAI_API_KEY=your-api-key
```

Vite reads this through `loadEnv(mode, process.cwd(), '')`, and the config
exposes it to `index.js` as `process.env.OPENAI_API_KEY`. The empty prefix
argument means Vite loads variables without requiring the usual `VITE_` prefix.

Do not check a real `.env` file into source control. Ensure `.env` is ignored by
Git before adding credentials to the project.

### Changing the model or instructions

The model name and system message are in `index.js`. The model name must be
available to the API account. The system message controls the assistant's
general response style but does not guarantee that it will call a tool for
every relevant request.

### Adding another tool

To add a tool, implement and export its JavaScript function in `tools.js`, then
add a matching item to the exported `functions` array. The schema must describe
the function's arguments accurately. The SDK runner receives this array from
`index.js` and makes those functions available to the model.

## Security and privacy

The current app is a frontend-only prototype. The OpenAI client is created in
the browser with `dangerouslyAllowBrowser: true`, and Vite replaces the API key
reference with a value that the browser can access. Anyone who can load the
application can inspect its frontend code and potentially extract the key.

- Never put a long-lived or production API key in a browser-delivered app.
- A `.env` file helps keep a key out of source code, but does not hide it when
  Vite injects it into client-side code.
- Use a throwaway key with strict usage limits only for local experimentation.
- For a shared or public app, send requests to a backend you control. Keep the
  OpenAI key on that backend, and have the browser call your backend instead.
- Consider adding authentication, request validation, rate limiting, and
  usage controls on the backend.

The location tool sends a request to ipapi, which can observe the public IP
address making the request. The weather tool sends the user-provided location
to wttr.in. Avoid entering sensitive or private information into the chat.

## Limitations and next steps

- **No backend:** all OpenAI calls originate from the browser.
- **No safe production key storage:** the client bundle can expose the key.
- **No persistence:** chat history disappears on reload.
- **No authentication or rate limiting:** there is no user/account control.
- **No loading or cancellation UI:** the submit button is not disabled while
  an answer is being generated, and requests cannot be cancelled through the
  interface.
- **Limited error handling:** failures are shown in the chat and logged, but
  the app does not distinguish API, network, tool, or invalid-data errors.
- **No response validation:** tool response JSON is parsed, but expected fields
  are not comprehensively validated.
- **Model availability can change:** the configured preview model may need to
  be replaced.
- **No automated tests, lint command, or production build command** are defined
  in the current `package.json`.
