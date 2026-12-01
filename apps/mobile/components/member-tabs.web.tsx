import { Tabs, useIsFocused } from 'expo-router';
import { View } from 'react-native';
import type { ReactNode } from 'react';
import { memberTheme as theme } from '@pucara/design-tokens';
import { AppIcon, type AppIconName } from './app-icon';

// The web NativeTabs fallback is a floating text menu. JS tabs reserve their
// own space in the navigator and use SafeAreaProvider's measured browser insets.
const destinations: readonly {
  name: string;
  title: string;
  icon: AppIconName;
}[] = [
  { name: '(inicio)', title: 'Inicio', icon: 'home' },
  { name: 'agenda', title: 'Agenda', icon: 'calendar' },
  { name: 'carnet', title: 'Carnet', icon: 'card' },
  { name: 'club', title: 'Club', icon: 'club' },
  { name: 'cuenta', title: 'Cuenta', icon: 'person' },
];
/** Keep tab state mounted, but remove inactive controls from layout and focus. */
export function WebTabScene({ children }: { children: ReactNode }) {
  const focused = useIsFocused();
  return (
    <View
      style={{ flex: 1, minHeight: 0, display: focused ? 'flex' : 'none' }}
      accessibilityElementsHidden={!focused}
      importantForAccessibility={focused ? 'auto' : 'no-hide-descendants'}
    >
      {children}
    </View>
  );
}
export default function MemberTabs() {
  return (
    <Tabs
      backBehavior="history"
      screenLayout={({ children }) => <WebTabScene>{children}</WebTabScene>}
      screenOptions={{
        headerShown: false,
        tabBarPosition: 'bottom',
        tabBarLabelPosition: 'below-icon',
        tabBarActiveTintColor: theme.color.action,
        tabBarInactiveTintColor: theme.color.tabInactive,
        tabBarStyle: {
          backgroundColor: theme.color.surface,
          borderTopColor: theme.color.border,
          height: 'auto',
          flexShrink: 0,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarItemStyle: { minHeight: 56, minWidth: 0 },
      }}
    >
      {destinations.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ color }) => (
              <AppIcon name={tab.icon} color={color} size={23} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
