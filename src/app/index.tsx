import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { appName } from '@/config/app';

// Phase 1 shows only the app name. Visible strings go through i18n from Phase 4 (constitution
// principle 10); the name itself comes from the single config value.
export default function HomeScreen() {
  const colorScheme = useColorScheme();
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colorScheme === 'dark' ? '#ffffff' : '#000000' }]}>
        {appName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: '700' },
});
