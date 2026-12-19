"use client";

import { useState } from "react";

export default function BackendStatus() {
  const [status, setStatus] = useState("Not checked");

  const checkHealth = async () => {
    setStatus("Checking...");

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/health`);

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const data = await response.json();

      setStatus(
        data.status === "healthy" ? "Backend connected" : "Unexpected response",
      );
    } catch {
      setStatus("Backend unavailable");
    }
  };

  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      <button
        onClick={checkHealth}
        className="rounded-lg bg-black px-5 py-2 text-white"
      >
        Check backend
      </button>

      <p>{status}</p>
    </div>
  );
}
