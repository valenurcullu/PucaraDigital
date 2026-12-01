import type { ReactNode } from 'react';
import { View, Text } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { memberTheme as theme } from '@pucara/design-tokens';
export function DemoShell({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{ flex: 1, minHeight: 0, backgroundColor: theme.color.background }}
    >
      <View
        accessibilityRole="text"
        accessibilityLabel="Modo demostración. Datos ficticios."
        style={{
          flexShrink: 0,
          paddingTop: insets.top + 3,
          paddingBottom: 3,
          paddingLeft: Math.max(insets.left, 12),
          paddingRight: Math.max(insets.right, 12),
          alignItems: 'center',
          backgroundColor: theme.color.warningBackground,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontWeight: '600',
            color: theme.color.warning,
          }}
        >
          DEMO · Datos ficticios
        </Text>
      </View>
      <SafeAreaProvider style={{ flex: 1, minHeight: 0 }}>
        {children}
      </SafeAreaProvider>
    </View>
  );
}
