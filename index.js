import OpenAI from "openai"
import Anthropic from "@anthropic-ai/sdk"
import { marked } from "marked";
import DOMPurify from "dompurify";

console.log(import.meta.env)
// const openai = new OpenAI({
//         apiKey: import.meta.env.VITE_AI_APIKEY,
//         baseURL: import.meta.env.VITE_AI_URL,
//         dangerouslyAllowBrowser: true
// })

const client = new Anthropic({
  apiKey:  import.meta.env.VITE_AI_APIKEY,
  dangerouslyAllowBrowser:true
});

const messages = []

document.getElementById('gift-input').addEventListener("submit",askAIFromUI);
document.getElementById('prompt').addEventListener("keypress", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        document.getElementById('ask-btn').click()
    }
});

async function* askAI(prompt) {
    messages.push({ role: "user", content: prompt })
    const stream = await client.messages.create({
        model: import.meta.env.VITE_AI_MODEL,
        max_tokens: 1024,
        messages: messages,
        stream: true,
        tools: [{
            type: "web_search_20260318",
            name: "web_search",
            allowed_callers: ["direct"],
            response_inclusion: "excluded"
        }],
        system: `You are a gift genie with web search.
        The user will describe the gift's recipient.
        Please give gift suggestions that are succinct and realistic.
        Skip any introductions or conclusions.
        Only list the gift ideas. Don't list any preamble. Don't tell the user what you are doing.
        List a maximum of 5 gift ideas.
        Your response must be in structured Markdown.
        
        Please include links directly to the item if it is available online. Use Web search tool. If the gift is not available online, please provide a suggestion for where to find it.
        Prefer products that are widely available and well-reviewed.
        If you can't find a working link, say so rather than guessing. Do not guess.
        Each gift must have:
            - A clear heading with the specific product name
            - A short explanation of why the gift fits
        If the user mentions a location or time constraint, add a section under each gift that
        gives a recommendation for how to obtain the gift within the given constraints.

        End with a section with an H2 heading titled "Questions for you" that contains follow-ups that would help improve gift suggestions.
        <examples>
        <example>
        User: I'm looking for a gift for my sister who loves to cook.
        AI: 
        - ### A Set of High-Quality Kitchen Knives
            A sharp, well-balanced knife (8-10 inches) transforms food prep and is the workhorse of any kitchen. Look for brands like Victorinox or Wüsthof for durability.
            You can buy this on Amazon:
            https://www.amazon.com/Knives/b
        - ### Cookbook by a Favorite Chef or Cuisine
            A beautifully illustrated cookbook focused on a specific cuisine or cooking style they enjoy gives them inspiration and new techniques to explore.
            For example, the book 'Good Things' by Samin Nostrat:
            https://www.barnesandnoble.com/w/good-things-samin-nosrat/1146961244
        - ### Digital Kitchen Scale
            Precise measurements improve baking and recipe consistency. A reliable scale with clear readouts makes cooking more efficient and professional.
            Here is one example available on Amazon:
            https://www.amazon.com/Etekcity-Multifunction-Stainless-Batteries-Included/dp/B0113UZJE2/ref=sr_1_5
        - ### Cast Iron Skillet or Dutch Oven
            Versatile cookware that lasts a lifetime and improves with use. Perfect for everything from searing to slow cooking to baking bread.
            Le Creuset is a popular brand, available here:
            https://www.lecreuset.com/signature-round-deep-oven-6-5-qt/211950US.html

        ## Questions for you
        
        - What's your budget?
        
        - Do they have any dietary preferences or cooking styles they focus on (baking, grilling, specific cuisines)?
        
        - What's their current skill level—beginner, intermediate, or advanced?
        
        - Do they have limited kitchen space or storage?
        
        - Are there any cooking tools they've mentioned wanting?
        </example>
        <example>
        User: I'm looking for a gift for my sister who loves to cook. I am currently at the airport.
        AI:
        - ### Gourmet Food or Spice Set
            Artisanal spice blends, infused oils, truffle salt, or gourmet food items are great gifts for a home chef. These are lightweight and make excellent gifts.
            #### How to get it at the airport
            You can look for specialty food shops in the terminal, or else some restaurants may have branded spices that they sell.
        - ### Cookbook by a Favorite Chef or Cuisine
            A beautifully illustrated cookbook focused on a specific cuisine or cooking style they enjoy gives them inspiration and new techniques to explore.
            #### How to get it at the airport
            Browse airport bookstores for cookbooks by popular chefs or focused on specific cuisines. Travel-friendly and easy to pack in carry-on luggage.
        - ### Travel Kitchen equipment
            Kitchen scales can make measurements improve baking and recipe consistency. A reliable scale with clear readouts makes cooking more efficient and professional.
            #### How to get it at the airport
            Shop electronics or travel stores for items like a digital kitchen timer, measuring spoon set, or silicone food prep tools that fit easily in luggage.
        - ### Food-Themed Travel Accessories
            Branded kitchen towels, aprons, or insulated food containers with cooking themes are practical for someone who loves the kitchen.
            #### How to get it at the airport
            Airport gift shops carry many kinds of merchandise which are decorated with themes related to different hobbies, including cooking. 

        ## Questions for you
        
        - What's your budget?
        
        - How much carry-on space do you have available?
        
        - Do you know their favorite cuisines or cooking style?
        
        - Would they prefer something consumable (food/spices) or a reusable kitchen item?
        
        - Are there any dietary restrictions they follow?
        </example>
        </examples>
        ` 
    })

    const msg = {
        role: "assistant",
        content: ''
    }

    for await (const chunk of stream) {
        console.log("hello")
        console.log(chunk)
        switch (chunk.type) {
            case "content_block_start":
                if(chunk.content_block.type !== 'text') continue
                msg.content += chunk.content_block.text
                //yield chunk.content_block.text
                break;
            case "content_block_delta":
                if(chunk.delta.type !== 'text_delta') continue
                msg.content += chunk.delta.text
                yield chunk.delta.text
                break;
            case "message_stop":
                break;
        }
    }
    messages.push(msg)
    console.log(messages)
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
        
        document.getElementById('ai-output').classList.add('loaded')
        document.getElementById('ai-output').classList.remove('loading')
        let data = ''
        const stream = await askAI(prompt)
        for await (const chunk of stream) {
            data += chunk;
            document.getElementById('ai-data').innerHTML = DOMPurify.sanitize(marked.parse(data))
        }
    } catch (e) {
        console.error(e)
        document.getElementById('ai-data').textContent = "Error occurred while fetching AI response. Please try again later."
    } finally {
        document.getElementById('ai-output').classList.remove('loading')
    }
}