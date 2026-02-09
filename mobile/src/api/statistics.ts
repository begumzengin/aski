import apiClient from './client';
import { Clothes, ClothesCategory } from './clothes';

export type Period = 'daily' | 'monthly' | 'yearly' | 'all-time';

interface OverviewStats {
    totalClothes: number;
    totalOutfits: number;
    totalItemsWorn: number;
    averageItemsPerOutfit: number;
    period: string;
    startDate: string;
    endDate: string;
}

interface CategoryStats {
    category: ClothesCategory;
    totalClothes: number;
    timesWorn: number;
}

interface ClothesWithWearCount extends Clothes {
    wearCount: number;
}

export const statisticsApi = {
    getOverview: async (
        period: Period = 'all-time',
        startDate?: string,
        endDate?: string
    ): Promise<OverviewStats> => {
        const params: any = { period };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;

        const response = await apiClient.get<OverviewStats>('/statistics/overview', { params });
        return response.data;
    },

    getByCategory: async (period: Period = 'all-time'): Promise<CategoryStats[]> => {
        const response = await apiClient.get<CategoryStats[]>('/statistics/by-category', {
            params: { period }
        });
        return response.data;
    },

    getMostWorn: async (
        period: Period = 'all-time',
        category?: ClothesCategory,
        limit: number = 10
    ): Promise<ClothesWithWearCount[]> => {
        const params: any = { period, limit };
        if (category) params.category = category;

        const response = await apiClient.get<ClothesWithWearCount[]>('/statistics/most-worn', {
            params
        });
        return response.data;
    },

    getLeastWorn: async (
        period: Period = 'all-time',
        category?: ClothesCategory,
        limit: number = 10
    ): Promise<ClothesWithWearCount[]> => {
        const params: any = { period, limit };
        if (category) params.category = category;

        const response = await apiClient.get<ClothesWithWearCount[]>('/statistics/least-worn', {
            params
        });
        return response.data;
    }
};
