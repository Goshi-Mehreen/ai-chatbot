const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export const sendMessageToGemini = async (conversation) => {
  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [
          {
            role: "system",
            content:
              "You are NovaAI, a helpful AI assistant. Remember and use the conversation context when answering.",
          },
          ...conversation,
        ],
      }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Groq API Error");
  }

  return data.choices[0].message.content;
};
