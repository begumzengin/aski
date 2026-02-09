import React, { useState } from 'react';
import { View, FlatList, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { FAB, Chip, Text, Searchbar, ActivityIndicator } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { clothesApi, ClothesCategory, Clothes } from '../../api/clothes';
import { useAuthStore } from '../../store/authStore';

const CATEGORIES: ClothesCategory[] = ['TOP', 'BOTTOM', 'OUTERWEAR', 'SHOES', 'BAG'];

const WardrobeScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const clearAuth = useAuthStore((state) => state.clearAuth);
    const [selectedCategory, setSelectedCategory] = useState<ClothesCategory | undefined>();
    const [searchQuery, setSearchQuery] = useState('');

    const { data: clothes = [], isLoading, refetch } = useQuery({
        queryKey: ['clothes', selectedCategory],
        queryFn: () => clothesApi.getAll(selectedCategory)
    });

    const filteredClothes = clothes.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderClothesItem = ({ item }: { item: Clothes }) => (
        <TouchableOpacity
            style={styles.clothesCard}
            onPress={() => navigation.navigate('ClothesDetail', { clothesId: item.id })}
        >
            {item.imageUrl ? (
                <Image
                    source={{ uri: `http://localhost:3000${item.imageUrl}` }}
                    style={styles.clothesImage}
                />
            ) : (
                <View style={[styles.clothesImage, styles.placeholderImage]}>
                    <Text>No Image</Text>
                </View>
            )}
            <View style={styles.clothesInfo}>
                <Text variant="titleMedium" numberOfLines={1}>
                    {item.name}
                </Text>
                <Text variant="bodySmall" style={styles.category}>
                    {t(`wardrobe.categories.${item.category}`)}
                </Text>
                {item.price && (
                    <Text variant="bodySmall">₺{item.price.toFixed(2)}</Text>
                )}
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Text variant="headlineMedium" style={styles.title}>
                        {t('wardrobe.title')}
                    </Text>
                    <TouchableOpacity onPress={() => clearAuth()}>
                        <Text style={styles.logoutButton}>{t('auth.logout')}</Text>
                    </TouchableOpacity>
                </View>

                <Searchbar
                    placeholder={t('common.search')}
                    onChangeText={setSearchQuery}
                    value={searchQuery}
                    style={styles.searchBar}
                />

                <View style={styles.categoryChips}>
                    <Chip
                        selected={!selectedCategory}
                        onPress={() => setSelectedCategory(undefined)}
                        style={styles.chip}
                    >
                        {t('common.all')}
                    </Chip>
                    {CATEGORIES.map((category) => (
                        <Chip
                            key={category}
                            selected={selectedCategory === category}
                            onPress={() => setSelectedCategory(category)}
                            style={styles.chip}
                        >
                            {t(`wardrobe.categories.${category}`)}
                        </Chip>
                    ))}
                </View>
            </View>

            {isLoading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" />
                </View>
            ) : filteredClothes.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Text>{t('wardrobe.addClothes')}</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredClothes}
                    renderItem={renderClothesItem}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.listContent}
                    onRefresh={refetch}
                    refreshing={isLoading}
                />
            )}

            <FAB
                icon="plus"
                style={styles.fab}
                onPress={() => navigation.navigate('AddClothes')}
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
        paddingBottom: 10,
        elevation: 2
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10
    },
    title: {
        fontWeight: 'bold'
    },
    logoutButton: {
        color: '#6200ee',
        fontSize: 14
    },
    searchBar: {
        marginBottom: 10
    },
    categoryChips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },
    chip: {
        marginBottom: 5
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    listContent: {
        padding: 8
    },
    clothesCard: {
        flex: 1,
        margin: 8,
        backgroundColor: '#fff',
        borderRadius: 8,
        overflow: 'hidden',
        elevation: 2
    },
    clothesImage: {
        width: '100%',
        height: 150,
        backgroundColor: '#e0e0e0'
    },
    placeholderImage: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    clothesInfo: {
        padding: 12
    },
    category: {
        color: '#666',
        marginTop: 4
    },
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        backgroundColor: '#6200ee'
    }
});

export default WardrobeScreen;
