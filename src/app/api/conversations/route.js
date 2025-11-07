import sql from "@/app/api/utils/sql";

// Create a new conversation
export async function POST(request) {
  try {
    const { sessionId, title } = await request.json();

    if (!sessionId) {
      return Response.json(
        { error: "Session ID is required" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO conversations (session_id, title)
      VALUES (${sessionId}, ${title || "New Conversation"})
      RETURNING *
    `;

    return Response.json({ conversation: result[0] });
  } catch (error) {
    console.error("Error creating conversation:", error);
    return Response.json(
      { error: "Failed to create conversation" },
      { status: 500 },
    );
  }
}

// Get all conversations
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit")) || 50;
    const offset = parseInt(searchParams.get("offset")) || 0;

    const conversations = await sql`
      SELECT c.*, 
             COUNT(m.id) as message_count,
             MAX(m.created_at) as last_message_at
      FROM conversations c
      LEFT JOIN messages m ON c.id = m.conversation_id
      GROUP BY c.id
      ORDER BY c.updated_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    return Response.json({ conversations });
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return Response.json(
      { error: "Failed to fetch conversations" },
      { status: 500 },
    );
  }
}
