import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";
import api from "../api/client";

const MessagesPage = () => {
  const [searchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState("");

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    const targetUserId = searchParams.get("user");
    if (!targetUserId) {
      return;
    }

    api.get(`/users/${targetUserId}`)
      .then(({ data }) =>
        openConversation({
          _id: data._id,
          fullName: data.fullName,
          username: data.username
        })
      )
      .catch(() => {});
  }, [searchParams]);

  useEffect(() => {
    const token = localStorage.getItem("notes-sharing-token");
    const socket = io(import.meta.env.VITE_SERVER_URL || "http://localhost:5000", {
      auth: { token }
    });

    socket.on("new-message", (message) => {
      if (
        selectedUser &&
        [message.sender._id, message.recipient._id].includes(selectedUser._id)
      ) {
        setMessages((current) => [...current, message]);
      }
      loadConversations();
    });

    return () => socket.disconnect();
  }, [selectedUser]);

  const loadConversations = async () => {
    const { data } = await api.get("/messages/conversations/list");
    setConversations(data);
  };

  const openConversation = async (user) => {
    setSelectedUser(user);
    const { data } = await api.get(`/messages/${user._id}`);
    setMessages(data.messages);
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!selectedUser || !body.trim()) {
      return;
    }

    const { data } = await api.post(`/messages/${selectedUser._id}`, { body });
    setMessages((current) => [...current, data]);
    setBody("");
    loadConversations();
  };

  return (
    <div className="messages-shell">
      <aside className="panel">
        <div className="panel-heading">
          <h2>Chats</h2>
          <Link className="secondary-btn" to="/">
            Back
          </Link>
        </div>
        <div className="conversation-list">
          {conversations.map((conversation) => (
            <button
              type="button"
              key={conversation.user._id}
              className={`conversation-item ${
                selectedUser?._id === conversation.user._id ? "selected" : ""
              }`}
              onClick={() => openConversation(conversation.user)}
            >
              <strong>{conversation.user.fullName}</strong>
              <span>@{conversation.user.username}</span>
              <p>{conversation.lastMessage.body}</p>
            </button>
          ))}
        </div>
      </aside>

      <section className="panel message-panel">
        {selectedUser ? (
          <>
            <div className="panel-heading">
              <h2>{selectedUser.fullName}</h2>
              <span>@{selectedUser.username}</span>
            </div>
            <div className="message-list">
              {messages.map((message) => (
                <div
                  key={message._id}
                  className={`message-bubble ${
                    message.sender._id === selectedUser._id ? "incoming" : "outgoing"
                  }`}
                >
                  {message.body}
                </div>
              ))}
            </div>
            <form className="message-form" onSubmit={sendMessage}>
              <input
                placeholder="Type a message"
                value={body}
                onChange={(event) => setBody(event.target.value)}
              />
              <button className="primary-btn" type="submit">
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="screen-center">Open a conversation from the left to start messaging.</div>
        )}
      </section>
    </div>
  );
};

export default MessagesPage;
