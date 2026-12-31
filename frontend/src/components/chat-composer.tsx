"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { sendMessage } from "@/src/lib/api";
import type { ChatRequest } from "@/src/types/chat";

export default function ChatComposer({
  id,
  onSent,
}: {
  id: string;
  onSent: () => void;
}) {
  const queryClient = useQueryClient();

  const [message, setMessage] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(1);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [structured, setStructured] = useState(false);

  const mutation = useMutation({
    mutationFn: (payload: ChatRequest) => sendMessage(id, payload),

    onSuccess: async () => {
      setMessage("");
      onSent();

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["messages", id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["conversations"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["conversation", id],
        }),
      ]);
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!message.trim() || mutation.isPending) {
      return;
    }

    mutation.mutate({
      message: message.trim(),
      system_prompt: systemPrompt.trim() || undefined,
      temperature,
      top_p: topP,
      max_tokens: maxTokens,
      structured,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-4"
    >
      <details className="rounded-lg border p-3">
        <summary className="cursor-pointer font-medium">
          Generation settings
        </summary>

        <div className="mt-4 flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm">
            System prompt
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Leave empty to use the default prompt"
              maxLength={4000}
              rows={3}
              className="rounded-lg border p-3"
            />
          </label>

          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-2 text-sm">
              Temperature
              <input
                type="number"
                value={temperature}
                min={0}
                max={2}
                step={0.1}
                required
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="min-w-0 rounded-lg border p-2"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Top-p
              <input
                type="number"
                value={topP}
                min={0.01}
                max={1}
                step={0.01}
                required
                onChange={(e) => setTopP(Number(e.target.value))}
                className="min-w-0 rounded-lg border p-2"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Max tokens
              <input
                type="number"
                value={maxTokens}
                min={64}
                max={2048}
                step={1}
                required
                onChange={(e) => setMaxTokens(Number(e.target.value))}
                className="min-w-0 rounded-lg border p-2"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={structured}
              onChange={(e) => setStructured(e.target.checked)}
            />
            Structured response
          </label>
        </div>
      </details>

      {mutation.error && (
        <p className="text-sm text-red-600">{mutation.error.message}</p>
      )}

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask anything..."
        rows={3}
        maxLength={16000}
        disabled={mutation.isPending}
        className="resize-none rounded-xl border p-4 focus:outline-none focus:ring-2"
      />

      <button
        type="submit"
        disabled={!message.trim() || mutation.isPending}
        className="self-end rounded-lg bg-black px-5 py-2 text-white disabled:opacity-50"
      >
        {mutation.isPending ? "Generating..." : "Send"}
      </button>
    </form>
  );
}
