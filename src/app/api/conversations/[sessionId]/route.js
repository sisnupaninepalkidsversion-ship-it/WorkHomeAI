import sql from "@/app/api/utils/sql";

// Get a specific conversation by session ID
export async function GET(request, { params }) {
  try {
    const { sessionId } = params;

    if (!sessionId) {
      return Response.json(
        { error: "Session ID is required" },
        { status: 400 },
      );
    }

    const conversation = await sql`
      SELECT * FROM conversations 
      WHERE session_id = ${sessionId}
    `;

    if (conversation.length === 0) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    return Response.json({ conversation: conversation[0] });
  } catch (error) {
    console.error("Error fetching conversation:", error);
    return Response.json(
      { error: "Failed to fetch conversation" },
      { status: 500 },
    );
  }
}

// Update conversation title
export async function PATCH(request, { params }) {
  try {
    const { sessionId } = params;
    const { title } = await request.json();

    if (!sessionId) {
      return Response.json(
        { error: "Session ID is required" },
        { status: 400 },
      );
    }

    if (!title) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }

    const result = await sql`
      UPDATE conversations 
      SET title = ${title}
      WHERE session_id = ${sessionId}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    return Response.json({ conversation: result[0] });
  } catch (error) {
    console.error("Error updating conversation:", error);
    return Response.json(
      { error: "Failed to update conversation" },
      { status: 500 },
    );
  }
}

// Delete a conversation
export async function DELETE(request, { params }) {
  try {
    const { sessionId } = params;

    if (!sessionId) {
      return Response.json(
        { error: "Session ID is required" },
        { status: 400 },
      );
    }

    const result = await sql`
      DELETE FROM conversations 
      WHERE session_id = ${sessionId}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    return Response.json({ message: "Conversation deleted successfully" });
  } catch (error) {
    console.error("Error deleting conversation:", error);
    return Response.json(
      { error: "Failed to delete conversation" },
      { status: 500 },
    );
  }
}
