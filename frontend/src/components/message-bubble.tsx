import type { Message } from "@/src/types/chat";

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <article
      className={`max-w-[85%] rounded-xl p-4 ${
        isUser ? "self-end bg-gray-200" : "self-start bg-gray-50"
      }`}
    >
      <p className="whitespace-pre-wrap wrap-break-words">{message.content}</p>

      {message.structured_data && (
        <div className="mt-4 space-y-3 border-t pt-4">
          <div>
            <h3 className="font-semibold">Summary</h3>

            <p className="mt-1 text-sm">{message.structured_data.summary}</p>
          </div>

          <div>
            <h3 className="font-semibold">Follow-up questions</h3>

            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {message.structured_data.follow_up_questions.map(
                (question, index) => (
                  <li key={index}>{question}</li>
                ),
              )}
            </ul>
          </div>
        </div>
      )}

      {!isUser && message.model_name && (
        <div className="mt-3 text-xs text-gray-500">
          <p>{message.model_name}</p>

          {message.total_tokens !== null && (
            <p>{message.total_tokens} tokens used</p>
          )}
        </div>
      )}
    </article>
  );
}
