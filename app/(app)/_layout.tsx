import { Stack } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import Navigation from '../../src/components/Navigation';

export default function AppLayout() {
  return (
    <View style={styles.container}>
      <Stack screenOptions={{ headerShown: false }} />
      <Navigation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});