import { marked } from "marked";
import DOMPurify from "dompurify";

const messages = []

document.getElementById('gift-input').addEventListener("submit",askAIFromUI);
document.getElementById('prompt').addEventListener("keypress", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        document.getElementById('ask-btn').click()
    }
});

async function askAIFromUI(event) {
    event.preventDefault()
    const fdata = new FormData(event.target)
    const prompt = fdata.get('prompt')
    if(!prompt) return
    
    document.getElementById('ai-output').classList.remove('loaded')
    document.getElementById('ai-output').classList.add('loading')
        fetch("/api/gift", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userPrompt: prompt })
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error(error)
                document.getElementById('ai-data').textContent = "Error occurred while fetching AI response. Please try again later."
            } else {
                document.getElementById('ai-data').innerHTML = DOMPurify.sanitize(marked.parse(data.content));
            }
        })
        .catch(error => {
            console.error(error)
            document.getElementById('ai-data').textContent = "Error occurred while fetching AI response. Please try again later."
        }).finally ( () => {
            document.getElementById('ai-output').classList.add('loaded')
            document.getElementById('ai-output').classList.remove('loading')
        })
        
        // let data = ''
        // const stream = await askAI(prompt)
        // for await (const chunk of stream) {
        //     data += chunk;
        //     document.getElementById('ai-data').innerHTML = DOMPurify.sanitize(marked.parse(data))
        // }
}