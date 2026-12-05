import { useCallback, useState } from 'react';
import { Alert, Image, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../contexts/AuthContext';
import { getTasks } from '../services/tasksService';
import { getProofsMeta } from '../services/proofsService';
import { calculateStreak } from '../utils/streak';
import { formatDate } from '../utils/dates';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../constants/theme';

const headerBackground = require('../../assets/header-bg.png');

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const insets = useSafeAreaInsets();
    const isFocused = useIsFocused();

    const [stats, setStats] = useState(null);
    const [statsError, setStatsError] = useState(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const username = user?.user_metadata?.username ?? 'No name';
    const initial = username.charAt(0).toUpperCase();

    const loadStats = useCallback(async () => {
        try {
            setStatsError(null);
            const [tasks, proofs] = await Promise.all([getTasks(), getProofsMeta()]);
            setStats({
                activeTasks: tasks.filter((task) => task.is_active).length,
                totalProofs: proofs.length,
                streak: calculateStreak(proofs),
            });
        } catch (err) {
            setStatsError(err.message);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadStats();
        }, [loadStats])
    );

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await loadStats();
        setIsRefreshing(false);
    };

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await logout();
        } catch (err) {
            setIsLoggingOut(false);
            Alert.alert('Error', err.message);
        }
    };

    const statItems = [
        { label: 'Active tasks', value: stats?.activeTasks },
        { label: 'Proofs', value: stats?.totalProofs },
        { label: 'Day streak', value: stats?.streak },
    ];

    return (
        <View style={styles.container}>
            {isFocused ? <StatusBar style="light" /> : null}
            <Image source={headerBackground} style={styles.headerBackground} resizeMode="stretch" />

            <ScrollView
                contentContainerStyle={[styles.content, { paddingTop: insets.top + 32 }]}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        colors={[colors.accent]}
                        tintColor={colors.onDark}
                        progressViewOffset={insets.top}
                    />
                }
            >
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initial}</Text>
                </View>
                <Text style={styles.username}>{username}</Text>
                <Text style={styles.email}>{user?.email}</Text>

                <View style={styles.stats}>
                    {statItems.map((item) => (
                        <View key={item.label} style={styles.statCard}>
                            <Text style={styles.statValue}>{item.value ?? '-'}</Text>
                            <Text style={styles.statLabel}>{item.label}</Text>
                        </View>
                    ))}
                </View>

                {statsError ? <Text style={styles.statsError}>{statsError}</Text> : null}

                <View style={styles.footer}>
                    {user?.created_at ? (
                        <Text style={styles.memberSince}>
                            Member since {formatDate(user.created_at)}
                        </Text>
                    ) : null}
                    <PrimaryButton
                        title="Log out"
                        variant="outline"
                        onPress={handleLogout}
                        isLoading={isLoggingOut}
                    />
                </View>
            </ScrollView>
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
    content: {
        paddingHorizontal: 24,
        paddingBottom: 32,
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.glass,
        borderWidth: 1,
        borderColor: colors.glassBorder,
    },
    avatarText: {
        fontSize: 30,
        fontWeight: '800',
        color: colors.onDark,
    },
    username: {
        fontSize: 26,
        fontWeight: '800',
        color: colors.onDark,
        marginTop: 16,
    },
    email: {
        fontSize: 15,
        color: colors.onDarkMuted,
        marginTop: 4,
    },
    stats: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 28,
    },
    statCard: {
        flex: 1,
        paddingVertical: 18,
        paddingHorizontal: 10,
        borderRadius: 18,
        alignItems: 'center',
        backgroundColor: colors.glass,
        borderWidth: 1,
        borderColor: colors.glassBorder,
    },
    statValue: {
        fontSize: 28,
        fontWeight: '800',
        color: colors.onDark,
    },
    statLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.onDarkMuted,
        marginTop: 4,
        textAlign: 'center',
    },
    statsError: {
        color: colors.dangerOnDark,
        marginTop: 12,
        textAlign: 'center',
    },
    footer: {
        marginTop: 120,
        gap: 12,
    },
    memberSince: {
        fontSize: 13,
        color: colors.muted,
        textAlign: 'center',
    },
});
