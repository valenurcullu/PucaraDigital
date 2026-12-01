import { Platform, View } from 'react-native';
import { AppIcon } from './app-icon';
import { Tap, Label, color, layout } from './handoff-ui';

/** Native stacks retain the system back button, menu and swipe gesture. */
export function webBackOptions(goBack: () => void) {
  return Platform.OS === 'web'
    ? {
        headerLeft: ({ canGoBack }: { canGoBack?: boolean }) =>
          canGoBack ? (
            <Tap
              label="Volver a la pantalla anterior"
              onPress={goBack}
              style={[layout.row, { minHeight: 44, paddingRight: 8, gap: 2 }]}
            >
              <View style={{ transform: [{ rotate: '180deg' }] }}>
                <AppIcon name="chevron" color={color.action} size={21} />
              </View>
              <Label role="meta" ink={color.action}>
                Volver
              </Label>
            </Tap>
          ) : null,
      }
    : {};
}
