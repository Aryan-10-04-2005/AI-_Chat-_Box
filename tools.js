async function fetchJson(url) {
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`)
    }

    return response.json()
}

export async function getCurrentWeather({ location }) {
    const data = await fetchJson(`https://wttr.in/${encodeURIComponent(location)}?format=j1`)
    const currentCondition = data.current_condition?.[0] || {}
    return JSON.stringify(currentCondition)
}

export async function getLocation() {
    const data = await fetchJson("https://ipapi.co/json/")
    return JSON.stringify(data)
}

export const functions = [
    {
        function: getCurrentWeather,
        parse: JSON.parse,
        parameters: {
            type: "object",
            properties: {
                location: {
                    type: "string",
                    description: "The name of the city from where to get the weather"
                }
            },
            required: ["location"]
        }
    },
    {
        function: getLocation,
        parameters: {
            type: "object",
            properties: {}
        }
    },
]