import { auth } from '@/lib/auth';
import { LandingPage } from '@/components/home/LandingPage';

export default async function HomePage() {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const userRole = session?.user?.role;
  const userName = session?.user?.name || undefined;

  return (
    <LandingPage
      isLoggedIn={isLoggedIn}
      userRole={userRole}
      userName={userName}
    />
  );
}
