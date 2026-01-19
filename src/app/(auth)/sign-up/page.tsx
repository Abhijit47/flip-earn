import { GalleryVerticalEnd } from 'lucide-react';

import { FloatingPathsBackground } from '@/components/extended/floating-paths';
import SignUpForm from '@/components/sign-up-form';
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <div className='grid min-h-svh lg:grid-cols-2'>
      <div className='bg-muted relative hidden lg:block'>
        <FloatingPathsBackground
          className='flex aspect-square w-full h-full items-center justify-center'
          position={-1}>
          <div className='z-10 space-y-4 text-center lg:space-y-6'>
            <Link href='/' className='flex items-center gap-2 font-medium'>
              <div className='bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md'>
                <GalleryVerticalEnd className='size-4' />
              </div>
              FlipEarn Inc.
            </Link>
          </div>
        </FloatingPathsBackground>
      </div>
      <div className='flex flex-col gap-4 p-6 md:p-10'>
        <div className='flex justify-center gap-2 md:justify-start'>
          <Link href='/' className='flex items-center gap-2 font-medium'>
            <div className='bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md'>
              <GalleryVerticalEnd className='size-4' />
            </div>
            FlipEarn Inc.
          </Link>
        </div>
        <div className='flex flex-1 items-center justify-center'>
          <div className='w-full max-w-xs'>
            <SignUpForm />
          </div>
        </div>
      </div>
    </div>
  );
}
