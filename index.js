import OpenAI from "openai"

console.log(import.meta.env)
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_AI_APIKEY,
  baseURL: import.meta.env.VITE_AI_URL,
  dangerouslyAllowBrowser: true,
  anthropicDangerousDirectBrowserAccess:true
})
window.askAIFromUI = askAIFromUI
window.askAI = askAI

document.getElementById('ask-btn').addEventListener("click",askAIFromUI);

async function askAI(prompt) {
  const response = await openai.chat.completions.create({
    model: import.meta.env.VITE_AI_MODEL,
    max_completion_tokens: 128,
    messages: [{ role: "user", content: prompt }],
  },{ headers: { 'anthropic-dangerous-direct-browser-access': 'true' }})
  return response.choices[0].message.content
}

async function askAIFromUI() {
  const prompt = document.getElementById('prompt').value
  document.getElementById('prompt').value = ""
  const data = await askAI(prompt)
  document.getElementById('ai-data').innerText = data;
}