import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getCategoryLabel } from '../constants/categories';
import { formatDate } from '../utils/dates';
import { colors } from '../constants/theme';

const STATUS_LABELS = {
    done: 'Done',
    pending: 'To do',
    overdue: 'Overdue',
};

export default function TaskCard({ task, onPress, status }) {
    const schedule = task.is_daily
        ? 'Every day'
        : task.deadline
            ? `Due: ${formatDate(task.deadline)}`
            : 'No deadline';

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                !task.is_active && styles.inactive,
                pressed && styles.pressed,
            ]}
        >
            <View style={styles.row}>
                <Text style={styles.category}>{getCategoryLabel(task.category)}</Text>
                {status ? (
                    <View style={[styles.status, styles[`status_${status}`]]}>
                        <Text style={[styles.statusText, styles[`statusText_${status}`]]}>
                            {STATUS_LABELS[status]}
                        </Text>
                    </View>
                ) : !task.is_active ? (
                    <Text style={styles.paused}>Paused</Text>
                ) : null}
            </View>

            <Text style={styles.title} numberOfLines={2}>
                {task.title}
            </Text>

            <View style={styles.row}>
                <Text style={styles.meta}>{schedule}</Text>
                <Text style={styles.meta}>Difficulty {task.difficulty}/5</Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        padding: 16,
        gap: 8,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    inactive: {
        opacity: 0.55,
    },
    pressed: {
        opacity: 0.8,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    category: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.accent,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    paused: {
        fontSize: 12,
        color: colors.muted,
    },
    status: {
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderWidth: 1,
    },
    status_done: {
        backgroundColor: colors.success,
        borderColor: colors.success,
    },
    status_pending: {
        borderColor: colors.muted,
    },
    status_overdue: {
        borderColor: colors.danger,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
    },
    statusText_done: {
        color: colors.onPrimary,
    },
    statusText_pending: {
        color: colors.muted,
    },
    statusText_overdue: {
        color: colors.danger,
    },
    title: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.text,
    },
    meta: {
        fontSize: 13,
        color: colors.muted,
    },
});
