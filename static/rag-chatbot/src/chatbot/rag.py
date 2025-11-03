import os
import json
import re
from typing import List, Tuple
import requests
from dotenv import load_dotenv

from .hybrid_retriever import get_retriever

load_dotenv()

OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY")
OPENROUTER_MODEL = os.environ.get("OPENROUTER_MODEL", "gryphe/mythomax-l2-13b")
SYSTEM_PROMPT = os.environ.get("RAG_SYSTEM_PROMPT", "You are an assistant that uses supplied documents to answer.")


def build_prompt(query: str, contexts: List[dict]) -> str:
    # Clean up context text by removing bracketed source references
    cleaned_contexts = []
    for c in contexts:
        cleaned_text = re.sub(r'\s*\[.*?__.*?\]', '', c['text']).strip()
        if cleaned_text:
            cleaned_contexts.append(cleaned_text)

    ctx_text = "\n\n---\n\n".join(cleaned_contexts)

    # Define the standard concise response format
    concise_formatting_instructions = '''
Here’s a concise overview of the topic based on the provided documents.

✅ **Key points**
- [Bulleted list of key findings and data points]
- [Another key finding]

⚠️ **Trends & context**
- [Description of relevant trends, context, or related information]

📍 **Why it matters**
- [Explanation of the significance of the information]

If you like, I can provide more details on any of these points.
'''

    # Define the detailed response format for in-depth queries
    detailed_formatting_instructions = '''
Here is a detailed breakdown of the topic based on the provided documents.

**📝 Overview**

[A brief, high-level summary of the main points, presented in a clear, introductory paragraph.]

**📊 Key Findings**

[A paragraph explaining the first key finding in detail, with supporting data and examples woven into the text.]

[A second paragraph explaining the next key finding, ensuring clear spacing and readability.]

**📈 Deeper Analysis**

[A paragraph providing an in-depth analysis of the trends, context, and implications of the findings. This section should be well-spaced and easy to follow.]

**💡 Conclusion**

[A concluding paragraph that summarizes the most important takeaways and offers final thoughts.]

Let me know if you need further clarification on any of these points.
'''

    # Check for keywords in the query to determine which format to use
    if any(keyword in query.lower() for keyword in ['detailed', 'in-depth', 'comprehensive']):
        formatting_instructions = detailed_formatting_instructions
        instruction_text = "Your response should be formatted in a detailed and comprehensive style, using emojis and clear headings as demonstrated below. "
    else:
        formatting_instructions = concise_formatting_instructions
        instruction_text = "Your response should be formatted in a conversational and easy-to-read style, using emojis and clear headings as demonstrated below. "

    # Construct the final prompt with the new instructions
    prompt = (
        f"{SYSTEM_PROMPT}\n\n"
        "Use the following extracted document snippets to answer the user query. "
        f"{instruction_text}"
        "Do not include any source citations, document IDs, or bracketed references in your response.\n\n"
        f"Context:\n{ctx_text}\n\n"
        f"User question: {query}\n\n"
        f"Please format your answer like this:\n{formatting_instructions}\n"
        "Answer:"
    )
    return prompt


def generate_answer(query: str, top_k: int = 4) -> Tuple[str, List[dict]]:
    # Define a list of common greetings and simple conversational queries
    greetings = ["hello", "hi", "hey", "greetings", "howdy", "yo"]
    simple_phrases = {
        "how are you": "I'm just a bot, but I'm doing great! How can I help you?",
        "what's up": "Not much! Ready to answer your questions.",
        "thank you": "You're welcome!",
        "thanks": "You're welcome!",
        "bye": "Goodbye! Have a great day!",
    }

    cleaned_query = query.lower().strip().rstrip('?.!')

    # Check for simple phrases or greetings
    if cleaned_query in simple_phrases:
        return simple_phrases[cleaned_query], []
    
    query_words = cleaned_query.split()
    if query_words and query_words[0] in greetings and len(query_words) <= 2:
        return "Hello! How can I help you with your agricultural questions today?", []

    # If the query is not a simple greeting or phrase, use the RAG model
    retriever = get_retriever()
    results = retriever.hybrid_search(query, top_k=top_k)

    # Sort by relevance score
    results.sort(key=lambda x: x['score'], reverse=True)

    contexts = [r["doc"] for r in results]
    prompt = build_prompt(query, contexts)

    try:
        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            },
            json={
                "model": OPENROUTER_MODEL,
                "messages": [
                    {"role": "user", "content": prompt},
                ],
            }
        )
        response.raise_for_status()
        return response.json()['choices'][0]['message']['content'], contexts
    except Exception as e:
        fallback = f"[RAG generation failed: {e}]"
        fallback += "\n\nContext used:\n" + "\n\n".join([c["text"][:500] for c in contexts])
        return fallback, contexts