import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText, BottomSheet, Button, Icon, PressableScale, TextField, type IconName } from '@/components/ui';
import type { Assignment, IssueCategory } from '@/domain/types';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { useUiStore } from '@/store/uiStore';
import { radii, spacing, useThemedStyles } from '@/theme';

interface ReportIssueSheetProps {
  visible: boolean;
  assignment: Assignment;
  onClose: () => void;
}

const CATEGORIES: { id: IssueCategory; icon: IconName }[] = [
  { id: 'traffic_delay', icon: 'car' },
  { id: 'mechanical', icon: 'tool' },
  { id: 'passenger', icon: 'people' },
  { id: 'detour', icon: 'detour' },
];

const DELAY_OPTIONS = [10, 20, 30, 45] as const;

export function ReportIssueSheet({ visible, assignment, onClose }: ReportIssueSheetProps) {
  const { t } = useTranslation();
  const styles = useThemedStyles((colors, shadows, isDark) => ({
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    tile: {
      width: '47.5%',
      flexGrow: 1,
      minHeight: 112,
      borderRadius: radii.card,
      backgroundColor: colors.surfaceRaised,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.md,
      gap: spacing.sm,
    },
    tileSelected: {
      backgroundColor: colors.lime,
      borderColor: colors.lime,
      ...shadows.limeGlow,
    },
    delayBar: {
      flexDirection: 'row',
      backgroundColor: isDark ? colors.surface : colors.surfaceRaised,
      borderRadius: radii.pill,
      borderWidth: 1,
      borderColor: colors.borderSubtle,
      padding: 3,
      gap: 2,
    },
    delayChip: {
      flex: 1,
      minHeight: 38,
      borderRadius: radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
    },
    delayChipActive: { backgroundColor: isDark ? colors.surfacePressed : colors.surface },
    submitBtn: { borderRadius: radii.pill },
  }));

  const reportIssue = useAssignmentsStore((s) => s.reportIssue);
  const showToast = useUiStore((s) => s.showToast);

  const [category, setCategory] = useState<IssueCategory>('traffic_delay');
  const [delay, setDelay] = useState<number>(20);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible) {
      setCategory('traffic_delay');
      setDelay(20);
      setNote('');
    }
  }, [visible]);

  const handleSubmit = () => {
    reportIssue(assignment.id, {
      category,
      delayMinutes: category === 'traffic_delay' ? delay : null,
      note: note.trim(),
    });
    onClose();
    showToast({ message: t('toast.reportSent') });
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('issue.title')}
      subtitle={`${assignment.id.toUpperCase()} · ${assignment.client}`}
      footer={
        <Button label={t('issue.submit')} onPress={handleSubmit} size="lg" haptic style={styles.submitBtn} />
      }
    >
      <View style={styles.grid}>
        {CATEGORIES.map((item) => {
          const selected = category === item.id;
          return (
            <PressableScale
              key={item.id}
              onPress={() => setCategory(item.id)}
              haptic
              accessibilityState={{ selected }}
              style={[styles.tile, selected && styles.tileSelected]}
            >
              <Icon name={item.icon} size={28} color={selected ? 'textOnAccent' : 'textSecondary'} />
              <AppText
                variant="title"
                color={selected ? 'textOnAccent' : 'textPrimary'}
                align="center"
                numberOfLines={2}
              >
                {t(`issue.${item.id}`)}
              </AppText>
            </PressableScale>
          );
        })}
      </View>

      {category === 'traffic_delay' ? (
        <View style={styles.delayBar}>
          {DELAY_OPTIONS.map((mins) => {
            const active = delay === mins;
            return (
              <Pressable
                key={mins}
                onPress={() => setDelay(mins)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={[styles.delayChip, active && styles.delayChipActive]}
              >
                <AppText
                  variant="label"
                  bold={active}
                  color={active ? 'textPrimary' : 'textSecondary'}
                  tabular
                  numberOfLines={1}
                >
                  {mins >= 45 ? t('issue.delayMax') : t('issue.delay', { n: mins })}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <TextField
        value={note}
        onChangeText={setNote}
        placeholder={t('issue.notesPlaceholder')}
        multiline
        maxLength={280}
      />
    </BottomSheet>
  );
}
