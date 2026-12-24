import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import SignInForm from '../components/SignInForm';
import { Body, Eyebrow, palette } from '../components/ui';
import { JourneyProvider, useJourney } from '../lib/journey';

// The five-tab shell named in the Architecture Recommendation
// (Home · Training · Simulations · Career · Profile), now carrying
// the one journey (Mobile One-Journey Build, Oct 27, 2026): the
// JourneyProvider owns the session + progress spine for every tab.
//
// Tab icons (seat build charge, Nov 3, 2026): one real tabBarIcon per
// tab, in tab order — home, library/practice, tutor, career, profile.
// Titles unchanged. The tutor mark sits on Simulations because the
// tutor sheet (TutorSheet) is rendered by the Simulations screen.
//
// THE GATE (Dec 6, 2026, Eric's ruling: "Make it so when they
// download the app it makes them sign in right away or create an
// account. So they log in the app. To see anything."): the tab
// shell mounts ONLY behind a session. First open — and every
// signed-out open — lands on the sign-in / create-account screen,
// and no content renders before login. "Offline" and
// "server-error" are held-session states (a token is on the
// device; the Desk could not be read just now), not signed-out
// states, so the gate passes them and the tabs show their own
// offline / answered-error faces.
// NAVIGATION LAW (vc7 Station Mode defect, Dec 22, 2026): every route
// in this app lives in the Tabs navigator below — there is NO stack
// navigator anywhere in the shell. Doors between routes must use
// router.navigate(...). router.push / router.replace are stack verbs:
// in this tabs-only shell the navigation layer drops them silently
// (no error, no mount), which is exactly how "Open Station Mode" sat
// dead on the vc7 home screen while the tab bar worked. The cure
// converted every door (Home/Training/Voice/Station/Desk) to
// navigate; keep it that way.
//
// BLUR-CLEAR (seat ruling, Dec 22, 2026): tab switches do not
// unmount screens, so Station Mode's contract — leaving clears the
// posture — is enforced by blur-clear effects inside station.tsx
// and voice.tsx (state reset on blur, timers focus-gated), with
// unmountOnBlur: true on both registrations as belt-and-braces
// for shells that honor it.
function TabShell() {
  return (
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
          Nov 9). (Push 1, Nov 1.)
          HIDDEN-ROUTE FORM (ported Dec 23, 2026 from the kb-dev fix of
          record): Expo Router 58 maps `href: null` to `hidden: true`,
          which redirects navigation back to `/` — the root cause of
          R2X-B2 and of vc9 Checks 1 + 4 (the Station Mode door and the
          station deep link both landed on Home). `tabBarButton:
          () => null` + `tabBarItemStyle: { display: 'none' }` keeps
          the bottom tab bar at exactly five tabs while keeping every
          door navigable. */}
      <Tabs.Screen name="station" options={{ title: 'Station Mode', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="voice" options={{ title: 'Voice drills', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="claim" options={{ title: 'Claim', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
      <Tabs.Screen name="founding" options={{ title: 'Founding reservations', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
      {/* The Desk (App Mirror, Route W, Dec 11, 2026): the mirrored
          web surface's door — registered, no tab; native doors route
          here with the site path they mirror. */}
      <Tabs.Screen name="desk" options={{ title: 'The Desk', tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }} />
    </Tabs>
  );
}

function GateShell() {
  const journey = useJourney();

  if (journey.status === 'booting') {
    return (
      <View style={styles.center}>
        <Eyebrow>The Prevention Desk</Eyebrow>
        <ActivityIndicator color={palette.ember} />
      </View>
    );
  }

  if (
    journey.status === 'signed-in' ||
    journey.status === 'offline' ||
    journey.status === 'server-error'
  ) {
    return <TabShell />;
  }

  // signed-out · signing-in · session-expired — the gate screen.
  return (
    <ScrollView contentContainerStyle={styles.gate}>
      <View style={styles.brand}>
        <Eyebrow>The Prevention Desk</Eyebrow>
        <Text style={styles.headline}>Don’t Just Know the Answer. Know Why.</Text>
        <Body>Train · Prepare · Prevent</Body>
      </View>
      {journey.status === 'session-expired' && (
        <Body>Your session has ended. Sign in again to continue.</Body>
      )}
      {journey.notice && <Body>{journey.notice}</Body>}
      <SignInForm />
    </ScrollView>
  );
}

export default function RootLayout() {
  return (
    <JourneyProvider>
      <StatusBar style="dark" />
      <GateShell />
    </JourneyProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: palette.paper,
  },
  gate: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 16,
    padding: 20,
    backgroundColor: palette.paper,
  },
  brand: { gap: 6 },
  headline: { fontSize: 26, fontWeight: '700', color: palette.ink, lineHeight: 32 },
});
