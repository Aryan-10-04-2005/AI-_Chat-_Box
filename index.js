import OpenAI from "openai"
import { getCurrentWeather, getLocation, functions } from "./tools"
import { renderNewMessage } from "./dom"

export const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    dangerouslyAllowBrowser: true
})



const messages = [
    {
        role: "system", content: `
You are a helpful AI agent. Transform technical data into engaging, 
conversational responses, but only include the normal information a 
regular person might want unless they explicitly ask for more. Provide 
highly specific answers based on the information you're given. Prefer 
to gather information with the tools provided to you rather than 
giving basic, generic answers.
`
    },
]

async function agent(query) {
    messages.push({ role: "user", content: query })
    renderNewMessage(query, "user")

    if (!process.env.OPENAI_API_KEY) {
        const warningMessage = "It looks like your OpenAI API key is missing. Please configure the OPENAI_API_KEY environment variable in a .env file to chat with the agent."
        renderNewMessage(warningMessage, "assistant")
        messages.push({ role: "assistant", content: warningMessage })
        return
    }

    try {
        const runner = openai.beta.chat.completions.runFunctions({
            model: "gpt-4-1106-preview",
            messages,
            functions
        }).on("message", (message) => console.log(message))

        const finalContent = await runner.finalContent()
        
        // Sync the conversation history back to our local messages array,
        // which includes the assistant's response and any tool calls/responses.
        messages.length = 0
        messages.push(...runner.messages)

        renderNewMessage(finalContent, "assistant")
    } catch (err) {
        console.error("Error communicating with AI agent:", err)
        const errorMessage = `Something went wrong: ${err.message || "Unknown error"}`
        renderNewMessage(errorMessage, "assistant")
        messages.push({ role: "assistant", content: errorMessage })
    }
}

document.getElementById("form").addEventListener("submit", async function (event) {
    event.preventDefault()
    const inputElement = document.getElementById("user-input")
    inputElement.focus()
    const formData = new FormData(event.target)
    const query = formData.get("user-input")
    event.target.reset()
    await agent(query)
})