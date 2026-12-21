import BackendStatus from "@/src/components/backend-status";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-4xl font-semibold">AI Chat</h1>

      <p className="mt-3 text-gray-500">Full-stack AI chat application</p>

      <BackendStatus />
    </main>
  );
}
