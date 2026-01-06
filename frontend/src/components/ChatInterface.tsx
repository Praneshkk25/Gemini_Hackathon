"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

interface Message {
    role: "user" | "assistant";
    content: string;
}

export default function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = { role: "user" as const, content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const response = await fetch("http://localhost:8000/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: input }),
            });

            if (!response.ok) {
                throw new Error("Chat failed");
            }

            const data = await response.json();
            const botMessage = { role: "assistant" as const, content: data.response };
            setMessages((prev) => [...prev, botMessage]);
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage = { role: "assistant" as const, content: "Sorry, I encountered an error. Please try again." };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-4 flex flex-col gap-4 mt-8">
            <h2 className="text-2xl font-bold text-center text-black dark:text-white">Ask MediLens</h2>
            <div className="border border-gray-200 dark:border-zinc-800 rounded-xl p-4 h-96 overflow-y-auto bg-gray-50 dark:bg-zinc-900 flex flex-col gap-4">
                {messages.length === 0 && (
                    <p className="text-gray-500 text-center mt-32">
                        Ask about your uploaded medical records...
                    </p>
                )}
                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={`max-w-[80%] p-3 rounded-lg ${msg.role === "user"
                                ? "bg-blue-600 text-white self-end"
                                : "bg-white dark:bg-zinc-800 text-gray-800 dark:text-gray-200 self-start border border-gray-200 dark:border-zinc-700"
                            }`}
                    >
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                ))}
                {loading && (
                    <div className="self-start bg-gray-200 dark:bg-zinc-800 p-3 rounded-lg animate-pulse">
                        Thinking...
                    </div>
                )}
            </div>

            <form onSubmit={sendMessage} className="flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="e.g., 'Is this safe with my other meds?'"
                    className="flex-1 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transition-colors font-semibold"
                >
                    Send
                </button>
            </form>
        </div>
    );
}
