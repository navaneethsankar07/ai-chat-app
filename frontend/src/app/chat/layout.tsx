import { Suspense } from "react";

import Sidebar from "../../components/sidebar";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Suspense fallback={<aside className="w-72 p-4">Loading...</aside>}>
        <Sidebar />
      </Suspense>

      <main className="flex min-w-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
