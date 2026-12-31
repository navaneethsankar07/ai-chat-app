"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getConversation, getMessages } from "@/src/lib/api";
import ChatComposer from "@/src/components/chat-composer";
import MessageBubble from "@/src/components/message-bubble";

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

  if (conversation.isPending) {
    return <p className="p-6">Loading conversation...</p>;
  }

  if (conversation.error) {
    return <p className="p-6 text-red-600">{conversation.error.message}</p>;
  }

  return (
    <section className="flex flex-1 flex-col">
      <header className="border-b p-4">
        <h1 className="text-xl font-semibold">{conversation.data?.title}</h1>
      </header>

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-6">
        {messages.isPending && <p>Loading messages...</p>}

        {messages.error && (
          <p className="text-red-600">{messages.error.message}</p>
        )}

        {messages.data?.items.length === 0 && (
          <p className="py-12 text-center text-gray-500">
            Start a conversation.
          </p>
        )}

        {messages.data?.items.map((message) => (
          <MessageBubble key={message.id} message={message} />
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

      <div className="border-t">
        <ChatComposer id={id} onSent={() => setOffset(0)} />
      </div>
    </section>
  );
}
