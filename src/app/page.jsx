"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send,
  Bot,
  User,
  Loader2,
  MessageSquare,
  Plus,
  Menu,
  X,
  Palette,
  Mountain,
  Sparkles,
} from "lucide-react";

export default function AIChat() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "ai",
      content: "What's on your mind?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backgroundTheme, setBackgroundTheme] = useState("sakura"); // sakura or cyberpunk
  const [showBackgroundSelector, setShowBackgroundSelector] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Generate session ID on component mount
  useEffect(() => {
    const newSessionId =
      "session_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
    setSessionId(newSessionId);
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const response = await fetch("/api/conversations");
      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations || []);
      }
    } catch (error) {
      console.error("Error loading conversations:", error);
    }
  };

  const startNewConversation = () => {
    const newSessionId =
      "session_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
    setSessionId(newSessionId);
    setMessages([
      {
        id: 1,
        type: "ai",
        content: "What's on your mind?",
        timestamp: new Date(),
      },
    ]);
    setSidebarOpen(false);
  };

  const loadConversation = async (conversationSessionId) => {
    try {
      const response = await fetch(
        `/api/messages?conversationId=${conversationSessionId}`,
      );
      if (response.ok) {
        const data = await response.json();
        const loadedMessages = data.messages.map((msg) => ({
          id: msg.id,
          type: msg.message_type,
          content: msg.content,
          timestamp: new Date(msg.created_at),
        }));
        setMessages(loadedMessages);
        setSessionId(conversationSessionId);
        setSidebarOpen(false);
      }
    } catch (error) {
      console.error("Error loading conversation:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: input.trim(),
          history: messages,
          sessionId: sessionId,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `API request failed: ${response.status} ${response.statusText}`,
        );
      }

      const data = await response.json();

      const aiMessage = {
        id: Date.now() + 1,
        type: "ai",
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Reload conversations to update sidebar
      loadConversations();
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = {
        id: Date.now() + 1,
        type: "ai",
        content:
          "I apologize, but I encountered an error processing your request. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [input]);

  // Background theme styles
  const getBackgroundStyle = () => {
    if (backgroundTheme === "sakura") {
      return {
        background: `
          linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%),
          radial-gradient(circle at 20% 50%, #ff9a9e 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, #fecfef 0%, transparent 50%),
          radial-gradient(circle at 40% 80%, #ff9a9e 0%, transparent 50%)
        `,
      };
    } else {
      return {
        background: `
          linear-gradient(135deg, #667eea 0%, #764ba2 100%),
          radial-gradient(circle at 30% 70%, #a8edea 0%, transparent 50%),
          radial-gradient(circle at 70% 30%, #fed6e3 0%, transparent 50%),
          radial-gradient(circle at 50% 50%, #667eea 0%, transparent 50%)
        `,
      };
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Anime Background */}
      <div
        className="fixed inset-0 z-0 opacity-20"
        style={getBackgroundStyle()}
      >
        {/* Floating particles */}
        <div className="absolute inset-0">
          {backgroundTheme === "sakura" ? (
            // Sakura petals
            <>
              <div className="absolute top-10 left-10 w-3 h-3 bg-pink-400 rounded-full opacity-60 animate-float-slow"></div>
              <div className="absolute top-20 right-32 w-2 h-2 bg-pink-300 rounded-full opacity-80 animate-float-medium"></div>
              <div className="absolute top-40 left-1/4 w-4 h-4 bg-pink-200 rounded-full opacity-40 animate-float-fast"></div>
              <div className="absolute bottom-40 right-20 w-3 h-3 bg-pink-400 rounded-full opacity-50 animate-float-slow"></div>
              <div className="absolute bottom-20 left-20 w-2 h-2 bg-pink-300 rounded-full opacity-70 animate-float-medium"></div>
              <div className="absolute top-60 right-10 w-5 h-5 bg-pink-200 rounded-full opacity-30 animate-float-fast"></div>
            </>
          ) : (
            // Cyberpunk particles
            <>
              <div className="absolute top-16 left-16 w-1 h-8 bg-blue-400 opacity-60 animate-pulse"></div>
              <div className="absolute top-32 right-24 w-1 h-6 bg-purple-400 opacity-80 animate-pulse"></div>
              <div className="absolute bottom-32 left-32 w-1 h-10 bg-cyan-400 opacity-50 animate-pulse"></div>
              <div className="absolute bottom-16 right-16 w-1 h-4 bg-pink-400 opacity-70 animate-pulse"></div>
              <div className="absolute top-48 left-1/3 w-2 h-2 bg-blue-300 opacity-60 animate-ping"></div>
              <div className="absolute bottom-48 right-1/3 w-2 h-2 bg-purple-300 opacity-40 animate-ping"></div>
            </>
          )}
        </div>
      </div>

      {/* Background Theme Selector */}
      <div className="fixed top-4 right-4 z-60">
        <div className="relative">
          <button
            onClick={() => setShowBackgroundSelector(!showBackgroundSelector)}
            className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-full p-3 hover:bg-white transition-all duration-200 shadow-lg"
          >
            <Palette className="w-5 h-5 text-gray-700" />
          </button>

          {showBackgroundSelector && (
            <div className="absolute top-12 right-0 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg p-3 shadow-xl min-w-[160px]">
              <p className="text-xs text-gray-600 mb-2 font-medium">
                Background Theme
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setBackgroundTheme("sakura");
                    setShowBackgroundSelector(false);
                  }}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    backgroundTheme === "sakura"
                      ? "bg-pink-100 text-pink-700 border border-pink-200"
                      : "hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Sakura Garden</span>
                </button>
                <button
                  onClick={() => {
                    setBackgroundTheme("cyberpunk");
                    setShowBackgroundSelector(false);
                  }}
                  className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    backgroundTheme === "cyberpunk"
                      ? "bg-purple-100 text-purple-700 border border-purple-200"
                      : "hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  <Mountain className="w-4 h-4" />
                  <span>Cyber Neon</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Conversations
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-md hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* New Conversation Button */}
          <div className="p-4">
            <button
              onClick={startNewConversation}
              className="w-full flex items-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Conversation</span>
            </button>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => loadConversation(conversation.session_id)}
                className={`w-full text-left p-3 rounded-lg hover:bg-gray-100 transition-colors ${
                  sessionId === conversation.session_id
                    ? "bg-blue-50 border border-blue-200"
                    : ""
                }`}
              >
                <div className="flex items-start space-x-2">
                  <MessageSquare className="w-4 h-4 mt-1 text-gray-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {conversation.title || "Untitled Conversation"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {conversation.message_count} messages
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(conversation.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-md hover:bg-gray-100"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="w-12 h-12 flex items-center justify-center">
                <img
                  src="https://ucarecdn.com/92fa6845-6020-412e-b7b4-c65cdb3f60ff/-/format/auto/"
                  alt="WorkHomeAI Logo"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  WorkHomeAI
                </h1>
                <p className="text-sm text-gray-600">
                  Making life easier for generations
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Chat Messages */}
        <div className="flex-1 overflow-hidden">
          <div className="max-w-4xl mx-auto h-full flex flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start space-x-3 ${
                    message.type === "user"
                      ? "flex-row-reverse space-x-reverse"
                      : ""
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.type === "user"
                        ? "bg-blue-600"
                        : "bg-white border-2 border-blue-200 p-1"
                    }`}
                  >
                    {message.type === "user" ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <img
                        src="https://ucarecdn.com/92fa6845-6020-412e-b7b4-c65cdb3f60ff/-/format/auto/"
                        alt="WorkHomeAI"
                        className="w-6 h-6 object-contain"
                      />
                    )}
                  </div>
                  <div
                    className={`flex-1 max-w-3xl ${
                      message.type === "user" ? "text-right" : ""
                    }`}
                  >
                    <div
                      className={`inline-block px-4 py-3 rounded-2xl ${
                        message.type === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-white text-gray-900 shadow-sm border border-gray-200"
                      }`}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {message.content}
                      </p>
                    </div>
                    <p
                      className={`text-xs text-gray-500 mt-1 ${
                        message.type === "user" ? "text-right" : ""
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-white border-2 border-blue-200 p-1 flex items-center justify-center">
                    <img
                      src="https://ucarecdn.com/92fa6845-6020-412e-b7b4-c65cdb3f60ff/-/format/auto/"
                      alt="WorkHomeAI"
                      className="w-6 h-6 object-contain"
                    />
                  </div>
                  <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
                      <span className="text-gray-600">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* Input Form */}
        <div className="bg-white border-t border-gray-200 relative z-10">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <form onSubmit={handleSubmit} className="flex items-end space-x-3">
              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message here... (Press Enter to send, Shift+Enter for new line)"
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none min-h-[48px] max-h-[120px]"
                  disabled={isLoading}
                  rows={1}
                />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-colors duration-200 flex-shrink-0"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
            <p className="text-xs text-gray-500 mt-2 text-center">
              WorkHomeAI responses are generated using advanced language models.
              Please verify important information.
            </p>
          </div>
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx global>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-20px) rotate(120deg); }
          66% { transform: translateY(-10px) rotate(240deg); }
        }
        
        @keyframes float-medium {
          0%, 100% { transform: translateX(0px) translateY(0px) rotate(0deg); }
          25% { transform: translateX(-15px) translateY(-25px) rotate(90deg); }
          50% { transform: translateX(20px) translateY(-15px) rotate(180deg); }
          75% { transform: translateX(-10px) translateY(-30px) rotate(270deg); }
        }
        
        @keyframes float-fast {
          0%, 100% { transform: translateY(0px) scale(1) rotate(0deg); }
          20% { transform: translateY(-30px) scale(0.8) rotate(72deg); }
          40% { transform: translateY(-15px) scale(1.2) rotate(144deg); }
          60% { transform: translateY(-25px) scale(0.9) rotate(216deg); }
          80% { transform: translateY(-10px) scale(1.1) rotate(288deg); }
        }
        
        .animate-float-slow {
          animation: float-slow 8s ease-in-out infinite;
        }
        
        .animate-float-medium {
          animation: float-medium 6s ease-in-out infinite;
        }
        
        .animate-float-fast {
          animation: float-fast 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
