import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AdoptionPet, ApiResponse } from '../types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL and Anon Key are required');
}

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

class AdoptionService {
  private table = 'adoptions';
  private storageFolder = 'adoption-photos';

  /**
   * Get all available adoption pets
   */
  async getAvailableAdoptionPets(): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('status', 'available')
        .order('createdAt', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch adoption pets',
        };
      }

      const pets = (data || []).map((pet) => this.formatAdoptionData(pet));

      return {
        success: true,
        data: pets,
        message: 'Available adoption pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching available adoption pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch adoption pets',
      };
    }
  }

  /**
   * Get adoption pet by ID
   */
  async getAdoptablePetById(petId: string): Promise<ApiResponse<AdoptionPet>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('id', petId)
        .single();

      if (error || !data) {
        return {
          success: false,
          error: error?.message || 'Adoption pet not found',
        };
      }

      return {
        success: true,
        data: this.formatAdoptionData(data),
        message: 'Adoption pet fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching adoption pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch adoption pet',
      };
    }
  }

  /**
   * Search adoption pets
   */
  async searchAdoptionPets(searchTerm: string): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('status', 'available')
        .or(
          `name.ilike.%${searchTerm}%,breed.ilike.%${searchTerm}%,species.ilike.%${searchTerm}%,shelterName.ilike.%${searchTerm}%`
        )
        .order('createdAt', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to search adoption pets',
        };
      }

      const pets = (data || []).map((pet) => this.formatAdoptionData(pet));

      return {
        success: true,
        data: pets,
        message: 'Search completed',
      };
    } catch (error: any) {
      console.error('Error searching adoption pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to search adoption pets',
      };
    }
  }

  /**
   * Filter adoption pets by species
   */
  async filterAdoptionPetsBySpecies(species: string): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('species', species)
        .eq('status', 'available')
        .order('createdAt', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch pets by species',
        };
      }

      const pets = (data || []).map((pet) => this.formatAdoptionData(pet));

      return {
        success: true,
        data: pets,
        message: 'Pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error filtering adoption pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to filter adoption pets',
      };
    }
  }

  /**
   * Get recent adoption pets
   */
  async getRecentAdoptionPets(count: number = 10): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('status', 'available')
        .order('createdAt', { ascending: false })
        .limit(count);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch recent adoption pets',
        };
      }

      const pets = (data || []).map((pet) => this.formatAdoptionData(pet));

      return {
        success: true,
        data: pets,
        message: 'Recent adoption pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching recent adoption pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch recent adoption pets',
      };
    }
  }

  /**
   * Get adoption pet count
   */
  async getAdoptionPetCount(): Promise<ApiResponse<number>> {
    try {
      const { count, error } = await supabase
        .from(this.table)
        .select('*', { count: 'exact', head: true })
        .eq('status', 'available');

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to get adoption pet count',
        };
      }

      return {
        success: true,
        data: count || 0,
        message: 'Pet count fetched successfully',
      };
    } catch (error: any) {
      console.error('Error getting adoption pet count:', error);
      return {
        success: false,
        error: error.message || 'Failed to get adoption pet count',
      };
    }
  }

  /**
   * Mark pet as adopted
   */
  async markAsAdopted(petId: string, adoptedBy: string): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase
        .from(this.table)
        .update({
          status: 'adopted',
          adoptedBy,
          adoptedDate: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .eq('id', petId);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to mark pet as adopted',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Pet marked as adopted successfully',
      };
    } catch (error: any) {
      console.error('Error marking pet as adopted:', error);
      return {
        success: false,
        error: error.message || 'Failed to mark pet as adopted',
      };
    }
  }

  /**
   * Mark pet as pending
   */
  async markAsPending(petId: string): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase
        .from(this.table)
        .update({
          status: 'pending',
          updatedAt: new Date().toISOString(),
        })
        .eq('id', petId);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to mark pet as pending',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Pet marked as pending successfully',
      };
    } catch (error: any) {
      console.error('Error marking pet as pending:', error);
      return {
        success: false,
        error: error.message || 'Failed to mark pet as pending',
      };
    }
  }

  /**
   * Upload adoption pet photo
   */
  async uploadAdoptionPetPhoto(petId: string, photoUri: string): Promise<ApiResponse<string>> {
    try {
      const fileName = `${petId}_${Date.now()}.jpg`;

      const response = await fetch(photoUri);
      const blob = await response.blob();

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
      console.error('Error uploading adoption pet photo:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload photo',
      };
    }
  }

  /**
   * Upload multiple adoption pet photos
   */
  async uploadMultipleAdoptionPhotos(petId: string, photoUris: string[]): Promise<ApiResponse<string[]>> {
    try {
      const uploadedUrls: string[] = [];

      for (const photoUri of photoUris) {
        const result = await this.uploadAdoptionPetPhoto(petId, photoUri);
        if (result.success && result.data) {
          uploadedUrls.push(result.data);
        }
      }

      return {
        success: uploadedUrls.length > 0,
        data: uploadedUrls,
        message: `${uploadedUrls.length} photo(s) uploaded successfully`,
      };
    } catch (error: any) {
      console.error('Error uploading adoption pet photos:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload photos',
      };
    }
  }

  /**
   * Update adoption listing
   */
  async updateAdoptionListing(
    petId: string,
    updates: Partial<Omit<AdoptionPet, 'id' | 'createdAt'>>
  ): Promise<ApiResponse<AdoptionPet>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .update({
          ...updates,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', petId)
        .select()
        .single();

      if (error || !data) {
        return {
          success: false,
          error: error?.message || 'Adoption pet not found after update',
        };
      }

      return {
        success: true,
        data: this.formatAdoptionData(data),
        message: 'Adoption listing updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating adoption listing:', error);
      return {
        success: false,
        error: error.message || 'Failed to update adoption listing',
      };
    }
  }

  /**
   * Delete adoption listing
   */
  async deleteAdoptionListing(petId: string): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase
        .from(this.table)
        .delete()
        .eq('id', petId);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to delete adoption listing',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Adoption listing deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting adoption listing:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete adoption listing',
      };
    }
  }

  /**
   * Get adoptions by shelter
   */
  async getAdoptionsByshelter(shelterName: string): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('shelterName', shelterName)
        .eq('status', 'available')
        .order('createdAt', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch shelter adoptions',
        };
      }

      const pets = (data || []).map((pet) => this.formatAdoptionData(pet));

      return {
        success: true,
        data: pets,
        message: 'Shelter adoptions fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching shelter adoptions:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch shelter adoptions',
      };
    }
  }

  /**
   * Format adoption pet data from Supabase
   */
  private formatAdoptionData(data: any): AdoptionPet {
    return {
      id: data.id,
      name: data.name,
      age: data.age,
      breed: data.breed,
      species: data.species,
      photoUrls: data.photoUrls || [],
      description: data.description,
      temperament: data.temperament,
      healthStatus: data.healthStatus,
      vaccinated: data.vaccinated || false,
      neutered: data.neutered || false,
      shelterName: data.shelterName,
      shelterContact: data.shelterContact,
      location: data.location,
      adoptionFee: data.adoptionFee,
      status: data.status || 'available',
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
      providerId: data.providerId,
    };
  }
}

export default new AdoptionService();
