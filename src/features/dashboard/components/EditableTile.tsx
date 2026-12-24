import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import type { TileShape } from '@/lib/tileGrid';
import type { MoveActions } from '@/ui';
import { colors, layout, spacing } from '@/ui/theme';

import { TileOptionsButton } from './TileOptionsButton';

type EditableTileProps = {
  /** Read aloud in place of the content while editing. */
  name: string;
  shape: TileShape;
  editing: boolean;
  moveActions: MoveActions;
  onRemove: () => void;
  onOptions: () => void;
  children: ReactNode;
};

/** A tile with its options button, or while editing one that cannot be tapped, but removed. */
export function EditableTile({
  name,
  shape,
  editing,
  moveActions,
  onRemove,
  onOptions,
  children,
}: EditableTileProps) {
  return (
    <>
      <View
        // Else it only exists while editing, and drawings lose their surface as they change parent.
        collapsable={false}
        style={[styles.content, editing && styles.inert]}
        {...(editing ? { accessible: true, accessibilityLabel: name, ...moveActions } : {})}
      >
        {children}
      </View>
      {editing ? (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={t('dashboard.removeTile', { name })}
          hitSlop={spacing.sm}
          style={({ pressed }) => [styles.remove, pressed && styles.removePressed]}
        >
          <X
            color={colors.textPrimary}
            size={layout.badgeIconSize}
            strokeWidth={layout.iconStrokeWidth}
          />
        </Pressable>
      ) : (
        <TileOptionsButton name={name} shape={shape} onPress={onOptions} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  inert: {
    pointerEvents: 'none',
  },
  // Over the corner, clear of the value.
  remove: {
    position: 'absolute',
    top: -spacing.sm,
    left: -spacing.sm,
    width: layout.badgeSize,
    height: layout.badgeSize,
    borderRadius: layout.badgeSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: layout.hairline,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceRaised,
  },
  removePressed: {
    backgroundColor: colors.surfacePressed,
  },
});
