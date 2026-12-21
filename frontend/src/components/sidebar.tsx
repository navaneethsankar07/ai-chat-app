"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createConversation,
  getConversations,
  renameConversation,
  deleteConversation,
} from "../lib/api";

const LIMIT = 10;

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const [offset, setOffset] = useState(0);

  const { data, isPending, error } = useQuery({
    queryKey: ["conversations", offset],
    queryFn: () => getConversations(LIMIT, offset),
  });

  const createMutation = useMutation({
    mutationFn: () => createConversation(),
    onSuccess: async (conversation) => {
      setOffset(0);

      await queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });

      router.push(`/chat/${conversation.id}`);
    },
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      renameConversation(id, title),
    onSuccess: async (conversation) => {
      queryClient.setQueryData(["conversation", conversation.id], conversation);

      await queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteConversation,
    onSuccess: async (_, id) => {
      if (pathname === `/chat/${id}`) {
        router.replace("/chat");
      }

      if (data?.items.length === 1 && offset > 0) {
        setOffset(Math.max(0, offset - LIMIT));
      }

      queryClient.removeQueries({
        queryKey: ["conversation", id],
      });

      queryClient.removeQueries({
        queryKey: ["messages", id],
      });

      await queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });
    },
  });

  const busy =
    createMutation.isPending ||
    renameMutation.isPending ||
    deleteMutation.isPending;

  const mutationError =
    createMutation.error || renameMutation.error || deleteMutation.error;

  return (
    <aside className="flex w-full flex-col gap-4 border-r bg-gray-50 p-4 md:w-72">
      <Link href="/chat" className="text-xl font-semibold">
        AI Chat
      </Link>

      <button
        disabled={busy}
        onClick={() => createMutation.mutate()}
        className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        + New chat
      </button>

      {isPending && <p>Loading conversations...</p>}

      {error && <p className="text-red-600">{error.message}</p>}

      {mutationError && <p className="text-red-600">{mutationError.message}</p>}

      {data?.items.length === 0 && (
        <p className="text-sm text-gray-500">No conversations yet.</p>
      )}

      <div className="flex flex-col gap-2">
        {data?.items.map((conversation) => (
          <div
            key={conversation.id}
            className={`rounded-lg p-3 ${
              pathname === `/chat/${conversation.id}`
                ? "bg-gray-200"
                : "hover:bg-gray-100"
            }`}
          >
            <Link
              href={`/chat/${conversation.id}`}
              className="block truncate font-medium"
            >
              {conversation.title}
            </Link>

            <div className="mt-2 flex gap-3 text-xs">
              <button
                disabled={busy}
                onClick={() => {
                  const title = window.prompt(
                    "Rename conversation",
                    conversation.title,
                  );

                  if (title?.trim()) {
                    renameMutation.mutate({
                      id: conversation.id,
                      title: title.trim(),
                    });
                  }
                }}
              >
                Rename
              </button>

              <button
                disabled={busy}
                className="text-red-600"
                onClick={() => {
                  if (window.confirm("Delete this conversation?")) {
                    deleteMutation.mutate(conversation.id);
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between text-sm">
        <button
          disabled={offset === 0 || isPending || busy}
          onClick={() => setOffset(offset - LIMIT)}
          className="disabled:opacity-40"
        >
          Previous
        </button>

        <button
          disabled={!data || offset + LIMIT >= data.total || isPending || busy}
          onClick={() => setOffset(offset + LIMIT)}
          className="disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </aside>
  );
}
