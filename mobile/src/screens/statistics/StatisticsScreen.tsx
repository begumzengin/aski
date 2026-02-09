import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Text, SegmentedButtons, Card, ActivityIndicator } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { statisticsApi, Period } from '../../api/statistics';
import { ClothesCategory } from '../../api/clothes';

const PERIODS: Period[] = ['daily', 'monthly', 'yearly', 'all-time'];

const StatisticsScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const [selectedPeriod, setSelectedPeriod] = useState<Period>('monthly');

    const { data: overview, isLoading: overviewLoading } = useQuery({
        queryKey: ['statistics', 'overview', selectedPeriod],
        queryFn: () => statisticsApi.getOverview(selectedPeriod)
    });

    const { data: categoryStats = [], isLoading: categoryLoading } = useQuery({
        queryKey: ['statistics', 'category', selectedPeriod],
        queryFn: () => statisticsApi.getByCategory(selectedPeriod)
    });

    const { data: mostWorn = [], isLoading: mostWornLoading } = useQuery({
        queryKey: ['statistics', 'most-worn', selectedPeriod],
        queryFn: () => statisticsApi.getMostWorn(selectedPeriod, undefined, 5)
    });

    const { data: leastWorn = [], isLoading: leastWornLoading } = useQuery({
        queryKey: ['statistics', 'least-worn', selectedPeriod],
        queryFn: () => statisticsApi.getLeastWorn(selectedPeriod, undefined, 5)
    });

    const isLoading = overviewLoading || categoryLoading || mostWornLoading || leastWornLoading;

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineMedium" style={styles.title}>
                    {t('statistics.title')}
                </Text>
            </View>

            <View style={styles.content}>
                {/* Period Selector */}
                <SegmentedButtons
                    value={selectedPeriod}
                    onValueChange={(value) => setSelectedPeriod(value as Period)}
                    buttons={PERIODS.map((period) => ({
                        value: period,
                        label: t(`statistics.period.${period}`)
                    }))}
                    style={styles.periodSelector}
                />

                {isLoading ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" />
                    </View>
                ) : (
                    <>
                        {/* Overview Stats */}
                        {overview && (
                            <View style={styles.overviewGrid}>
                                <Card style={styles.statCard}>
                                    <Card.Content>
                                        <Text variant="headlineSmall" style={styles.statNumber}>
                                            {overview.totalClothes}
                                        </Text>
                                        <Text variant="bodyMedium">{t('statistics.totalClothes')}</Text>
                                    </Card.Content>
                                </Card>

                                <Card style={styles.statCard}>
                                    <Card.Content>
                                        <Text variant="headlineSmall" style={styles.statNumber}>
                                            {overview.totalOutfits}
                                        </Text>
                                        <Text variant="bodyMedium">{t('statistics.totalOutfits')}</Text>
                                    </Card.Content>
                                </Card>

                                <Card style={styles.statCard}>
                                    <Card.Content>
                                        <Text variant="headlineSmall" style={styles.statNumber}>
                                            {overview.totalItemsWorn}
                                        </Text>
                                        <Text variant="bodyMedium">{t('statistics.totalWears')}</Text>
                                    </Card.Content>
                                </Card>

                                <Card style={styles.statCard}>
                                    <Card.Content>
                                        <Text variant="headlineSmall" style={styles.statNumber}>
                                            {overview.averageItemsPerOutfit.toFixed(1)}
                                        </Text>
                                        <Text variant="bodyMedium">{t('statistics.averagePerOutfit')}</Text>
                                    </Card.Content>
                                </Card>
                            </View>
                        )}

                        {/* Category Stats */}
                        <Text variant="titleLarge" style={styles.sectionTitle}>
                            {t('statistics.byCategory')}
                        </Text>
                        {categoryStats.map((stat) => (
                            <Card key={stat.category} style={styles.categoryCard}>
                                <Card.Content>
                                    <View style={styles.categoryRow}>
                                        <Text variant="titleMedium">
                                            {t(`wardrobe.categories.${stat.category}`)}
                                        </Text>
                                        <View style={styles.categoryStats}>
                                            <Text variant="bodyMedium">
                                                {stat.totalClothes} items | {stat.timesWorn} {t('statistics.times')}
                                            </Text>
                                        </View>
                                    </View>
                                </Card.Content>
                            </Card>
                        ))}

                        {/* Most Worn */}
                        <Text variant="titleLarge" style={styles.sectionTitle}>
                            {t('statistics.mostWorn')}
                        </Text>
                        {mostWorn.length > 0 ? (
                            mostWorn.map((item) => (
                                <Card key={item.id} style={styles.clothesCard}>
                                    <Card.Content>
                                        <View style={styles.clothesRow}>
                                            {item.imageUrl ? (
                                                <Image
                                                    source={{ uri: `http://localhost:3000${item.imageUrl}` }}
                                                    style={styles.clothesThumb}
                                                />
                                            ) : (
                                                <View style={[styles.clothesThumb, styles.placeholderThumb]}>
                                                    <Text>{item.name.substring(0, 2)}</Text>
                                                </View>
                                            )}
                                            <View style={styles.clothesInfo}>
                                                <Text variant="titleMedium">{item.name}</Text>
                                                <Text variant="bodySmall">
                                                    {t(`wardrobe.categories.${item.category}`)}
                                                </Text>
                                            </View>
                                            <View style={styles.wearCount}>
                                                <Text variant="headlineSmall" style={styles.wearNumber}>
                                                    {item.wearCount}
                                                </Text>
                                                <Text variant="bodySmall">{t('statistics.times')}</Text>
                                            </View>
                                        </View>
                                    </Card.Content>
                                </Card>
                            ))
                        ) : (
                            <Text style={styles.emptyText}>No data available</Text>
                        )}

                        {/* Least Worn */}
                        <Text variant="titleLarge" style={styles.sectionTitle}>
                            {t('statistics.leastWorn')}
                        </Text>
                        {leastWorn.length > 0 ? (
                            leastWorn.map((item) => (
                                <Card key={item.id} style={styles.clothesCard}>
                                    <Card.Content>
                                        <View style={styles.clothesRow}>
                                            {item.imageUrl ? (
                                                <Image
                                                    source={{ uri: `http://localhost:3000${item.imageUrl}` }}
                                                    style={styles.clothesThumb}
                                                />
                                            ) : (
                                                <View style={[styles.clothesThumb, styles.placeholderThumb]}>
                                                    <Text>{item.name.substring(0, 2)}</Text>
                                                </View>
                                            )}
                                            <View style={styles.clothesInfo}>
                                                <Text variant="titleMedium">{item.name}</Text>
                                                <Text variant="bodySmall">
                                                    {t(`wardrobe.categories.${item.category}`)}
                                                </Text>
                                            </View>
                                            <View style={styles.wearCount}>
                                                <Text variant="headlineSmall" style={styles.wearNumber}>
                                                    {item.wearCount}
                                                </Text>
                                                <Text variant="bodySmall">{t('statistics.times')}</Text>
                                            </View>
                                        </View>
                                    </Card.Content>
                                </Card>
                            ))
                        ) : (
                            <Text style={styles.emptyText}>No data available</Text>
                        )}
                    </>
                )}
            </View>
        </ScrollView>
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
    content: {
        padding: 16
    },
    periodSelector: {
        marginBottom: 20
    },
    centerContainer: {
        paddingVertical: 40,
        alignItems: 'center'
    },
    overviewGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 24
    },
    statCard: {
        width: '48%'
    },
    statNumber: {
        fontWeight: 'bold',
        color: '#6200ee',
        marginBottom: 4
    },
    sectionTitle: {
        fontWeight: 'bold',
        marginTop: 12,
        marginBottom: 12
    },
    categoryCard: {
        marginBottom: 8
    },
    categoryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    categoryStats: {
        alignItems: 'flex-end'
    },
    clothesCard: {
        marginBottom: 8
    },
    clothesRow: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    clothesThumb: {
        width: 60,
        height: 60,
        borderRadius: 8,
        backgroundColor: '#e0e0e0',
        marginRight: 12
    },
    placeholderThumb: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    clothesInfo: {
        flex: 1
    },
    wearCount: {
        alignItems: 'center'
    },
    wearNumber: {
        fontWeight: 'bold',
        color: '#6200ee'
    },
    emptyText: {
        textAlign: 'center',
        color: '#666',
        marginVertical: 20
    }
});

export default StatisticsScreen;
