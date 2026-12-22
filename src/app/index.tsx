import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appName } from '@/config/app';
import { languages, setLanguage } from '@/i18n';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const { t, i18n } = useTranslation();
  const color = colorScheme === 'dark' ? '#ffffff' : '#000000';
  const background = colorScheme === 'dark' ? '#000000' : '#ffffff';

  return (
    // Keeps content clear of the status bar and home indicator, on both platforms.
    <SafeAreaView style={styles.screen}>
      {/* Scrolls so that long translations and large text sizes are never cut off (AC-089). */}
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color }]}>{appName}</Text>
        <Text style={[styles.text, { color }]}>{t('home.greeting', { appName })}</Text>
        <Text style={[styles.text, { color }]}>{t('home.languageLabel')}</Text>
        <View style={styles.options}>
          {languages.map((language) => {
            const selected = i18n.language === language;
            return (
              <Pressable
                key={language}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setLanguage(language)}
                style={[
                  styles.option,
                  { borderColor: color },
                  selected && { backgroundColor: color },
                ]}
              >
                <Text style={[styles.text, { color: selected ? background : color }]}>
                  {t(`language.${language}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
  },
  title: { fontSize: 32, fontWeight: '700', textAlign: 'center' },
  text: { fontSize: 17, textAlign: 'center' },
  options: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  // At least 44 x 44 points to tap (NFR-004).
  option: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
});
