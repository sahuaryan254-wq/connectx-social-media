import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { buildWsUrl } from "../api/client";
import { chatApi } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/Avatar";

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [targetUsername, setTargetUsername] = useState("");
  const [typingUser, setTypingUser] = useState("");
  const wsRef = useRef(null);
  const bottomRef = useRef(null);

  const loadConversations = () => {
    chatApi.conversations().then((res) => {
      const list = res.data.results || res.data;
      setConversations(list);
      if (list.length > 0 && !selected) {
        setSelected(list[0]);
      }
    });
  };

  useEffect(() => {
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!selected) return;
    setTypingUser("");
    chatApi.messages(selected.id).then((res) => {
      setMessages(res.data.results || res.data);
    });

    const ws = new WebSocket(buildWsUrl(`/chat/${selected.id}/`));
    ws.onmessage = (event) => {
      const incoming = JSON.parse(event.data);
      if (incoming.type === "typing") {
        if (incoming.username !== user?.username) {
          setTypingUser(incoming.is_typing ? incoming.username : "");
        }
        return;
      }
      setTypingUser("");
      setMessages((prev) =>
        prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
      );
    };
    wsRef.current = ws;

    return () => {
      if (ws.readyState <= 1) ws.close();
    };
  }, [selected, user?.username]);

  const handleStartChat = async (e) => {
    e.preventDefault();
    if (!targetUsername.trim()) return;
    const res = await chatApi.startConversation(targetUsername.trim());
    setTargetUsername("");
    setSelected(res.data);
    loadConversations();
  };

  const handleInputChange = (val) => {
    setText(val);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "typing", is_typing: val.length > 0 }));
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || !selected) return;
    setText("");

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "typing", is_typing: false }));
      wsRef.current.send(JSON.stringify({ content }));
    } else {
      const res = await chatApi.sendMessage(selected.id, content);
      setMessages((prev) => [...prev, res.data]);
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-4 h-[calc(100vh-140px)] min-h-[500px]">
      <div className="cx-card p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2 font-bold">
          <MessageCircle className="h-5 w-5 text-cyan-400" />
          <span>Direct Messages</span>
        </div>

        <form onSubmit={handleStartChat} className="flex gap-2">
          <input
            type="text"
            value={targetUsername}
            onChange={(e) => setTargetUsername(e.target.value)}
            placeholder="Start chat by username"
            className="cx-input text-xs"
          />
          <button type="submit" className="cx-btn-primary px-3 text-xs">
            Go
          </button>
        </form>

        <div className="flex-1 overflow-y-auto space-y-1.5">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelected(c)}
              className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition ${
                selected?.id === c.id
                  ? "bg-indigo-500/20 border border-indigo-500/50"
                  : "hover:bg-indigo-500/10"
              }`}
            >
              <Avatar src={c.other_user?.avatar} username={c.other_user?.username} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">@{c.other_user?.username}</p>
                <p className="text-xs text-slate-400 truncate">
                  {c.last_message?.content || "No messages yet"}
                </p>
              </div>
              {c.unread_count > 0 && (
                <span className="rounded-full bg-cyan-400 text-slate-950 text-[10px] font-bold px-2 py-0.5">
                  {c.unread_count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="md:col-span-2 cx-card flex flex-col overflow-hidden">
        {selected ? (
          <>
            <div className="px-5 py-3.5 border-b border-[var(--cx-border)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar src={selected.other_user?.avatar} username={selected.other_user?.username} size="sm" />
                <div>
                  <p className="font-semibold text-sm">
                    {selected.other_user?.display_name || selected.other_user?.username}
                  </p>
                  <p className="text-xs text-slate-400">
                    {typingUser ? (
                      <span className="text-cyan-400 animate-pulse">@{typingUser} is typing...</span>
                    ) : (
                      `@${selected.other_user?.username}`
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {messages.map((m) => {
                const mine = m.sender?.id === user?.id || m.sender?.username === user?.username;
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                        mine
                          ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-medium"
                          : "bg-[var(--cx-input)] border border-[var(--cx-border)]"
                      }`}
                    >
                      <p>{m.content}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-[var(--cx-border)] flex gap-2">
              <input
                type="text"
                value={text}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Type a message..."
                className="cx-input"
              />
              <button type="submit" className="cx-btn-primary">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
            Select or start a conversation
          </div>
        )}
      </div>
    </div>
  );
}
