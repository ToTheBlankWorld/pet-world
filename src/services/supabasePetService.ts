import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Pet, ApiResponse } from '../types';

// Initialize Supabase Client
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL and Anon Key are required');
}

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

class PetService {
  private table = 'pets';
  private storageFolder = 'pet-photos';

  /**
   * Create a new pet
   */
  async createPet(
    userId: string,
    petData: Omit<Pet, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<ApiResponse<Pet>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .insert([
          {
            ...petData,
            userId,
            dateOfBirth: petData.dateOfBirth?.toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to create pet',
        };
      }

      return {
        success: true,
        data: this.formatPetData(data),
        message: 'Pet created successfully',
      };
    } catch (error: any) {
      console.error('Error creating pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to create pet',
      };
    }
  }

  /**
   * Get pet by ID
   */
  async getPetById(petId: string): Promise<ApiResponse<Pet>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('id', petId)
        .single();

      if (error || !data) {
        return {
          success: false,
          error: error?.message || 'Pet not found',
        };
      }

      return {
        success: true,
        data: this.formatPetData(data),
        message: 'Pet fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch pet',
      };
    }
  }

  /**
   * Get all pets for a user
   */
  async getUserPets(userId: string): Promise<ApiResponse<Pet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .order('createdAt', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch pets',
        };
      }

      const pets = (data || []).map((pet) => this.formatPetData(pet));

      return {
        success: true,
        data: pets,
        message: 'Pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching user pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch pets',
      };
    }
  }

  /**
   * Update pet information
   */
  async updatePet(
    petId: string,
    updates: Partial<Omit<Pet, 'id' | 'userId' | 'createdAt'>>
  ): Promise<ApiResponse<Pet>> {
    try {
      const updateData: any = {
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      if (updates.dateOfBirth) {
        updateData.dateOfBirth = updates.dateOfBirth.toISOString();
      }

      const { data, error } = await supabase
        .from(this.table)
        .update(updateData)
        .eq('id', petId)
        .select()
        .single();

      if (error || !data) {
        return {
          success: false,
          error: error?.message || 'Pet not found after update',
        };
      }

      return {
        success: true,
        data: this.formatPetData(data),
        message: 'Pet updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to update pet',
      };
    }
  }

  /**
   * Delete a pet
   */
  async deletePet(petId: string): Promise<ApiResponse<null>> {
    try {
      // First get the pet to retrieve photo URL
      const { data: petData, error: fetchError } = await supabase
        .from(this.table)
        .select('photoUrl')
        .eq('id', petId)
        .single();

      if (fetchError) {
        return {
          success: false,
          error: 'Pet not found',
        };
      }

      // Delete photo from storage if it exists
      if (petData?.photoUrl) {
        try {
          const fileName = petData.photoUrl.split('/').pop();
          if (fileName) {
            await supabase.storage
              .from(this.storageFolder)
              .remove([fileName]);
          }
        } catch (error) {
          console.warn('Error deleting pet photo:', error);
        }
      }

      // Delete the pet document
      const { error: deleteError } = await supabase
        .from(this.table)
        .delete()
        .eq('id', petId);

      if (deleteError) {
        return {
          success: false,
          error: deleteError.message || 'Failed to delete pet',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Pet deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete pet',
      };
    }
  }

  /**
   * Upload pet photo
   */
  async uploadPetPhoto(
    petId: string,
    photoUri: string
  ): Promise<ApiResponse<string>> {
    try {
      const fileName = `${petId}_${Date.now()}.jpg`;

      // Convert URI to blob
      const response = await fetch(photoUri);
      const blob = await response.blob();

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from(this.storageFolder)
        .upload(fileName, blob, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to upload photo',
        };
      }

      // Get public URL
      const { data: publicData } = supabase.storage
        .from(this.storageFolder)
        .getPublicUrl(fileName);

      const downloadUrl = publicData?.publicUrl;

      if (!downloadUrl) {
        return {
          success: false,
          error: 'Failed to get download URL',
        };
      }

      return {
        success: true,
        data: downloadUrl,
        message: 'Photo uploaded successfully',
      };
    } catch (error: any) {
      console.error('Error uploading pet photo:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload photo',
      };
    }
  }

  /**
   * Update pet photo
   */
  async updatePetPhoto(
    petId: string,
    photoUri: string
  ): Promise<ApiResponse<string>> {
    try {
      // Get current pet to delete old photo
      const { data: petData } = await supabase
        .from(this.table)
        .select('photoUrl')
        .eq('id', petId)
        .single();

      if (petData?.photoUrl) {
        try {
          const oldFileName = petData.photoUrl.split('/').pop();
          if (oldFileName) {
            await supabase.storage
              .from(this.storageFolder)
              .remove([oldFileName]);
          }
        } catch (error) {
          console.warn('Error deleting old photo:', error);
        }
      }

      // Upload new photo
      const uploadResult = await this.uploadPetPhoto(petId, photoUri);

      if (uploadResult.success && uploadResult.data) {
        // Update pet document with new photo URL
        await supabase
          .from(this.table)
          .update({
            photoUrl: uploadResult.data,
            updatedAt: new Date().toISOString(),
          })
          .eq('id', petId);
      }

      return uploadResult;
    } catch (error: any) {
      console.error('Error updating pet photo:', error);
      return {
        success: false,
        error: error.message || 'Failed to update photo',
      };
    }
  }

  /**
   * Search pets by name
   */
  async searchPets(
    userId: string,
    searchTerm: string
  ): Promise<ApiResponse<Pet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .or(
          `name.ilike.%${searchTerm}%,breed.ilike.%${searchTerm}%`
        )
        .order('createdAt', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to search pets',
        };
      }

      const pets = (data || []).map((pet) => this.formatPetData(pet));

      return {
        success: true,
        data: pets,
        message: 'Search completed',
      };
    } catch (error: any) {
      console.error('Error searching pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to search pets',
      };
    }
  }

  /**
   * Get pets by type
   */
  async getPetsByType(
    userId: string,
    petType: string
  ): Promise<ApiResponse<Pet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .eq('species', petType)
        .order('createdAt', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch pets',
        };
      }

      const pets = (data || []).map((pet) => this.formatPetData(pet));

      return {
        success: true,
        data: pets,
        message: 'Pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching pets by type:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch pets',
      };
    }
  }

  /**
   * Get pet count for user
   */
  async getPetCount(userId: string): Promise<ApiResponse<number>> {
    try {
      const { count, error } = await supabase
        .from(this.table)
        .select('*', { count: 'exact', head: true })
        .eq('userId', userId);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to get pet count',
        };
      }

      return {
        success: true,
        data: count || 0,
        message: 'Pet count fetched successfully',
      };
    } catch (error: any) {
      console.error('Error getting pet count:', error);
      return {
        success: false,
        error: error.message || 'Failed to get pet count',
      };
    }
  }

  /**
   * Batch delete pets
   */
  async deletePets(petIds: string[]): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase
        .from(this.table)
        .delete()
        .in('id', petIds);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to delete pets',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Pets deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete pets',
      };
    }
  }

  /**
   * Format pet data from Supabase
   */
  private formatPetData(data: any): Pet {
    return {
      id: data.id,
      userId: data.userId,
      name: data.name,
      breed: data.breed,
      species: data.species,
      age: data.age,
      weight: data.weight,
      color: data.color,
      photoUrl: data.photoUrl,
      microchipId: data.microchipId,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : new Date(),
      medicalHistory: data.medicalHistory,
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
    };
  }
}

export default new PetService();
