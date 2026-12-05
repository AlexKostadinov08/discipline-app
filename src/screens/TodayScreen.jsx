import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { getTasks } from '../services/tasksService';
import { getProofsMeta } from '../services/proofsService';
import { toDateString } from '../utils/dates';
import TaskCard from '../components/TaskCard';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../constants/theme';

const headerBackground = require('../../assets/header-bg.png');

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

const STATUS_ORDER = { overdue: 0, pending: 1, done: 2 };

function formatToday(date) {
    return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export default function TodayScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const isFocused = useIsFocused();

    const [tasks, setTasks] = useState([]);
    const [proofs, setProofs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const loadData = useCallback(async () => {
        try {
            setError(null);
            const [tasksData, proofsData] = await Promise.all([getTasks(), getProofsMeta()]);
            setTasks(tasksData);
            setProofs(proofsData);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadData().finally(() => setIsLoading(false));
        }, [loadData])
    );

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await loadData();
        setIsRefreshing(false);
    };

    const handleRetry = () => {
        setIsLoading(true);
        loadData().finally(() => setIsLoading(false));
    };

    const now = new Date();
    const today = toDateString(now);

    const doneToday = new Set(
        proofs
            .filter((proof) => toDateString(new Date(proof.created_at)) === today)
            .map((proof) => proof.task_id)
    );
    const everDone = new Set(proofs.map((proof) => proof.task_id));

    const getStatus = (task) => {
        if (doneToday.has(task.id)) return 'done';
        if (!task.is_daily && task.deadline && task.deadline < today) return 'overdue';
        return 'pending';
    };

    const todayTasks = tasks
        .filter((task) => task.is_active && (task.is_daily || !everDone.has(task.id) || doneToday.has(task.id)))
        .map((task) => ({ task, status: getStatus(task) }))
        .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);

    const doneCount = todayTasks.filter((item) => item.status === 'done').length;
    const totalCount = todayTasks.length;
    const progress = totalCount === 0 ? 0 : doneCount / totalCount;
    const allDone = totalCount > 0 && doneCount === totalCount;

    const subtitle = allDone
        ? 'All done for today. That is discipline.'
        : totalCount === 0
            ? 'Nothing planned yet.'
            : 'Keep the streak alive.';

    const header = (
        <View style={styles.header}>
            <Text style={styles.date}>{formatToday(now)}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>

            {totalCount > 0 ? (
                <View style={styles.glassCard}>
                    <Text style={styles.glassLabel}>TODAY</Text>
                    <View style={styles.progressRow}>
                        <Text style={styles.progressText}>
                            {doneCount} of {totalCount} done
                        </Text>
                        <Text style={styles.percent}>{Math.round(progress * 100)}%</Text>
                    </View>
                    <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
                    </View>
                </View>
            ) : null}

            {error ? <Text style={styles.headerError}>{error}</Text> : null}
        </View>
    );

    const renderContent = () => {
        if (isLoading) {
            return (
                <View style={[styles.center, { paddingTop: insets.top }]}>
                    <ActivityIndicator size="large" color={colors.onDark} />
                </View>
            );
        }

        if (error && tasks.length === 0) {
            return (
                <View style={[styles.center, { paddingTop: insets.top }]}>
                    <Text style={styles.headerError}>{error}</Text>
                    <PrimaryButton title="Try Again" onPress={handleRetry} />
                </View>
            );
        }

        return (
            <FlatList
                data={todayTasks}
                keyExtractor={(item) => item.task.id}
                renderItem={({ item }) => (
                    <TaskCard
                        task={item.task}
                        status={item.status}
                        onPress={() => navigation.navigate('TaskDetails', { taskId: item.task.id })}
                    />
                )}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                contentContainerStyle={[
                    totalCount === 0 ? styles.emptyContent : styles.listContent,
                    { paddingTop: insets.top + 24 },
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        colors={[colors.accent]}
                        tintColor={colors.onDark}
                        progressViewOffset={insets.top}
                    />
                }
                ListHeaderComponent={header}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Text style={styles.emptyTitle}>Nothing to prove today</Text>
                        <Text style={styles.emptyText}>
                            Create a task and start building your streak.
                        </Text>
                        <PrimaryButton
                            title="Create a task"
                            onPress={() => navigation.navigate('TasksTab', { screen: 'TaskForm' })}
                        />
                    </View>
                }
            />
        );
    };

    return (
        <View style={styles.container}>
            {isFocused ? <StatusBar style="light" /> : null}
            <Image source={headerBackground} style={styles.headerBackground} resizeMode="stretch" />
            {renderContent()}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        width: '100%',
        height: 520,
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        gap: 16,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    emptyContent: {
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    separator: {
        height: 12,
    },
    header: {
        paddingHorizontal: 8,
        marginBottom: 28,
    },
    date: {
        fontSize: 28,
        fontWeight: '800',
        color: colors.onDark,
    },
    subtitle: {
        fontSize: 15,
        color: colors.onDarkMuted,
        marginTop: 6,
    },
    glassCard: {
        marginTop: 24,
        padding: 20,
        borderRadius: 20,
        backgroundColor: colors.glass,
        borderWidth: 1,
        borderColor: colors.glassBorder,
    },
    glassLabel: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
        color: colors.onDarkMuted,
    },
    progressRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        marginTop: 4,
    },
    progressText: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.onDark,
    },
    percent: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.accent,
    },
    progressTrack: {
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.glassBorder,
        marginTop: 14,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
        backgroundColor: colors.accent,
    },
    headerError: {
        color: colors.dangerOnDark,
        marginTop: 12,
        textAlign: 'center',
    },
    empty: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 48,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.text,
    },
    emptyText: {
        fontSize: 15,
        color: colors.muted,
        textAlign: 'center',
        marginBottom: 8,
    },
});
