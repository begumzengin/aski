import React, { useState } from 'react';
import { View, FlatList, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { FAB, Text, Card, ActivityIndicator, Button } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { outfitsApi, DailyOutfit } from '../../api/outfits';
import { format, startOfMonth, endOfMonth } from 'date-fns';

const DailyScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const [selectedDate, setSelectedDate] = useState(new Date());

    const startDate = format(startOfMonth(selectedDate), 'yyyy-MM-dd');
    const endDate = format(endOfMonth(selectedDate), 'yyyy-MM-dd');

    const { data: outfits = [], isLoading, refetch } = useQuery({
        queryKey: ['outfits', startDate, endDate],
        queryFn: () => outfitsApi.getAll(startDate, endDate)
    });

    const renderOutfitItem = ({ item }: { item: DailyOutfit }) => (
        <Card style={styles.outfitCard}>
            <Card.Content>
                <Text variant="titleMedium" style={styles.outfitDate}>
                    {format(new Date(item.date), 'dd MMMM yyyy')}
                </Text>

                <View style={styles.clothesGrid}>
                    {item.items.slice(0, 4).map((clothes) => (
                        <View key={clothes.id} style={styles.clothesItem}>
                            {clothes.imageUrl ? (
                                <Image
                                    source={{ uri: `http://localhost:3000${clothes.imageUrl}` }}
                                    style={styles.clothesImage}
                                />
                            ) : (
                                <View style={[styles.clothesImage, styles.placeholderImage]}>
                                    <Text variant="bodySmall">{clothes.name.substring(0, 2)}</Text>
                                </View>
                            )}
                        </View>
                    ))}
                    {item.items.length > 4 && (
                        <View style={[styles.clothesItem, styles.moreIndicator]}>
                            <Text>+{item.items.length - 4}</Text>
                        </View>
                    )}
                </View>
            </Card.Content>
        </Card>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineMedium" style={styles.title}>
                    {t('daily.title')}
                </Text>
            </View>

            {isLoading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" />
                </View>
            ) : outfits.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Text variant="titleMedium">{t('daily.noOutfits')}</Text>
                    <Text variant="bodyMedium" style={styles.emptySubtext}>
                        {t('daily.createFirst')}
                    </Text>
                    <Button
                        mode="contained"
                        onPress={() => navigation.navigate('CreateOutfit')}
                        style={styles.createButton}
                    >
                        {t('daily.addOutfit')}
                    </Button>
                </View>
            ) : (
                <FlatList
                    data={outfits}
                    renderItem={renderOutfitItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    onRefresh={refetch}
                    refreshing={isLoading}
                />
            )}

            <FAB
                icon="plus"
                style={styles.fab}
                onPress={() => navigation.navigate('CreateOutfit')}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5'
    },
    header: {
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 20,
        elevation: 2
    },
    title: {
        fontWeight: 'bold'
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    emptySubtext: {
        marginTop: 10,
        color: '#666'
    },
    createButton: {
        marginTop: 20
    },
    listContent: {
        padding: 16
    },
    outfitCard: {
        marginBottom: 16
    },
    outfitDate: {
        fontWeight: 'bold',
        marginBottom: 12
    },
    clothesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },
    clothesItem: {
        width: 70,
        height: 70
    },
    clothesImage: {
        width: '100%',
        height: '100%',
        borderRadius: 8,
        backgroundColor: '#e0e0e0'
    },
    placeholderImage: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    moreIndicator: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e0e0e0',
        borderRadius: 8
    },
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        backgroundColor: '#6200ee'
    }
});

export default DailyScreen;
