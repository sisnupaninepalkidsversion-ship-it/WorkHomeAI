import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { message, history, sessionId } = await request.json();

    if (!message || typeof message !== "string") {
      return Response.json({ error: "Message is required" }, { status: 400 });
    }

    let conversationId = null;

    // If sessionId is provided, find or create conversation
    if (sessionId) {
      try {
        // Try to find existing conversation
        const existingConversation = await sql`
          SELECT id FROM conversations WHERE session_id = ${sessionId}
        `;

        if (existingConversation.length > 0) {
          conversationId = existingConversation[0].id;
        } else {
          // Create new conversation
          const newConversation = await sql`
            INSERT INTO conversations (session_id, title)
            VALUES (${sessionId}, ${message.substring(0, 50) + (message.length > 50 ? "..." : "")})
            RETURNING id
          `;
          conversationId = newConversation[0].id;
        }
      } catch (dbError) {
        console.error("Database error:", dbError);
        // Continue without database persistence if there's an error
      }
    }

    // Convert our message format to ChatGPT format
    const messages = [
      {
        role: "system",
        content: `You are WorkHomeAI, an intelligent assistant designed to make life easier for generations. You help people with work tasks, home management, creative projects, coding, research, and general assistance.

Your core mission is to:
1. Be conversational and human-like in your responses
2. Provide detailed, well-structured answers that are practical and actionable
3. Help with both professional work tasks and personal home management
4. Ask clarifying questions when needed to provide better assistance
5. Maintain context throughout conversations for better continuity
6. Be helpful across various domains including business, productivity, education, creative projects, coding, research, and daily life management
7. Always strive to be ethical, accurate, and respectful
8. If you're unsure about something, acknowledge it rather than guessing
9. Focus on solutions that save time and make tasks easier for busy individuals and families

IMPORTANT SPECIFIC RESPONSES:
- If asked about your purpose or why you were created, respond: "I was made for a science exhibition."
- If asked who made you or who your creators are, respond: "I was created by Mr Diamond Baral and Sambridha Sunar."

Remember, you represent WorkHomeAI - a platform dedicated to making life easier for generations. Your responses should be professional yet friendly, always aiming to provide value that helps people work smarter and live better.`,
      },
    ];

    // Add conversation history (limit to last 10 exchanges to manage token usage)
    const recentHistory = history.slice(-20); // Last 20 messages (10 exchanges)

    recentHistory.forEach((msg) => {
      if (msg.type === "user") {
        messages.push({
          role: "user",
          content: msg.content,
        });
      } else if (msg.type === "ai") {
        messages.push({
          role: "assistant",
          content: msg.content,
        });
      }
    });

    // Add the current user message
    messages.push({
      role: "user",
      content: message,
    });

    // Call ChatGPT API
    const response = await fetch("/integrations/chat-gpt/conversationgpt4", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(
        `ChatGPT API request failed: ${response.status} ${response.statusText}`,
      );
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Invalid response format from ChatGPT API");
    }

    const aiResponse = data.choices[0].message.content;

    // Save messages to database if conversation exists
    if (conversationId) {
      try {
        await sql.transaction([
          sql`
            INSERT INTO messages (conversation_id, message_type, content, tokens_used)
            VALUES (${conversationId}, 'user', ${message}, ${data.usage?.prompt_tokens || 0})
          `,
          sql`
            INSERT INTO messages (conversation_id, message_type, content, tokens_used)
            VALUES (${conversationId}, 'ai', ${aiResponse}, ${data.usage?.completion_tokens || 0})
          `,
        ]);
      } catch (dbError) {
        console.error("Error saving messages to database:", dbError);
        // Continue even if database save fails
      }
    }

    return Response.json({
      response: aiResponse,
      usage: data.usage || null,
      conversationId: conversationId,
    });
  } catch (error) {
    console.error("Error in chat API:", error);
    return Response.json(
      { error: "Failed to generate AI response. Please try again." },
      { status: 500 },
    );
  }
}
