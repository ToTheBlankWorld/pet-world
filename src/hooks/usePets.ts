import { useState, useCallback, useEffect } from 'react';
import { Pet, ApiResponse } from '../types';
import petService from '../services/petService';
import { useAuth } from '../context/AuthContext';

interface UsePetsReturn {
  pets: Pet[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  addPet: (petData: Omit<Pet, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<Pet>;
  updatePet: (petId: string, updates: Partial<Pet>) => Promise<void>;
  deletePet: (petId: string) => Promise<void>;
  uploadPetPhoto: (petId: string, photoUri: string) => Promise<string>;
  searchPets: (searchTerm: string) => Promise<Pet[]>;
  getPetsByType: (petType: string) => Promise<Pet[]>;
}

export const usePets = (): UsePetsReturn => {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all pets
  const fetchPets = useCallback(async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      setError(null);
      const response = await petService.getUserPets(user.id);

      if (response.success && response.data) {
        setPets(response.data);
      } else {
        setError(response.error || 'Failed to fetch pets');
      }
    } catch (err: any) {
      setError(err.message || 'Error fetching pets');
      console.error('Error fetching pets:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Initial fetch on mount and when user changes
  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  // Refetch function
  const refetch = useCallback(async () => {
    await fetchPets();
  }, [fetchPets]);

  // Add new pet
  const addPet = useCallback(
    async (petData: Omit<Pet, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
      if (!user?.id) throw new Error('User not authenticated');

      try {
        setError(null);
        const response = await petService.createPet(user.id, petData);

        if (response.success && response.data) {
          setPets((prev) => [response.data!, ...prev]);
          return response.data;
        } else {
          throw new Error(response.error || 'Failed to add pet');
        }
      } catch (err: any) {
        const errorMessage = err.message || 'Error adding pet';
        setError(errorMessage);
        throw err;
      }
    },
    [user?.id]
  );

  // Update pet
  const updatePet = useCallback(
    async (petId: string, updates: Partial<Pet>) => {
      try {
        setError(null);
        const response = await petService.updatePet(petId, updates);

        if (response.success && response.data) {
          setPets((prev) =>
            prev.map((pet) => (pet.id === petId ? response.data! : pet))
          );
        } else {
          throw new Error(response.error || 'Failed to update pet');
        }
      } catch (err: any) {
        const errorMessage = err.message || 'Error updating pet';
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  // Delete pet
  const deletePet = useCallback(async (petId: string) => {
    try {
      setError(null);
      const response = await petService.deletePet(petId);

      if (response.success) {
        setPets((prev) => prev.filter((pet) => pet.id !== petId));
      } else {
        throw new Error(response.error || 'Failed to delete pet');
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Error deleting pet';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Upload pet photo
  const uploadPetPhoto = useCallback(
    async (petId: string, photoUri: string) => {
      try {
        setError(null);
        const response = await petService.uploadPetPhoto(petId, photoUri);

        if (response.success && response.data) {
          // Update pet with new photo URL
          await updatePet(petId, { photoUrl: response.data });
          return response.data;
        } else {
          throw new Error(response.error || 'Failed to upload photo');
        }
      } catch (err: any) {
        const errorMessage = err.message || 'Error uploading photo';
        setError(errorMessage);
        throw err;
      }
    },
    [updatePet]
  );

  // Search pets
  const searchPets = useCallback(
    async (searchTerm: string) => {
      if (!user?.id) return [];

      try {
        setError(null);
        const response = await petService.searchPets(user.id, searchTerm);

        if (response.success && response.data) {
          return response.data;
        } else {
          throw new Error(response.error || 'Failed to search pets');
        }
      } catch (err: any) {
        const errorMessage = err.message || 'Error searching pets';
        setError(errorMessage);
        throw err;
      }
    },
    [user?.id]
  );

  // Get pets by type
  const getPetsByType = useCallback(
    async (petType: string) => {
      if (!user?.id) return [];

      try {
        setError(null);
        const response = await petService.getPetsByType(user.id, petType);

        if (response.success && response.data) {
          return response.data;
        } else {
          throw new Error(response.error || 'Failed to fetch pets by type');
        }
      } catch (err: any) {
        const errorMessage = err.message || 'Error fetching pets by type';
        setError(errorMessage);
        throw err;
      }
    },
    [user?.id]
  );

  return {
    pets,
    isLoading,
    error,
    refetch,
    addPet,
    updatePet,
    deletePet,
    uploadPetPhoto,
    searchPets,
    getPetsByType,
  };
};

export default usePets;
