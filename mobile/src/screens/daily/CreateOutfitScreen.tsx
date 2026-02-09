import React, { useState, Platform } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Alert
} from 'react-native';
import { Text, Button, Checkbox, Chip } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { clothesApi, Clothes, ClothesCategory } from '../../api/clothes';
import { outfitsApi } from '../../api/outfits';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';

const CATEGORIES: ClothesCategory[] = ['TOP', 'BOTTOM', 'OUTERWEAR', 'SHOES', 'BAG'];

const CreateOutfitScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const queryClient = useQueryClient();

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedClothes, setSelectedClothes] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<ClothesCategory | undefined>();

    const { data: clothes = [] } = useQuery({
        queryKey: ['clothes', selectedCategory],
        queryFn: () => clothesApi.getAll(selectedCategory)
    });

    const createMutation = useMutation({
        mutationFn: outfitsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['outfits'] });
            navigation.goBack();
        },
        onError: (error: any) => {
            Alert.alert(t('common.error'), 'Failed to create outfit');
        }
    });

    const toggleClothes = (clothesId: string) => {
        if (selectedClothes.includes(clothesId)) {
            setSelectedClothes(selectedClothes.filter((id) => id !== clothesId));
        } else {
            setSelectedClothes([...selectedClothes, clothesId]);
        }
    };

    const handleSubmit = () => {
        if (selectedClothes.length === 0) {
            Alert.alert(t('common.error'), 'Please select at least one clothes item');
            return;
        }

        createMutation.mutate({
            date: format(selectedDate, 'yyyy-MM-dd'),
            clothesIds: selectedClothes
        });
    };

    return (
        <View style={styles.container}>
            <ScrollView>
                <View style={styles.content}>
                    {/* Date Selection */}
                    <TouchableOpacity
                        style={styles.dateSelector}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Text variant="titleMedium">{t('daily.selectDate')}:</Text>
                        <Text variant="bodyLarge" style={styles.dateText}>
                            {format(selectedDate, 'dd MMMM yyyy')}
                        </Text>
                    </TouchableOpacity>

                    {showDatePicker && (
                        <DateTimePicker
                            value={selectedDate}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(event, date) => {
                                setShowDatePicker(Platform.OS === 'ios');
                                if (date) {
                                    setSelectedDate(date);
                                }
                            }}
                        />
                    )}

                    {/* Category Filter */}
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

                    {/* Selected Count */}
                    <Text variant="titleSmall" style={styles.selectedCount}>
                        {selectedClothes.length} {t('daily.selectClothes')}
                    </Text>

                    {/* Clothes Selection */}
                    <View style={styles.clothesGrid}>
                        {clothes.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={styles.clothesItem}
                                onPress={() => toggleClothes(item.id)}
                            >
                                <View
                                    style={[
                                        styles.clothesImageContainer,
                                        selectedClothes.includes(item.id) && styles.selectedItem
                                    ]}
                                >
                                    {item.imageUrl ? (
                                        <Image
                                            source={{ uri: `http://localhost:3000${item.imageUrl}` }}
                                            style={styles.clothesImage}
                                        />
                                    ) : (
                                        <View style={[styles.clothesImage, styles.placeholderImage]}>
                                            <Text>{item.name.substring(0, 2)}</Text>
                                        </View>
                                    )}
                                    {selectedClothes.includes(item.id) && (
                                        <View style={styles.checkmark}>
                                            <Checkbox.Android status="checked" />
                                        </View>
                                    )}
                                </View>
                                <Text variant="bodySmall" numberOfLines={1} style={styles.clothesName}>
                                    {item.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* Submit Button */}
            <View style={styles.submitContainer}>
                <Button
                    mode="contained"
                    onPress={handleSubmit}
                    loading={createMutation.isPending}
                    disabled={createMutation.isPending || selectedClothes.length === 0}
                    style={styles.submitButton}
                >
                    {t('common.save')}
                </Button>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    content: {
        padding: 16,
        paddingBottom: 100
    },
    dateSelector: {
        padding: 16,
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        marginBottom: 20
    },
    dateText: {
        marginTop: 8,
        fontWeight: 'bold'
    },
    categoryChips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 20
    },
    chip: {
        marginBottom: 5
    },
    selectedCount: {
        marginBottom: 16,
        color: '#666'
    },
    clothesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12
    },
    clothesItem: {
        width: '30%'
    },
    clothesImageContainer: {
        position: 'relative',
        marginBottom: 4,
        borderRadius: 8,
        overflow: 'hidden'
    },
    selectedItem: {
        borderWidth: 3,
        borderColor: '#6200ee'
    },
    clothesImage: {
        width: '100%',
        aspectRatio: 3 / 4,
        backgroundColor: '#e0e0e0'
    },
    placeholderImage: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    checkmark: {
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: '#fff',
        borderRadius: 12
    },
    clothesName: {
        textAlign: 'center'
    },
    submitContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0'
    },
    submitButton: {
        paddingVertical: 6
    }
});

export default CreateOutfitScreen;
