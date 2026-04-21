import { DeathNoticeBuilder } from '@/app/components/obituary/editors/DeathNoticeBuilder';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Death Notice Card Builder | My Life My Story',
  description: 'Create a professional 5x7 Death Notice Card with our intuitive design tools.',
};

export default function DeathNoticePage() {
  return (
    <div className="h-screen w-full flex flex-col overflow-hidden">
        <DeathNoticeBuilder />
    </div>
  );
}
