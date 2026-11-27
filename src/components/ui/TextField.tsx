import { forwardRef, useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { fonts, radii, spacing, useResponsive, useTheme, useThemedStyles } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  secureToggle?: boolean;
  clearable?: boolean;
  onClear?: () => void;
}

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { label, error, secureToggle, clearable, onClear, style, value, multiline, ...rest },
  ref,
) {
  const { fontScale } = useResponsive();
  const { colors } = useTheme();
  const styles = useThemedStyles((c) => ({
    wrapper: { gap: spacing.sm },
    field: {
      minHeight: 50,
      borderRadius: radii.input,
      backgroundColor: c.surfaceRaised,
      borderWidth: 1,
      borderColor: c.borderSubtle,
      paddingHorizontal: spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    multiline: { minHeight: 110, alignItems: 'flex-start', paddingVertical: spacing.md },
    focused: { borderColor: c.lime },
    errored: { borderColor: c.red },
    input: {
      flex: 1,
      color: c.textPrimary,
      fontFamily: fonts.regular,
      paddingVertical: spacing.sm,
      outlineStyle: 'none',
    } as object,
    inputMultiline: { textAlignVertical: 'top', minHeight: 86, paddingVertical: 0 },
  }));

  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const showClear = clearable && !!value;

  return (
    <View style={styles.wrapper}>
      {label ? (
        <AppText variant="body" color="textPrimary">
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          multiline && styles.multiline,
          focused && styles.focused,
          !!error && styles.errored,
        ]}
      >
        <TextInput
          ref={ref}
          value={value}
          multiline={multiline}
          placeholderTextColor={colors.textTertiary}
          selectionColor={colors.lime}
          secureTextEntry={secureToggle ? hidden : rest.secureTextEntry}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          accessibilityLabel={label}
          style={[styles.input, { fontSize: Math.round(16 * fontScale) }, multiline && styles.inputMultiline, style]}
          {...rest}
        />
        {showClear && (
          <Pressable onPress={onClear} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear">
            <Icon name="clear" size={18} color="textTertiary" />
          </Pressable>
        )}
        {secureToggle && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            <Icon name={hidden ? 'eyeOff' : 'eye'} size={20} color="textSecondary" />
          </Pressable>
        )}
      </View>
      {error ? (
        <AppText variant="caption" color="red">
          {error}
        </AppText>
      ) : null}
    </View>
  );
});
