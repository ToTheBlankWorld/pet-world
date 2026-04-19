import { useState, useEffect, useCallback } from 'react';
import { Vaccination, ApiResponse } from '../types';
import vaccinationService from '../services/vaccinationService';

interface UseVaccinationsState {
  vaccinations: Vaccination[];
  upcomingVaccinations: Vaccination[];
  isLoading: boolean;
  error: string | null;
}

interface UseVaccinationsActions {
  fetchVaccinations: (petId: string) => Promise<void>;
  fetchUpcomingVaccinations: (userId: string) => Promise<void>;
  addVaccination: (userId: string, petId: string, data: any) => Promise<void>;
  updateVaccination: (vaccinationId: string, data: any) => Promise<void>;
  deleteVaccination: (vaccinationId: string) => Promise<void>;
  clearError: () => void;
  refetch: (petId?: string, userId?: string) => Promise<void>;
}

export const useVaccinations = (): UseVaccinationsState & UseVaccinationsActions => {
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [upcomingVaccinations, setUpcomingVaccinations] = useState<Vaccination[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const fetchVaccinations = useCallback(async (petId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await vaccinationService.getPetVaccinations(petId);
      if (response.success && response.data) {
        setVaccinations(response.data);
      } else {
        setError(response.error || 'Failed to fetch vaccinations');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch vaccinations');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchUpcomingVaccinations = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await vaccinationService.getUpcomingVaccinations(userId);
      if (response.success && response.data) {
        setUpcomingVaccinations(response.data);
      } else {
        setError(response.error || 'Failed to fetch upcoming vaccinations');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch upcoming vaccinations');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addVaccination = useCallback(
    async (userId: string, petId: string, data: any) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await vaccinationService.createVaccination(userId, petId, data);
        if (response.success && response.data) {
          setVaccinations([response.data, ...vaccinations]);
        } else {
          setError(response.error || 'Failed to add vaccination');
          throw new Error(response.error || 'Failed to add vaccination');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to add vaccination');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [vaccinations]
  );

  const updateVaccination = useCallback(
    async (vaccinationId: string, data: any) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await vaccinationService.updateVaccination(vaccinationId, data);
        if (response.success && response.data) {
          setVaccinations(
            vaccinations.map((vac) =>
              vac.id === vaccinationId ? response.data : vac
            )
          );
        } else {
          setError(response.error || 'Failed to update vaccination');
          throw new Error(response.error || 'Failed to update vaccination');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to update vaccination');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [vaccinations]
  );

  const deleteVaccination = useCallback(
    async (vaccinationId: string) => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await vaccinationService.deleteVaccination(vaccinationId);
        if (response.success) {
          setVaccinations(vaccinations.filter((vac) => vac.id !== vaccinationId));
        } else {
          setError(response.error || 'Failed to delete vaccination');
          throw new Error(response.error || 'Failed to delete vaccination');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to delete vaccination');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [vaccinations]
  );

  const refetch = useCallback(
    async (petId?: string, userId?: string) => {
      if (petId) {
        await fetchVaccinations(petId);
      }
      if (userId) {
        await fetchUpcomingVaccinations(userId);
      }
    },
    [fetchVaccinations, fetchUpcomingVaccinations]
  );

  return {
    vaccinations,
    upcomingVaccinations,
    isLoading,
    error,
    fetchVaccinations,
    fetchUpcomingVaccinations,
    addVaccination,
    updateVaccination,
    deleteVaccination,
    clearError,
    refetch,
  };
};
