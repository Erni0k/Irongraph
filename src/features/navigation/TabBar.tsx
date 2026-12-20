import {
  BottomTabBarHeightCallbackContext,
  type BottomTabBarProps,
  type TabsScreenOptions,
} from 'expo-router/js-tabs';
import { useContext, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Text } from '@/ui';
import { colors, layout, radii, spacing, springs, useToneColor } from '@/ui/theme';

type TabBarProps = BottomTabBarProps & {
  /** Content floating just above the pill, e.g. the workout-in-progress bar. */
  accessory?: ReactNode;
};

/** Rounded pill tab bar with a spring-animated highlight behind the active tab. */
export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  accessory,
}: TabBarProps) {
  const reportHeight = useContext(BottomTabBarHeightCallbackContext);
  const [pillWidth, setPillWidth] = useState(0);
  const tabWidth = pillWidth / state.routes.length;

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(state.index * tabWidth, springs.snappy) }],
  }));

  const onContainerLayout = (event: LayoutChangeEvent) => {
    reportHeight?.(event.nativeEvent.layout.height);
  };

  const onPillLayout = (event: LayoutChangeEvent) => {
    setPillWidth(event.nativeEvent.layout.width);
  };

  return (
    <View
      style={[styles.container, { paddingBottom: insets.bottom + spacing.sm }]}
      onLayout={onContainerLayout}
    >
      {accessory}
      <View style={styles.pill} onLayout={onPillLayout} accessibilityRole="tablist">
        {pillWidth > 0 ? (
          <Animated.View style={[styles.indicator, { width: tabWidth }, indicatorStyle]}>
            <View style={styles.indicatorFill} />
          </Animated.View>
        ) : null}

        {state.routes.map((route, index) => {
          // The navigator creates a descriptor for every route in its state.
          const { options } = descriptors[route.key]!;
          const focused = index === state.index;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({ type: 'tabLongPress', target: route.key });
          };

          return (
            <TabButton
              key={route.key}
              label={options.title ?? route.name}
              renderIcon={options.tabBarIcon}
              focused={focused}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
}

type TabButtonProps = {
  label: string;
  renderIcon: TabsScreenOptions['tabBarIcon'];
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
};

function TabButton({ label, renderIcon, focused, onPress, onLongPress }: TabButtonProps) {
  const tone = focused ? 'primary' : 'tertiary';
  const color = useToneColor(tone);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      style={styles.tab}
    >
      {renderIcon?.({ focused, color, size: layout.iconSize })}
      <Text variant="label" tone={tone}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  pill: {
    flexDirection: 'row',
    height: layout.tabBarHeight,
    borderRadius: radii.pill,
    borderWidth: layout.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  indicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    padding: spacing.xs,
  },
  indicatorFill: {
    flex: 1,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceRaised,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },
});
