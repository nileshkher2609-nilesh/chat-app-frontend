import React, { useState } from "react";
import SockJS from "sockjs-client/dist/sockjs";
import { Client } from "@stomp/stompjs";

const ChatRoom = () => {

  const [username, setUsername] = useState("");
  const [connected, setConnected] = useState(false);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const [stompClient, setStompClient] = useState(null);

  // CONNECT TO WEBSOCKET
  const connect = () => {

    if (!username.trim()) {
      return;
    }

    const socket = new SockJS("http://localhost:8080/ws");

    const client = new Client({
      webSocketFactory: () => socket,

      onConnect: () => {

        setConnected(true);

        console.log("Connected");

        // SUBSCRIBE TO TOPIC
        client.subscribe("/topic/public", (msg) => {

          const receivedMessage = JSON.parse(msg.body);

          setMessages((prev) => [...prev, receivedMessage]);
        });

        // SEND JOIN MESSAGE
        client.publish({
          destination: "/app/chat.addUser",

          body: JSON.stringify({
            sender: username,
            type: "JOIN"
          })
        });
      }
    });

    client.activate();

    setStompClient(client);
  };

  // SEND CHAT MESSAGE
  const sendMessage = () => {

    if (message.trim() && stompClient) {

      const chatMessage = {
        sender: username,
        content: message,
        type: "CHAT"
      };

      stompClient.publish({
        destination: "/app/chat.sendMessage",
        body: JSON.stringify(chatMessage)
      });

      setMessage("");
    }
  };

  // SEND MESSAGE ON ENTER
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  // LOGIN SCREEN
  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">

        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/10 rounded-[32px] shadow-2xl p-10">

          <div className="text-center mb-10">

            <div className="w-20 h-20 mx-auto rounded-3xl bg-blue-500 flex items-center justify-center text-white text-4xl font-bold shadow-xl mb-5">
              H
            </div>

            <h1 className="text-4xl font-bold text-white">
              HeyChat
            </h1>

            <p className="text-slate-400 mt-3 text-sm">
              Realtime WebSocket Chat Application
            </p>

          </div>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-white/10 border border-white/10 text-white placeholder:text-slate-400 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500 mb-5"
          />

          <button
            onClick={connect}
            className="w-full bg-blue-500 hover:bg-blue-600 transition-all duration-300 text-white py-4 rounded-2xl font-semibold shadow-xl shadow-blue-500/30"
          >
            Connect to Chat
          </button>

        </div>
      </div>
    );
  }

  // CHAT SCREEN
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4 md:p-8 overflow-hidden">

      <div className="w-full max-w-6xl h-[92vh] bg-white/10 backdrop-blur-xl border border-white/10 rounded-[32px] shadow-2xl overflow-hidden flex flex-col">

        {/* NAVBAR */}
        <div className="bg-black/30 backdrop-blur-xl border-b border-white/10 px-6 py-4 flex items-center justify-between">

          {/* LOGO */}
          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              H
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white tracking-wide">
                HeyChat
              </h1>

              <p className="text-xs text-slate-400">
                Realtime Chat Application
              </p>
            </div>

          </div>

          {/* USER INFO */}
          <div className="hidden md:flex items-center gap-3 bg-white/10 border border-white/10 px-6 py-3 rounded-2xl backdrop-blur-md">

            <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>

            <p className="text-white text-sm font-medium">
              Joined as <span className="text-blue-400 font-semibold">@{username}</span>
            </p>

          </div>

          {/* LIVE STATUS */}
          <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-full">

            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>

            <span className="text-green-400 text-sm font-medium">
              Live
            </span>

          </div>

        </div>

        {/* MESSAGE AREA */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-5 bg-gradient-to-b from-transparent to-black/10">

          {messages.map((msg, index) => (

            <div key={index}>

              {/* JOIN MESSAGE */}
              {msg.type === "JOIN" && (
                <div className="flex justify-center">
                  <div className="bg-green-500/10 border border-green-500/20 text-green-300 px-5 py-2 rounded-full text-sm backdrop-blur-md">
                    ✨ {msg.sender} joined the chat
                  </div>
                </div>
              )}

              {/* LEAVE MESSAGE */}
              {msg.type === "LEAVE" && (
                <div className="flex justify-center">
                  <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-5 py-2 rounded-full text-sm backdrop-blur-md">
                    🚪 {msg.sender} left the chat
                  </div>
                </div>
              )}

              {/* CHAT MESSAGE */}
              {msg.type === "CHAT" && (

                <div
                  className={`flex ${
                    msg.sender === username
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  <div className="flex items-end gap-3 max-w-[80%]">

                    {msg.sender !== username && (
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold shadow-lg shrink-0">
                        {msg.sender.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div
                      className={`px-5 py-4 rounded-[24px] shadow-xl border backdrop-blur-xl ${
                        msg.sender === username
                          ? "bg-blue-500 text-white border-blue-400 rounded-br-md"
                          : "bg-white/10 text-white border-white/10 rounded-bl-md"
                      }`}
                    >

                      <p className="text-xs font-semibold opacity-70 mb-2 uppercase tracking-wide">
                        {msg.sender}
                      </p>

                      <p className="text-sm md:text-base break-words leading-relaxed">
                        {msg.content}
                      </p>

                    </div>

                  </div>

                </div>
              )}

            </div>
          ))}

        </div>

        {/* INPUT AREA */}
        <div className="p-5 border-t border-white/10 bg-black/10 backdrop-blur-xl">

          <div className="flex items-center gap-4">

            <input
              type="text"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              className="flex-1 bg-white/10 border border-white/10 text-white placeholder:text-slate-400 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-md"
            />

            <button
              onClick={sendMessage}
              className="bg-blue-500 hover:bg-blue-600 transition-all duration-300 text-white px-8 py-4 rounded-2xl font-semibold shadow-xl shadow-blue-500/30"
            >
              Send
            </button>

          </div>

        </div>

      </div>

    </div>
  );
};

export default ChatRoom;
