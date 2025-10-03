import { auth } from '@/lib/auth';
import { getConversation } from '@/lib/chat';
import { ChatPanel } from '@/components/chat/chat-panel';

export default async function AppHomePage() {
  const session = await auth();
  const messages = await getConversation(session!.user.id, 50);
  const serialized = messages.map((message) => ({
    id: message.id,
    role: message.role,
    content: message.content,
    createdAt: message.createdAt.toISOString()
  }));

  return <ChatPanel initialMessages={serialized} />;
}
