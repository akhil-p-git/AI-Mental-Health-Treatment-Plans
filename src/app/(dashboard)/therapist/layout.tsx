import { TherapistLayout } from '@/components/layout/TherapistLayout';
import { MobileNav } from '@/components/layout/MobileNav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TherapistLayout>{children}</TherapistLayout>
      <MobileNav />
    </>
  );
}

