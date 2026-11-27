import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Card } from '@/components/ui';
import type { Driver } from '@/domain/types';
import { driverInitials } from '@/features/assignments/formatters';
import { spacing, useThemedStyles } from '@/theme';

interface DriverCardProps {
  driver: Driver;
}

export function DriverCard({ driver }: DriverCardProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((colors) => ({
    card: { gap: spacing.md },
    top: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
    avatar: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: colors.surfaceRaised,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    identity: { flex: 1, gap: 2 },
    contacts: { paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderSubtle },
  }));

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <View style={styles.avatar}>
          <AppText variant="h1" color="textPrimary">
            {driverInitials(driver.name)}
          </AppText>
        </View>
        <View style={styles.identity}>
          <AppText variant="h2">{driver.name}</AppText>
          <AppText variant="body" color="textSecondary" tabular>
            {driver.id}
          </AppText>
          <AppText variant="label" color="textSecondary">
            {driver.depot}
          </AppText>
        </View>
      </View>

      <View style={styles.contacts}>
        <AppText variant="label" color="textSecondary" tabular>
          {t('profile.contacts')}: {driver.phone} · {driver.email}
        </AppText>
      </View>
    </Card>
  );
}
