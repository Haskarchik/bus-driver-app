import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, SectionList, View } from 'react-native';
import { DevBadgeButton } from '@/components/DevBadgeButton';
import {
  AppText,
  EmptyState,
  PressableScale,
  Screen,
  SegmentedControl,
} from '@/components/ui';
import {
  filterByTab,
  findActive,
  groupByDay,
  operatorTodayKey,
  pendingChangeCount,
  type ScheduleTab,
} from '@/domain/schedule';
import type { Assignment } from '@/domain/types';
import { ActiveTripCard } from '@/features/assignments/ActiveTripCard';
import { AssignmentCard } from '@/features/assignments/AssignmentCard';
import { DispatchBanner } from '@/features/assignments/DispatchBanner';
import {
  driverInitials,
  formatDayHeading,
  formatShortDate,
} from '@/features/assignments/formatters';
import { DebugSheet } from '@/features/debug/DebugSheet';
import { pluralKey } from '@/i18n';
import { selectVisibleAssignments, useAssignmentsStore } from '@/store/assignmentsStore';
import { spacing, useResponsive, useTheme, useThemedStyles } from '@/theme';

export default function AssignmentsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { gutter } = useResponsive();
  const { colors } = useTheme();

  const styles = useThemedStyles((c) => ({
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: spacing.sm,
      paddingBottom: spacing.md,
      gap: spacing.sm,
    },
    identity: { flex: 1, gap: 2 },
    subLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
    syncDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: c.green },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: c.surfaceRaised,
      borderWidth: 1,
      borderColor: c.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    list: { flexGrow: 1, paddingBottom: spacing.xxxl * 2 },
    headerContent: { gap: spacing.md, marginBottom: spacing.md },
    dayHeader: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      marginTop: spacing.xs,
      marginBottom: spacing.sm,
    },
    dayTitleRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
    itemGap: { height: spacing.md },
    sectionGap: { height: spacing.sm },
  }));

  const driver = useAssignmentsStore((s) => s.driver);
  const allAssignments = useAssignmentsStore(selectVisibleAssignments);

  const [tab, setTab] = useState<ScheduleTab>('upcoming');
  const [debugOpen, setDebugOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const todayKey = useMemo(() => operatorTodayKey(Date.now(), allAssignments), [allAssignments]);
  const upcoming = useMemo(() => filterByTab(allAssignments, 'upcoming'), [allAssignments]);
  const completed = useMemo(() => filterByTab(allAssignments, 'completed'), [allAssignments]);
  const activeTrip = useMemo(() => findActive(allAssignments), [allAssignments]);
  const changeCount = useMemo(() => pendingChangeCount(allAssignments), [allAssignments]);

  const sections = useMemo(() => {
    const items = tab === 'upcoming' ? upcoming : completed;
    const order = tab === 'upcoming' ? 'asc' : 'desc';
    return groupByDay(items, order).map((g) => ({
      dateKey: g.dateKey,
      data: g.items,
    }));
  }, [completed, tab, upcoming]);

  const openAssignment = (id: string) => {
    router.push({ pathname: '/assignment/[id]', params: { id } });
  };

  const openFirstChanged = () => {
    const first = allAssignments.find((a) => a.pendingChange);
    if (first) openAssignment(first.id);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 350);
  };

  const listHeader = (
    <View style={styles.headerContent}>
      {changeCount > 0 ? <DispatchBanner count={changeCount} onPress={openFirstChanged} /> : null}
      {activeTrip ? <ActiveTripCard assignment={activeTrip} onPress={() => openAssignment(activeTrip.id)} /> : null}
      <SegmentedControl
        value={tab}
        onChange={setTab}
        options={[
          { value: 'upcoming', label: t('assignments.tabs.upcoming', { n: upcoming.length }) },
          { value: 'completed', label: t('assignments.tabs.completed', { n: completed.length }) },
        ]}
      />
    </View>
  );

  const empty =
    tab === 'upcoming'
      ? { title: t('assignments.empty.noneTitle'), body: t('assignments.empty.noneBody') }
      : { title: t('assignments.empty.completedTitle'), body: t('assignments.empty.completedBody') };

  return (
    <Screen>
      <View style={[styles.topBar, { paddingHorizontal: gutter }]}>
        <View style={styles.identity}>
          <AppText variant="h2" numberOfLines={1}>
            {driver.name}
          </AppText>
          <View style={styles.subLine}>
            <AppText variant="label" color="textSecondary">
              {formatShortDate(todayKey, i18n.language)}
            </AppText>
            <View style={styles.syncDot} />
            <AppText variant="label" color="textSecondary">
              {t('common.savedLocally')}
            </AppText>
          </View>
        </View>

        <View style={styles.actions}>
          <DevBadgeButton onPress={() => setDebugOpen(true)} />
          <PressableScale
            onPress={() => router.push('/profile')}
            accessibilityLabel={t('profile.title')}
            style={styles.avatar}
          >
            <AppText variant="label" bold color="textPrimary">
              {driverInitials(driver.name)}
            </AppText>
          </PressableScale>
        </View>
      </View>

      <SectionList<Assignment>
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={<EmptyState title={empty.title} body={empty.body} />}
        contentContainerStyle={[styles.list, { paddingHorizontal: gutter }]}
        ItemSeparatorComponent={() => <View style={styles.itemGap} />}
        SectionSeparatorComponent={() => <View style={styles.sectionGap} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.limeText} />
        }
        renderSectionHeader={({ section }) => {
          const heading = formatDayHeading(section.dateKey, todayKey, i18n.language, t);
          const countLabel = t(pluralKey('common.trips', section.data.length, i18n.language), {
            n: section.data.length,
          });
          return (
            <View style={styles.dayHeader}>
              <View style={styles.dayTitleRow}>
                <AppText variant="title" color="textPrimary">
                  {heading.primary}
                </AppText>
                {heading.secondary ? (
                  <AppText variant="body" color="textSecondary">
                    · {heading.secondary}
                  </AppText>
                ) : null}
              </View>
              <AppText variant="label" color="textSecondary">
                {countLabel}
              </AppText>
            </View>
          );
        }}
        renderItem={({ item }) => (
          <AssignmentCard assignment={item} onPress={() => openAssignment(item.id)} />
        )}
        showsVerticalScrollIndicator={false}
      />

      <DebugSheet
        visible={debugOpen}
        onClose={() => setDebugOpen(false)}
        onScenarioApplied={() => setTab('upcoming')}
      />
    </Screen>
  );
}
