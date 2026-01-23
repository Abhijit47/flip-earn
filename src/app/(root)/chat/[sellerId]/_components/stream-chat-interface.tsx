'use client';

import data from '@emoji-mart/data';
import { init, SearchIndex } from 'emoji-mart';
import { useTheme } from 'next-themes';
import { useCallback, useEffect } from 'react';
import { ChannelFilters, ChannelOptions, ChannelSort } from 'stream-chat';
import {
  Channel,
  ChannelList,
  Chat,
  // LoadingIndicator,
  MessageInput,
  MessageList,
  Thread,
  useCreateChatClient,
  Window,
} from 'stream-chat-react';
import { EmojiPicker } from 'stream-chat-react/emojis';

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { Spinner } from '@/components/ui/spinner';
import { useGetChatSession } from '@/features/listing/hooks/use-listings';
import { Session } from '@/lib/auth-client';
import { ChatHeader } from './chat-header';
import ChatSidebar from './chat-sidebar';
import CustomChannelPreview from './custom-channel-preview';
import FreeTierMessage from './free-tier-message';

type Props = {
  sellerId: string;
  user: Session['user'];
};

init({ data });

export default function StreamChatInterface(props: Props) {
  const { sellerId, user } = props;
  const StreamPublicKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;

  if (!StreamPublicKey) {
    throw new Error('Missing Stream Public Key');
  }

  const { theme } = useTheme();

  // token provider: called by stream client to fetch (and refresh) tokens
  // Behavior: if the user already has a valid token (expireTime in the future), return it.
  // Otherwise call the server endpoint to create/refresh a token and return the new token.
  const tokenProvider = useCallback(async () => {
    try {
      const now = Math.floor(Date.now() / 1000);

      const API_URL = '/api/stream/refresh-token';

      const skewedExpiryTime =
        user.expireTime && user.expireTime.getTime() / 1000 > now + 10;

      // If we already have a token and it's not expired, return it.
      if (user.streamToken && skewedExpiryTime) {
        // small clock skew buffer (10s)
        return user.streamToken;
      }

      // call our server endpoint to refresh or get a token
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });

      if (!res.ok) {
        throw new Error('failed to fetch stream token');
      }

      const data = (await res.json()) as {
        token: string;
        userId: string;
        userName: string;
        userImage: string | null;
      };
      return data.token;
    } catch (err) {
      // bubble up to stream client so it can handle connection failure
      console.error('tokenProvider error', err);
      throw err;
    }
  }, [user]);

  const chatClient = useCreateChatClient({
    apiKey: StreamPublicKey,
    tokenOrProvider: tokenProvider,
    userData: {
      id: user.id,
      name: user.name,
      image: user.image!,
      role: user.role ?? 'N/A',
    },
  });

  const {
    data: chatSession,
    isLoading,
    isFetching,
    isRefetching,
  } = useGetChatSession({ sellerId });

  // Watch the channel when the sellerId changes
  useEffect(() => {
    if (!chatClient || !chatSession) return;

    const chatChannel = chatClient.channel(
      chatSession.channelType,
      chatSession.channelId,
    );

    const watchChannel = async () => {
      try {
        await chatChannel.watch();
      } catch (error) {
        console.error('Error watching channel:', error);
      }
    };

    watchChannel();

    return () => {
      // Cleanup: stop watching when component unmounts or sellerId changes
      chatChannel.stopWatching().catch(console.error);
    };
  }, [chatClient, chatSession, sellerId]);

  if (!chatClient || isLoading || isFetching || isRefetching)
    return (
      <div className={'h-dvh flex items-center justify-center'}>
        <span className={'sr-only'}>Setting up client & connection...</span>
        {/* <LoadingIndicator color='bg-primary' size={20} /> */}
        <Spinner className='size-8' />
      </div>
    );

  const chatChannel = chatClient.channel(
    chatSession.channelType,
    chatSession.channelId,
  );

  // channel list filters/sort/options are unused here because we open a specific channel
  const filters: ChannelFilters = {
    members: { $in: [user.id] },
  };
  const sort: ChannelSort = { last_message_at: -1 };
  const options: ChannelOptions = { limit: 10, watch: true, presence: true };

  const currentTheme = theme === 'system' ? 'dark' : theme;

  const isFreeTierLimitReached = false; // Replace with actual logic to determine if the limit is reached

  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 72)',
          '--header-height': 'calc(var(--spacing) * 16)',
        } as React.CSSProperties
      }>
      <Chat
        // customClasses={{ messageList: 'relative' }}
        theme={`str-chat__theme-${currentTheme}`}
        client={chatClient}>
        <ChatSidebar variant='sidebar'>
          <ChannelList
            filters={filters}
            sort={sort}
            options={options}
            showChannelSearch={true}
            Preview={(previewProps) => (
              <CustomChannelPreview
                {...previewProps}
                currentUserId={user.id}
                currentSellerId={sellerId}
              />
            )}
          />
        </ChatSidebar>
        <SidebarInset className={'md:peer-data-[variant=inset]:m-0!'}>
          <div className='flex flex-1 flex-col h-dvh w-full'>
            <div className='@container/main flex flex-1 flex-col gap-2'>
              <div className='flex flex-col gap-4 md:gap-6 min-h-screen'>
                <Channel
                  // Attachment={CustomAttachment}
                  // AttachmentPreviewList={CustomAttachmentPreviewList}
                  // ShareLocationDialog={CustomShareLocationDialog}
                  channel={chatChannel}
                  EmojiPicker={EmojiPicker}
                  emojiSearchIndex={SearchIndex}>
                  <Window>
                    <ChatHeader listingId={chatSession.listingId} />
                    <MessageList />
                    <MessageInput
                      audioRecordingEnabled={true}
                      {...(isFreeTierLimitReached
                        ? {
                            Input: () => <FreeTierMessage />,
                          }
                        : undefined)}
                      focus={true}
                    />
                  </Window>
                  <Thread />
                </Channel>
              </div>
            </div>
          </div>
        </SidebarInset>
      </Chat>
    </SidebarProvider>
  );
}
