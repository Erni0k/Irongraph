import { SlidersHorizontal, X, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { t } from '@/i18n';
import type { MoveActions } from '@/ui';
import { colors, layout, spacing } from '@/ui/theme';

type EditableTileProps = {
  /** Read aloud in place of the content while editing. */
  name: string;
  editing: boolean;
  moveActions: MoveActions;
  onRemove: () => void;
  /** Left out for tiles without options. */
  onOptions?: () => void;
  children: ReactNode;
};

/** A tile that, while editing, cannot be tapped and has buttons on its corners instead. */
export function EditableTile({
  name,
  editing,
  moveActions,
  onRemove,
  onOptions,
  children,
}: EditableTileProps) {
  return (
    <>
      <View
        style={[styles.content, editing && styles.inert]}
        {...(editing ? { accessible: true, accessibilityLabel: name, ...moveActions } : {})}
      >
        {children}
      </View>
      {editing ? (
        <>
          <TileButton
            icon={X}
            label={t('dashboard.removeTile', { name })}
            onPress={onRemove}
            style={styles.remove}
          />
          {onOptions !== undefined ? (
            <TileButton
              icon={SlidersHorizontal}
              label={t('dashboard.tileOptions', { name })}
              onPress={onOptions}
              style={styles.options}
            />
          ) : null}
        </>
      ) : null}
    </>
  );
}

type TileButtonProps = {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  style: StyleProp<ViewStyle>;
};

function TileButton({ icon: Icon, label, onPress, style }: TileButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={spacing.sm}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, style]}
    >
      <Icon
        color={colors.textPrimary}
        size={layout.badgeIconSize}
        strokeWidth={layout.iconStrokeWidth}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  inert: {
    pointerEvents: 'none',
  },
  button: {
    position: 'absolute',
    width: layout.badgeSize,
    height: layout.badgeSize,
    borderRadius: layout.badgeSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: layout.hairline,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceRaised,
  },
  buttonPressed: {
    backgroundColor: colors.surfacePressed,
  },
  // Over the corner, clear of the title.
  remove: {
    top: -spacing.sm,
    left: -spacing.sm,
  },
  options: {
    top: spacing.sm,
    right: spacing.sm,
  },
});
