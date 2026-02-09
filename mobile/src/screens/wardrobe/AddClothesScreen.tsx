import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Alert,
    Platform
} from 'react-native';
import {
    TextInput,
    Button,
    Text,
    SegmentedButtons,
    Chip
} from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { clothesApi, tagsApi, ClothesCategory } from '../../api/clothes';
import DateTimePicker from '@react-native-community/datetimepicker';

const CATEGORIES: ClothesCategory[] = ['TOP', 'BOTTOM', 'OUTERWEAR', 'SHOES', 'BAG'];

const AddClothesScreen = ({ navigation, route }: any) => {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const clothesId = route.params?.clothesId;
    const isEditing = !!clothesId;

    const [name, setName] = useState('');
    const [category, setCategory] = useState<ClothesCategory>('TOP');
    const [price, setPrice] = useState('');
    const [purchaseDate, setPurchaseDate] = useState<Date | undefined>();
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [imageUri, setImageUri] = useState<string | undefined>();
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');

    const { data: existingTags = [] } = useQuery({
        queryKey: ['tags'],
        queryFn: tagsApi.getAll
    });

    const createMutation = useMutation({
        mutationFn: clothesApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clothes'] });
            navigation.goBack();
        },
        onError: (error: any) => {
            Alert.alert(t('common.error'), error.response?.data?.error || 'Failed to create clothes');
        }
    });

    const handlePickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please grant camera roll permissions');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.8
        });

        if (!result.canceled && result.assets[0]) {
            setImageUri(result.assets[0].uri);
        }
    };

    const handleTakePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please grant camera permissions');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [3, 4],
            quality: 0.8
        });

        if (!result.canceled && result.assets[0]) {
            setImageUri(result.assets[0].uri);
        }
    };

    const handleAddTag = () => {
        if (tagInput.trim() && !tags.includes(tagInput.trim())) {
            setTags([...tags, tagInput.trim()]);
            setTagInput('');
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setTags(tags.filter((tag) => tag !== tagToRemove));
    };

    const handleSubmit = () => {
        if (!name || !category) {
            Alert.alert(t('common.error'), 'Please fill in required fields');
            return;
        }

        const data = {
            name,
            category,
            price: price ? parseFloat(price) : undefined,
            purchaseDate: purchaseDate?.toISOString(),
            tags,
            imageUri
        };

        createMutation.mutate(data);
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                {/* Image Selection */}
                <View style={styles.imageSection}>
                    {imageUri ? (
                        <TouchableOpacity onPress={handlePickImage}>
                            <Image source={{ uri: imageUri }} style={styles.image} />
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.imagePlaceholder}>
                            <Text>{t('wardrobe.selectImage')}</Text>
                        </View>
                    )}

                    <View style={styles.imageButtons}>
                        <Button mode="outlined" onPress={handleTakePhoto} style={styles.imageButton}>
                            {t('wardrobe.takePhoto')}
                        </Button>
                        <Button mode="outlined" onPress={handlePickImage} style={styles.imageButton}>
                            {t('wardrobe.chooseFromLibrary')}
                        </Button>
                    </View>
                </View>

                {/* Name */}
                <TextInput
                    label={t('wardrobe.name') + ' *'}
                    value={name}
                    onChangeText={setName}
                    mode="outlined"
                    style={styles.input}
                />

                {/* Category */}
                <Text variant="labelLarge" style={styles.label}>
                    {t('wardrobe.category')} *
                </Text>
                <SegmentedButtons
                    value={category}
                    onValueChange={(value) => setCategory(value as ClothesCategory)}
                    buttons={CATEGORIES.map((cat) => ({
                        value: cat,
                        label: t(`wardrobe.categories.${cat}`)
                    }))}
                    style={styles.segmented}
                />

                {/* Price */}
                <TextInput
                    label={t('wardrobe.price')}
                    value={price}
                    onChangeText={setPrice}
                    mode="outlined"
                    keyboardType="decimal-pad"
                    left={<TextInput.Affix text="₺" />}
                    style={styles.input}
                />

                {/* Purchase Date */}
                <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                    <TextInput
                        label={t('wardrobe.purchaseDate')}
                        value={purchaseDate ? purchaseDate.toLocaleDateString() : ''}
                        mode="outlined"
                        editable={false}
                        right={<TextInput.Icon icon="calendar" />}
                        style={styles.input}
                    />
                </TouchableOpacity>

                {showDatePicker && (
                    <DateTimePicker
                        value={purchaseDate || new Date()}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(event, selectedDate) => {
                            setShowDatePicker(Platform.OS === 'ios');
                            if (selectedDate) {
                                setPurchaseDate(selectedDate);
                            }
                        }}
                    />
                )}

                {/* Tags */}
                <Text variant="labelLarge" style={styles.label}>
                    {t('wardrobe.tags')}
                </Text>
                <View style={styles.tagsContainer}>
                    {tags.map((tag) => (
                        <Chip
                            key={tag}
                            onClose={() => handleRemoveTag(tag)}
                            style={styles.tagChip}
                        >
                            {tag}
                        </Chip>
                    ))}
                </View>

                <View style={styles.tagInputRow}>
                    <TextInput
                        value={tagInput}
                        onChangeText={setTagInput}
                        mode="outlined"
                        placeholder={t('wardrobe.addTag')}
                        style={styles.tagInput}
                        onSubmitEditing={handleAddTag}
                    />
                    <Button mode="contained" onPress={handleAddTag} style={styles.addTagButton}>
                        {t('common.add')}
                    </Button>
                </View>

                {/* Existing tags as suggestions */}
                {existingTags.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestions}>
                        {existingTags
                            .filter((tag) => !tags.includes(tag.name))
                            .map((tag) => (
                                <Chip
                                    key={tag.id}
                                    onPress={() => setTags([...tags, tag.name])}
                                    style={styles.suggestionChip}
                                >
                                    {tag.name}
                                </Chip>
                            ))}
                    </ScrollView>
                )}

                {/* Submit Button */}
                <Button
                    mode="contained"
                    onPress={handleSubmit}
                    loading={createMutation.isPending}
                    disabled={createMutation.isPending}
                    style={styles.submitButton}
                >
                    {t('common.save')}
                </Button>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff'
    },
    content: {
        padding: 16
    },
    imageSection: {
        marginBottom: 20
    },
    image: {
        width: '100%',
        height: 300,
        borderRadius: 8,
        backgroundColor: '#e0e0e0'
    },
    imagePlaceholder: {
        width: '100%',
        height: 300,
        borderRadius: 8,
        backgroundColor: '#e0e0e0',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderStyle: 'dashed'
    },
    imageButtons: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 10
    },
    imageButton: {
        flex: 1
    },
    input: {
        marginBottom: 15
    },
    label: {
        marginBottom: 8,
        marginTop: 5
    },
    segmented: {
        marginBottom: 15
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 10
    },
    tagChip: {
        marginBottom: 5
    },
    tagInputRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10
    },
    tagInput: {
        flex: 1
    },
    addTagButton: {
        justifyContent: 'center'
    },
    suggestions: {
        marginBottom: 15
    },
    suggestionChip: {
        marginRight: 8
    },
    submitButton: {
        marginTop: 10,
        paddingVertical: 6
    }
});

export default AddClothesScreen;
