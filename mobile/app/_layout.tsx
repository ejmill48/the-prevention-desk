import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { JourneyProvider } from '../lib/journey';

// The five-tab shell named in the Architecture Recommendation
// (Home · Training · Simulations · Career · Profile), now carrying
// the one journey (Mobile One-Journey Build, Oct 27, 2026): the
// JourneyProvider owns the session + progress spine for every tab.
//
// Tab icons (seat build charge, Nov 3, 2026): one real tabBarIcon per
// tab, in tab order — home, library/practice, tutor, career, profile.
// Titles unchanged. The tutor mark sits on Simulations because the
// tutor sheet (TutorSheet) is rendered by the Simulations screen.
export default function RootLayout() {
  return (
    <JourneyProvider>
      <StatusBar style="auto" />
      <Tabs screenOptions={{ headerShown: true }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color === null || typeof color === 'number' ? undefined : color} />
            ),
          }}
        />
        <Tabs.Screen
          name="training"
          options={{
            title: 'Training',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="library" size={size} color={color === null || typeof color === 'number' ? undefined : color} />
            ),
          }}
        />
        <Tabs.Screen
          name="simulations"
          options={{
            title: 'Simulations',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="chatbubbles" size={size} color={color === null || typeof color === 'number' ? undefined : color} />
            ),
          }}
        />
        <Tabs.Screen
          name="career"
          options={{
            title: 'Career',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="briefcase" size={size} color={color === null || typeof color === 'number' ? undefined : color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color === null || typeof color === 'number' ? undefined : color} />
            ),
          }}
        />
        {/* Registered routes, no tabs: Station Mode + Voice drills are
            modes entered by doors (Home/Training), not tabs. Claim is the
            gift claim door, registered for the Nov 14 V-7 go/no-go and
            unsurfaced until the seat rules the public paths. Founding
            reservations is the homepage LINK, registered and unsurfaced
            until the reservations machinery itself opens (seat's naming,
            Nov 9). href: null keeps the tab bar at exactly five tabs.
            (Push 1, Nov 1.) */}
        <Tabs.Screen name="station" options={{ href: null, title: 'Station Mode' }} />
        <Tabs.Screen name="voice" options={{ href: null, title: 'Voice drills' }} />
        <Tabs.Screen name="claim" options={{ href: null, title: 'Claim' }} />
        <Tabs.Screen name="founding" options={{ href: null, title: 'Founding reservations' }} />
      </Tabs>
    </JourneyProvider>
  );
}
