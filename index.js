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

    try {
        let data = ''
        const response = await fetch("/api/gift", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userPrompt: prompt })
        })
        if (!response.ok || !response.body) {
            throw response.statusText
        }

        /**
         * WE CANNOT TREAT THE READABLE STREAM AS AN ITERABLE STREAM
         * AND USE for await (const chunk of stream) {...} TO READ IT
         * BECAUSE SAFARI DOES NOT SUPPORT ASYNC ITERABLE STREAMS
         * https://caniuse.com/wf-async-iterable-streams
         * 
         * INSTEAD, WE WILL LOOP DIRECTLY THROUGH THE RESPONSE WITH A READER AND READ UNTIL COMPLETION OF STREAM
         */

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        while (true) {
            const { value, done } = await reader.read()
            if (done) {
                break
            }
            const chunk = JSON.parse(decoder.decode(value, { stream: true }))
            data += chunk["content"]
            if(data) {
                if(! document.getElementById('ai-output').classList.contains('loaded')){
                    document.getElementById('ai-output').classList.add('loaded')
                }
                document.getElementById('ai-output').classList.remove('loading')
                document.getElementById('ai-data').innerHTML = DOMPurify.sanitize(marked.parse(data));
            }
        }
    }
    catch(error){
        console.error(error)
        document.getElementById('ai-data').textContent = "Error occurred while fetching AI response. Please try again later."
    } 
    finally {
        document.getElementById('ai-output').classList.add('loaded')
        document.getElementById('ai-output').classList.remove('loading')
    }
}