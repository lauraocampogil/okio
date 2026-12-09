import { Redirect } from 'expo-router';

/** Any unknown path (for example when the web build is opened from a file name) goes to the route map. */
export default function NotFound() {
  return <Redirect href="/" />;
}
