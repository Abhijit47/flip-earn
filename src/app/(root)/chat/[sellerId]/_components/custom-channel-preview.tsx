'use client';

import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { ChannelPreviewUIComponentProps } from 'stream-chat-react';

type CustomChannelPreviewProps = ChannelPreviewUIComponentProps & {
  currentUserId: string;
  currentSellerId: string;
};

export default function CustomChannelPreview(props: CustomChannelPreviewProps) {
  const {
    channel,
    currentUserId,
    currentSellerId,
    setActiveChannel,
    active,
    activeChannel,
  } = props;
  const router = useRouter();

  const handleChannelClick = useCallback(() => {
    // Get all members of the channel
    const members = Object.values(channel.state.members);

    // Find the other user (not the current user)
    const otherMember = members.find(
      (member) => member.user_id !== currentUserId,
    );

    if (!otherMember) {
      console.error('Could not find other member in channel');
      return;
    }

    const otherUserId = otherMember.user_id!;

    // Only navigate if we're switching to a different seller
    if (otherUserId !== currentSellerId) {
      router.push(`/chat/${otherUserId}`);
    } else {
      // If it's the same seller, just set as active channel
      setActiveChannel?.(channel);
    }
  }, [channel, currentUserId, currentSellerId, router, setActiveChannel]);

  // Check if this channel is the currently active one
  // const isActive = (() => {
  //   const members = Object.values(channel.state.members);
  //   const otherMember = members.find(
  //     (member) => member.user_id !== currentUserId,
  //   );
  //   return otherMember?.user_id === currentSellerId;
  // })();

  // Get channel display info
  const otherUser = (() => {
    const members = Object.values(channel.state.members);
    const member = members.find((m) => m.user_id !== currentUserId);
    return member?.user;
  })();

  const lastMessage = channel.state.messages[channel.state.messages.length - 1];
  const unreadCount = channel.countUnread();

  const { state: sidebarState } = useSidebar();
  const state = activeChannel?.state;

  return (
    <div
      onClick={handleChannelClick}
      className={`
        flex items-center gap-3 p-4 cursor-pointer transition-colors
        hover:bg-accent/50
        ${active ? 'bg-accent' : ''}
        border-b
      `}>
      {/* Avatar */}
      <div className={cn(sidebarState === 'collapsed' ? 'shrink' : 'shrink-0')}>
        {otherUser?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={otherUser.image}
            alt={otherUser.name || 'User'}
            className='size-10 rounded-full object-cover'
          />
        ) : (
          <div className='w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center'>
            <span className='text-lg font-semibold text-primary'>
              {otherUser?.name?.[0]?.toUpperCase() || '?'}
            </span>
          </div>
        )}
      </div>

      {/* Channel Info */}
      <div className='flex-1 min-w-0'>
        <div className='flex items-center justify-between mb-1'>
          <h3 className='font-semibold text-sm truncate'>
            {otherUser?.name || 'Unknown User'}
          </h3>
          {lastMessage && (
            <span className='text-xs text-muted-foreground'>
              {new Date(lastMessage.created_at!).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          )}
        </div>
        <div className='flex items-center justify-between'>
          <p className='text-sm text-muted-foreground truncate'>
            {lastMessage?.text || 'No messages yet'}
          </p>
          {unreadCount > 0 && (
            <span className='bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5 ml-2'>
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
