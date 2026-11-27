import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export default function EntryRedirect() {
  const session = useAuthStore((s) => s.session);
  return <Redirect href={session ? '/assignments' : '/login'} />;
}
