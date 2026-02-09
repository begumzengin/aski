import apiClient from './client';
import { Clothes } from './clothes';

export interface DailyOutfit {
    id: string;
    date: string;
    items: Clothes[];
    createdAt: string;
    updatedAt: string;
}

interface CreateOutfitData {
    date: string;
    clothesIds: string[];
}

interface UpdateOutfitData {
    clothesIds: string[];
}

export const outfitsApi = {
    getAll: async (startDate?: string, endDate?: string): Promise<DailyOutfit[]> => {
        const params: any = {};
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;

        const response = await apiClient.get<DailyOutfit[]>('/outfits', { params });
        return response.data;
    },

    getById: async (id: string): Promise<DailyOutfit> => {
        const response = await apiClient.get<DailyOutfit>(`/outfits/${id}`);
        return response.data;
    },

    create: async (data: CreateOutfitData): Promise<DailyOutfit> => {
        const response = await apiClient.post<DailyOutfit>('/outfits', data);
        return response.data;
    },

    update: async (id: string, data: UpdateOutfitData): Promise<DailyOutfit> => {
        const response = await apiClient.put<DailyOutfit>(`/outfits/${id}`, data);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/outfits/${id}`);
    }
};
