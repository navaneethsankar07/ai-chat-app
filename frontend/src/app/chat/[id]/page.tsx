import { Suspense } from "react";

import ConversationView from "@/src/components/conversation-view";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

async function ConversationContent({ params }: PageProps) {
  const { id } = await params;

  return <ConversationView key={id} id={id} />;
}

export default function ConversationPage({ params }: PageProps) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <ConversationContent params={params} />
    </Suspense>
  );
}
