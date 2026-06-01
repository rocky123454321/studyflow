import { Redirect } from 'expo-router';

export default function Index() {
  // Show splash + onboarding as usual, but bypass auth at the end.
  return <Redirect href="/splash" />;
}


