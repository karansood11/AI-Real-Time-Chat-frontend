import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import ChatRoomClient from './ChatRoomClient';

export default async function ChatPage() {
  const session = await getServerSession();
  if (!session) {
    redirect('/');
  }
  return <ChatRoomClient />;
}
