"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getConversation, getMessages } from "../lib/api";

const LIMIT = 20;

export default function ConversationView({ id }: { id: string }) {
  const [offset, setOffset] = useState(0);

  const conversation = useQuery({
    queryKey: ["conversation", id],
    queryFn: () => getConversation(id),
  });

  const messages = useQuery({
    queryKey: ["messages", id, offset],
    queryFn: () => getMessages(id, LIMIT, offset),
  });

  if (conversation.isPending || messages.isPending) {
    return <p className="p-6">Loading conversation...</p>;
  }

  if (conversation.error || messages.error) {
    return (
      <p className="p-6 text-red-600">
        {conversation.error?.message || messages.error?.message}
      </p>
    );
  }

  return (
    <section className="flex flex-1 flex-col">
      <header className="border-b p-4">
        <h1 className="text-xl font-semibold">{conversation.data?.title}</h1>
      </header>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-6">
        {messages.data?.items.length === 0 && (
          <p className="py-12 text-center text-gray-500">No messages yet.</p>
        )}

        {messages.data?.items.map((message) => (
          <div
            key={message.id}
            className={`max-w-[85%] whitespace-pre-wrap rounded-xl p-4 ${
              message.role === "user"
                ? "self-end bg-gray-200"
                : "self-start bg-gray-50"
            }`}
          >
            {message.content}
          </div>
        ))}

        <div className="flex justify-between text-sm">
          <button
            disabled={!messages.data || offset + LIMIT >= messages.data.total}
            onClick={() => setOffset(offset + LIMIT)}
            className="disabled:opacity-40"
          >
            Older messages
          </button>

          <button
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - LIMIT))}
            className="disabled:opacity-40"
          >
            Newer messages
          </button>
        </div>
      </div>
    </section>
  );
}
