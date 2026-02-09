import apiClient from './client';

export type ClothesCategory = 'TOP' | 'BOTTOM' | 'OUTERWEAR' | 'SHOES' | 'BAG';

export interface Tag {
    id: string;
    name: string;
}

export interface Clothes {
    id: string;
    name: string;
    category: ClothesCategory;
    price?: number;
    purchaseDate?: string;
    imageUrl?: string;
    tags: Tag[];
    createdAt: string;
    updatedAt: string;
}

interface CreateClothesData {
    name: string;
    category: ClothesCategory;
    price?: number;
    purchaseDate?: string;
    tags?: string[];
    imageUri?: string;
}

interface UpdateClothesData {
    name?: string;
    category?: ClothesCategory;
    price?: number;
    purchaseDate?: string;
    tags?: string[];
}

export const clothesApi = {
    getAll: async (category?: ClothesCategory): Promise<Clothes[]> => {
        const params = category ? { category } : {};
        const response = await apiClient.get<Clothes[]>('/clothes', { params });
        return response.data;
    },

    getById: async (id: string): Promise<Clothes> => {
        const response = await apiClient.get<Clothes>(`/clothes/${id}`);
        return response.data;
    },

    create: async (data: CreateClothesData): Promise<Clothes> => {
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('category', data.category);
        if (data.price) formData.append('price', data.price.toString());
        if (data.purchaseDate) formData.append('purchaseDate', data.purchaseDate);
        if (data.tags) formData.append('tags', JSON.stringify(data.tags));

        if (data.imageUri) {
            const filename = data.imageUri.split('/').pop() || 'photo.jpg';
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : 'image/jpeg';

            formData.append('image', {
                uri: data.imageUri,
                name: filename,
                type
            } as any);
        }

        const response = await apiClient.post<Clothes>('/clothes', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    update: async (id: string, data: UpdateClothesData): Promise<Clothes> => {
        const response = await apiClient.put<Clothes>(`/clothes/${id}`, data);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/clothes/${id}`);
    }
};

export const tagsApi = {
    getAll: async (): Promise<Tag[]> => {
        const response = await apiClient.get<Tag[]>('/tags');
        return response.data;
    }
};
