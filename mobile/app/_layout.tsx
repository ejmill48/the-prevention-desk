import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { JourneyProvider } from '../lib/journey';

// The five-tab shell named in the Architecture Recommendation
// (Home · Training · Simulations · Career · Profile), now carrying
// the one journey (Mobile One-Journey Build, Oct 27, 2026): the
// JourneyProvider owns the session + progress spine for every tab.
export default function RootLayout() {
  return (
    <JourneyProvider>
      <StatusBar style="auto" />
      <Tabs screenOptions={{ headerShown: true }}>
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="training" options={{ title: 'Training' }} />
        <Tabs.Screen name="simulations" options={{ title: 'Simulations' }} />
        <Tabs.Screen name="career" options={{ title: 'Career' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
        {/* Registered routes, no tabs: Station Mode + Voice drills are
            modes entered by doors (Home/Training), not tabs. href: null
            keeps the tab bar at exactly five tabs. (Push 1, Nov 1.) */}
        <Tabs.Screen name="station" options={{ href: null, title: 'Station Mode' }} />
        <Tabs.Screen name="voice" options={{ href: null, title: 'Voice drills' }} />
      </Tabs>
    </JourneyProvider>
  );
}
