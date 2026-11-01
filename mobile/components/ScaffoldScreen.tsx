import { StyleSheet, Text, View } from 'react-native';

// Placeholder body for the Stage 1 tab shells. Each tab screen is a routing
// skeleton; real surfaces land with the Stage 1 journey build.
export default function ScaffoldScreen({ title }: { title: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>Stage 1 scaffold — shell only.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
  },
  note: {
    marginTop: 8,
    fontSize: 14,
    opacity: 0.6,
  },
});
