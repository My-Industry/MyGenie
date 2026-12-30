import { ChatList } from "@/components/gifts/ChatList";
import { requireViewer } from "@/lib/session";
import { listContributions } from "@/services/contribution.service";

export default async function ChatsPage() {
  const viewer = await requireViewer("/chats");
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Chat</h1>
      <ChatList initial={await listContributions(viewer.id)} />
    </>
  );
}
