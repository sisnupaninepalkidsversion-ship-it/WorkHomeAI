import sql from "@/app/api/utils/sql";

// Create a new message
export async function POST(request) {
  try {
    const { conversationId, messageType, content, tokensUsed } =
      await request.json();

    if (!conversationId || !messageType || !content) {
      return Response.json(
        {
          error: "Conversation ID, message type, and content are required",
        },
        { status: 400 },
      );
    }

    if (!["user", "ai"].includes(messageType)) {
      return Response.json(
        {
          error: 'Message type must be either "user" or "ai"',
        },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO messages (conversation_id, message_type, content, tokens_used)
      VALUES (${conversationId}, ${messageType}, ${content}, ${tokensUsed || 0})
      RETURNING *
    `;

    return Response.json({ message: result[0] });
  } catch (error) {
    console.error("Error creating message:", error);
    return Response.json(
      { error: "Failed to create message" },
      { status: 500 },
    );
  }
}

// Get messages with optional filtering
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("conversationId");
    const limit = parseInt(searchParams.get("limit")) || 100;
    const offset = parseInt(searchParams.get("offset")) || 0;

    let query;
    if (conversationId) {
      // First, get the conversation database ID from session_id
      const conversation = await sql`
        SELECT id FROM conversations WHERE session_id = ${conversationId}
      `;

      if (conversation.length === 0) {
        return Response.json(
          { error: "Conversation not found" },
          { status: 404 },
        );
      }

      const conversationDbId = conversation[0].id;

      // Get messages for the conversation
      query = sql`
        SELECT * FROM messages 
        WHERE conversation_id = ${conversationDbId}
        ORDER BY created_at ASC
        LIMIT ${limit} OFFSET ${offset}
      `;
    } else {
      query = sql`
        SELECT m.*, c.session_id, c.title as conversation_title
        FROM messages m
        JOIN conversations c ON m.conversation_id = c.id
        ORDER BY m.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `;
    }

    const messages = await query;
    return Response.json({ messages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return Response.json(
      { error: "Failed to fetch messages" },
      { status: 500 },
    );
  }
}
