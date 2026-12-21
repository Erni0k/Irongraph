import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from './theme';

type OverlayProps = {
  visible: boolean;
  /** Called for a tap on the backdrop and for Android back. */
  onClose: () => void;
  /** What a tap on the backdrop does, for screen readers, e.g. "Cancel". */
  backdropLabel: string;
  /** Places the content on the screen, e.g. at the bottom for a sheet. */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** A full-screen modal layer: a dimmed backdrop that closes it, with content on top. */
export function Overlay({ visible, onClose, backdropLabel, style, children }: OverlayProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.root, style]}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={backdropLabel}
        />
        {children}
      </View>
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
