import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { uploadProof } from '../services/proofsService';
import { useAuth } from '../contexts/AuthContext';
import { colors } from '../constants/theme';

import ProofCamera from '../components/ProofCamera';

export default function ProofScreen({ route, navigation }) {
    const { taskId } = route.params;
    const { user } = useAuth();
    const [isUploading, setIsUploading] = useState(false);

    const handleConfirm = async (photo) => {
        setIsUploading(true);
        try {
            await uploadProof(user.id, taskId, photo.base64, null);
            navigation.goBack();
        } catch (err) {
            setIsUploading(false);
            Alert.alert('Error', err.message);
        }
    };

    if (isUploading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Text style={styles.loadingText}>Uploading proof...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <ProofCamera onConfirm={handleConfirm} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: {
        backgroundColor: colors.background,
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 24,
        backgroundColor: colors.background,
    },
    loadingText: {
        fontSize: 14,
        color: colors.muted,
    },
});
