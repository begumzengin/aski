import React from 'react';
import { View, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { Text, Button, Chip, ActivityIndicator } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clothesApi } from '../../api/clothes';

const ClothesDetailScreen = ({ navigation, route }: any) => {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const { clothesId } = route.params;

    const { data: clothes, isLoading } = useQuery({
        queryKey: ['clothes', clothesId],
        queryFn: () => clothesApi.getById(clothesId)
    });

    const deleteMutation = useMutation({
        mutationFn: clothesApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clothes'] });
            navigation.goBack();
        },
        onError: (error: any) => {
            Alert.alert(t('common.error'), 'Failed to delete clothes');
        }
    });

    const handleDelete = () => {
        Alert.alert(
            t('common.confirm'),
            t('wardrobe.deleteConfirm'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: () => deleteMutation.mutate(clothesId)
                }
            ]
        );
    };

    if (isLoading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (!clothes) {
        return (
            <View style={styles.centerContainer}>
                <Text>Clothes not found</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {clothes.imageUrl && (
                <Image
                    source={{ uri: `http://localhost:3000${clothes.imageUrl}` }}
                    style={styles.image}
                />
            )}

            <View style={styles.content}>
                <Text variant="headlineMedium" style={styles.name}>
                    {clothes.name}
                </Text>

                <View style={styles.infoRow}>
                    <Text variant="labelLarge">{t('wardrobe.category')}:</Text>
                    <Text variant="bodyLarge">
                        {t(`wardrobe.categories.${clothes.category}`)}
                    </Text>
                </View>

                {clothes.price && (
                    <View style={styles.infoRow}>
                        <Text variant="labelLarge">{t('wardrobe.price')}:</Text>
                        <Text variant="bodyLarge">₺{clothes.price.toFixed(2)}</Text>
                    </View>
                )}

                {clothes.purchaseDate && (
                    <View style={styles.infoRow}>
                        <Text variant="labelLarge">{t('wardrobe.purchaseDate')}:</Text>
                        <Text variant="bodyLarge">
                            {new Date(clothes.purchaseDate).toLocaleDateString()}
                        </Text>
                    </View>
                )}

                {clothes.tags && clothes.tags.length > 0 && (
                    <View style={styles.tagsSection}>
                        <Text variant="labelLarge" style={styles.tagsLabel}>
                            {t('wardrobe.tags')}:
                        </Text>
                        <View style={styles.tagsContainer}>
                            {clothes.tags.map((tag) => (
                                <Chip key={tag.id} style={styles.tagChip}>
                                    {tag.name}
                                </Chip>
                            ))}
                        </View>
                    </View>
                )}

                <View style={styles.actions}>
                    <Button
                        mode="contained"
                        onPress={() => navigation.navigate('AddClothes', { clothesId })}
                        style={styles.actionButton}
                    >
                        {t('common.edit')}
                    </Button>
                    <Button
                        mode="outlined"
                        onPress={handleDelete}
                        loading={deleteMutation.isPending}
                        disabled={deleteMutation.isPending}
                        style={styles.actionButton}
                        textColor="#d32f2f"
                    >
                        {t('common.delete')}
                    </Button>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    image: {
        width: '100%',
        height: 400,
        backgroundColor: '#e0e0e0'
    },
    content: {
        padding: 16
    },
    name: {
        fontWeight: 'bold',
        marginBottom: 20
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12
    },
    tagsSection: {
        marginTop: 10,
        marginBottom: 20
    },
    tagsLabel: {
        marginBottom: 8
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },
    tagChip: {
        marginBottom: 5
    },
    actions: {
        marginTop: 20,
        gap: 10
    },
    actionButton: {
        paddingVertical: 6
    }
});

export default ClothesDetailScreen;
