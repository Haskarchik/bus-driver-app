import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  body: string;
}

export function EmptyState({ icon = 'busSide', title, body }: EmptyStateProps) {
  return (
    <View style={styles.root} accessibilityRole="summary">
      <Icon name={icon} size={112} color="surfacePressed" />
      <AppText variant="h2" align="center">
        {title}
      </AppText>
      <AppText variant="body" color="textSecondary" align="center" style={styles.body}>
        {body}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxxl * 2, gap: spacing.sm },
  body: { maxWidth: 300 },
});
