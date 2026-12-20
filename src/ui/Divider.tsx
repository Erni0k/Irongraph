import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, layout } from './theme';

type DividerProps = {
  style?: StyleProp<ViewStyle>;
};

export function Divider({ style }: DividerProps) {
  return <View style={[styles.line, style]} />;
}

const styles = StyleSheet.create({
  line: {
    alignSelf: 'stretch',
    height: layout.hairline,
    backgroundColor: colors.border,
  },
});
