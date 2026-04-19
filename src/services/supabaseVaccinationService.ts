import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Vaccination, ApiResponse } from '../types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL and Anon Key are required');
}

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

class VaccinationService {
  private table = 'vaccinations';

  /**
   * Create a new vaccination record
   */
  async createVaccination(
    userId: string,
    petId: string,
    vaccinationData: Omit<Vaccination, 'id' | 'userId' | 'petId' | 'createdAt' | 'updatedAt'>
  ): Promise<ApiResponse<Vaccination>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .insert([
          {
            ...vaccinationData,
            userId,
            petId,
            dateAdministered: vaccinationData.dateAdministered?.toISOString(),
            nextDueDate: vaccinationData.nextDueDate?.toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to create vaccination',
        };
      }

      return {
        success: true,
        data: this.formatVaccinationData(data),
        message: 'Vaccination recorded successfully',
      };
    } catch (error: any) {
      console.error('Error creating vaccination:', error);
      return {
        success: false,
        error: error.message || 'Failed to record vaccination',
      };
    }
  }

  /**
   * Get vaccination by ID
   */
  async getVaccinationById(vaccinationId: string): Promise<ApiResponse<Vaccination>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('id', vaccinationId)
        .single();

      if (error || !data) {
        return {
          success: false,
          error: error?.message || 'Vaccination not found',
        };
      }

      return {
        success: true,
        data: this.formatVaccinationData(data),
        message: 'Vaccination fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching vaccination:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch vaccination',
      };
    }
  }

  /**
   * Get all vaccinations for a pet
   */
  async getPetVaccinations(petId: string): Promise<ApiResponse<Vaccination[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('petId', petId)
        .order('dateAdministered', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch vaccinations',
        };
      }

      const vaccinations = (data || []).map((vac) => this.formatVaccinationData(vac));

      return {
        success: true,
        data: vaccinations,
        message: 'Vaccinations fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching pet vaccinations:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch vaccinations',
      };
    }
  }

  /**
   * Get all vaccinations for a user
   */
  async getUserVaccinations(userId: string): Promise<ApiResponse<Vaccination[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .order('dateAdministered', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch vaccinations',
        };
      }

      const vaccinations = (data || []).map((vac) => this.formatVaccinationData(vac));

      return {
        success: true,
        data: vaccinations,
        message: 'Vaccinations fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching user vaccinations:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch vaccinations',
      };
    }
  }

  /**
   * Get upcoming vaccinations for a user
   */
  async getUpcomingVaccinations(userId: string): Promise<ApiResponse<Vaccination[]>> {
    try {
      const now = new Date().toISOString();

      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .gt('nextDueDate', now)
        .order('nextDueDate', { ascending: true });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch upcoming vaccinations',
        };
      }

      const vaccinations = (data || []).map((vac) => this.formatVaccinationData(vac));

      return {
        success: true,
        data: vaccinations,
        message: 'Upcoming vaccinations fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching upcoming vaccinations:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch upcoming vaccinations',
      };
    }
  }

  /**
   * Update vaccination record
   */
  async updateVaccination(
    vaccinationId: string,
    updates: Partial<Omit<Vaccination, 'id' | 'userId' | 'petId' | 'createdAt'>>
  ): Promise<ApiResponse<Vaccination>> {
    try {
      const updateData: any = {
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      if (updates.dateAdministered) {
        updateData.dateAdministered = updates.dateAdministered.toISOString();
      }

      if (updates.nextDueDate) {
        updateData.nextDueDate = updates.nextDueDate.toISOString();
      }

      const { data, error } = await supabase
        .from(this.table)
        .update(updateData)
        .eq('id', vaccinationId)
        .select()
        .single();

      if (error || !data) {
        return {
          success: false,
          error: error?.message || 'Vaccination not found after update',
        };
      }

      return {
        success: true,
        data: this.formatVaccinationData(data),
        message: 'Vaccination updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating vaccination:', error);
      return {
        success: false,
        error: error.message || 'Failed to update vaccination',
      };
    }
  }

  /**
   * Delete vaccination record
   */
  async deleteVaccination(vaccinationId: string): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase
        .from(this.table)
        .delete()
        .eq('id', vaccinationId);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to delete vaccination',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Vaccination deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting vaccination:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete vaccination',
      };
    }
  }

  /**
   * Search vaccinations by type
   */
  async searchVaccinationsByType(
    userId: string,
    vaccineType: string
  ): Promise<ApiResponse<Vaccination[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .ilike('vaccineType', `%${vaccineType}%`)
        .order('dateAdministered', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to search vaccinations',
        };
      }

      const vaccinations = (data || []).map((vac) => this.formatVaccinationData(vac));

      return {
        success: true,
        data: vaccinations,
        message: 'Vaccinations found',
      };
    } catch (error: any) {
      console.error('Error searching vaccinations:', error);
      return {
        success: false,
        error: error.message || 'Failed to search vaccinations',
      };
    }
  }

  /**
   * Get overdue vaccinations
   */
  async getOverdueVaccinations(userId: string): Promise<ApiResponse<Vaccination[]>> {
    try {
      const now = new Date().toISOString();

      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .lt('nextDueDate', now)
        .order('nextDueDate', { ascending: true });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch overdue vaccinations',
        };
      }

      const vaccinations = (data || []).map((vac) => this.formatVaccinationData(vac));

      return {
        success: true,
        data: vaccinations,
        message: 'Overdue vaccinations fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching overdue vaccinations:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch overdue vaccinations',
      };
    }
  }

  /**
   * Get vaccination count for a pet
   */
  async getVaccinationCount(petId: string): Promise<ApiResponse<number>> {
    try {
      const { count, error } = await supabase
        .from(this.table)
        .select('*', { count: 'exact', head: true })
        .eq('petId', petId);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to get vaccination count',
        };
      }

      return {
        success: true,
        data: count || 0,
        message: 'Vaccination count fetched successfully',
      };
    } catch (error: any) {
      console.error('Error getting vaccination count:', error);
      return {
        success: false,
        error: error.message || 'Failed to get vaccination count',
      };
    }
  }

  /**
   * Batch delete vaccinations
   */
  async deleteVaccinations(vaccinationIds: string[]): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase
        .from(this.table)
        .delete()
        .in('id', vaccinationIds);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to delete vaccinations',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Vaccinations deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting vaccinations:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete vaccinations',
      };
    }
  }

  /**
   * Format vaccination data from Supabase
   */
  private formatVaccinationData(data: any): Vaccination {
    return {
      id: data.id,
      petId: data.petId,
      userId: data.userId,
      vaccineType: data.vaccineType,
      veterinarian: data.veterinarian,
      clinic: data.clinic,
      dateAdministered: data.dateAdministered ? new Date(data.dateAdministered) : new Date(),
      nextDueDate: data.nextDueDate ? new Date(data.nextDueDate) : undefined,
      notes: data.notes,
      certificateUrl: data.certificateUrl,
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
    };
  }
}

export default new VaccinationService();
