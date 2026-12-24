import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors } from './theme';

type OverlayProps = {
  visible: boolean;
  /** Called for a tap on the backdrop and for Android back. */
  onClose: () => void;
  /** Called once the layer is in front, e.g. to open the keyboard for it. */
  onShow?: () => void;
  /** What a tap on the backdrop does, for screen readers, e.g. "Cancel". */
  backdropLabel: string;
  /** Places the content on the screen, e.g. at the bottom for a sheet. */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** A full-screen modal layer: a dimmed backdrop that closes it, with content on top. */
export function Overlay({
  visible,
  onClose,
  onShow,
  backdropLabel,
  style,
  children,
}: OverlayProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      onShow={onShow}
    >
      {/* A modal is a window of its own, which the root of the app does not reach. */}
      <GestureHandlerRootView style={[styles.root, style]}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={backdropLabel}
        />
        {children}
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },
});
