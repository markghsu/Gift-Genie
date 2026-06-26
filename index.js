import OpenAI from "openai"

console.log(import.meta.env)
const openai = new OpenAI({
        apiKey: import.meta.env.VITE_AI_APIKEY,
        baseURL: import.meta.env.VITE_AI_URL,
        dangerouslyAllowBrowser: true,
        anthropicDangerousDirectBrowserAccess:true
})

const messages = [{
        role: "system", 
        content: `Please give gift suggestions that are succinct and realistic.
        Skip any introductions or conclusions. Only list the gift ideas. List a maximum of 5 gift ideas.
        Limit responses to 100 words.` 
}]

window.askAIFromUI = askAIFromUI
window.askAI = askAI

document.getElementById('gift-input').addEventListener("submit",askAIFromUI);
document.getElementById('prompt').addEventListener("keypress", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        document.getElementById('ask-btn').click()
    }
});

async function askAI(prompt) {
    messages.push({ role: "user", content: prompt })
    const response = await openai.chat.completions.create({
        model: import.meta.env.VITE_AI_MODEL,
        messages: messages,
    },{ headers: { 'anthropic-dangerous-direct-browser-access': 'true' }})
    messages.push(response.choices[0].message)
    return response.choices[0].message.content
}

async function askAIFromUI(event) {
    event.preventDefault()
    const fdata = new FormData(event.target)
    const prompt = fdata.get('prompt')
    if(!prompt) return
    event.target.reset()
    document.getElementById('ai-output').classList.remove('loaded')
    document.getElementById('ai-output').classList.add('loading')
    try {
        const data = await askAI(prompt)
        document.getElementById('ai-data').textContent = data
        document.getElementById('ai-output').classList.add('loaded')
        document.getElementById('ai-output').classList.remove('loading')
    } catch (e) {
        console.error(e)
        document.getElementById('ai-output').classList.remove('loading')
        document.getElementById('ai-data').textContent = "Error occurred while fetching AI response. Please try again later."
    }
}