import { AnimatedThemeToggler } from '@/components/extended/animated-theme-toggler';
import UserDropdown from '@/components/shared/user-dropdown';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Spinner } from '@/components/ui/spinner';
import { useSession } from '@/lib/auth-client';
import {
  useChannelPreviewInfo,
  useChannelStateContext,
  useChatContext,
} from 'stream-chat-react';
import { Avatar } from './avatar';

type ChatHeaderProps = {
  listingId: string;
};

const DotIcon = () => {
  return (
    <svg
      className={'fill-green-500 size-2.5'}
      xmlns='http://www.w3.org/2000/svg'
      viewBox='0 0 512 512'
      fill='currentColor'>
      <path d='M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512z' />
    </svg>
  );
};

export function ChatHeader(props: ChatHeaderProps) {
  const { data: user, isPending, isRefetching } = useSession();

  const { listingId } = props;
  const { channel, watcher_count } = useChannelStateContext('ChannelHeader');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { openMobileNav } = useChatContext('ChannelHeader');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { displayImage, displayTitle, groupChannelDisplayInfo } =
    useChannelPreviewInfo({
      channel,
      // overrideImage,
      // overrideTitle,
    });

  // eslint-disable-next-line
  // @ts-ignore
  const { member_count, subtitle } = channel?.data || {};

  const live = true;

  return (
    <header className='flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)'>
      <div className='flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6'>
        <SidebarTrigger className='-ml-1' />
        <Separator
          orientation='vertical'
          className='mx-2 data-[orientation=vertical]:h-4'
        />
        <Avatar
          className='str-chat__avatar--channel-header'
          // groupChannelDisplayInfo={groupChannelDisplayInfo}
          image={displayImage}
          name={displayTitle}
        />
        <div className='str-chat__channel-header-endd'>
          <p className='str-chat__channel-header-titlee flex items-center gap-1'>
            {displayTitle}{' '}
            {live && (
              <span className='str-chat__header-livestream-livelabel'>
                {/* {t('live')} */}
                <DotIcon />
              </span>
            )}
          </p>
          {subtitle && (
            <p className='str-chat__channel-header-subtitle'>{subtitle}</p>
          )}
          <p className='str-chat__channel-header-info'>
            {!live && !!member_count && member_count > 0 && (
              <>
                {/* {t('{{ memberCount }} members', {
                memberCount: member_count,
              })} */}
                , {member_count} members
              </>
            )}
            {/* {t('{{ watcherCount }} online', { watcherCount: watcher_count })} */}
            {watcher_count} online
          </p>
        </div>

        <div className='ml-auto flex items-center gap-2'>
          <AnimatedThemeToggler />
          {isPending || isRefetching ? (
            <Button size={'icon-sm'}>
              <Spinner />
            </Button>
          ) : user ? (
            <UserDropdown user={user.user} />
          ) : (
            <Button variant='outline' size='sm'>
              U
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
