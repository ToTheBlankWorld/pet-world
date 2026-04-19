import { createClient } from '@supabase/supabase-js';
import { LostPet, ApiResponse } from '../types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

class LostPetService {
  private table = 'lost_pets';
  private storageBucket = 'lost-pet-photos';

  async reportLostPet(
    userId: string,
    lostPetData: Omit<LostPet, 'id' | 'userId' | 'views' | 'createdAt' | 'updatedAt'>
  ): Promise<ApiResponse<LostPet>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .insert([
          {
            user_id: userId,
            pet_name: lostPetData.petName,
            pet_type: lostPetData.petType,
            breed: lostPetData.breed,
            color: lostPetData.color,
            description: lostPetData.description,
            photo_url: lostPetData.photoUrl,
            last_seen_location: JSON.stringify(lostPetData.lastSeenLocation),
            last_seen_date: lostPetData.lastSeenDate?.toISOString(),
            reward_amount: lostPetData.rewardAmount || null,
            contact_phone: lostPetData.contactPhone,
            contact_email: lostPetData.contactEmail,
            status: lostPetData.status,
            views: 0,
            is_found: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: this.formatData(data),
        message: 'Lost pet reported successfully',
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getAllActiveLostPets(): Promise<ApiResponse<LostPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: (data || []).map((p) => this.formatData(p)),
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getUserLostPets(userId: string): Promise<ApiResponse<LostPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: (data || []).map((p) => this.formatData(p)),
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getLostPetById(lostPetId: string): Promise<ApiResponse<LostPet>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('id', lostPetId)
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      // Increment views
      await supabase
        .from(this.table)
        .update({ views: (data?.views || 0) + 1 })
        .eq('id', lostPetId);

      return {
        success: true,
        data: this.formatData(data),
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async searchLostPets(searchTerm: string): Promise<ApiResponse<LostPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('status', 'active')
        .or(
          `pet_name.ilike.%${searchTerm}%,breed.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`
        )
        .order('created_at', { ascending: false });

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: (data || []).map((p) => this.formatData(p)),
        message: 'Search completed',
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async updateLostPetStatus(
    lostPetId: string,
    status: 'active' | 'found' | 'resolved'
  ): Promise<ApiResponse<LostPet>> {
    try {
      const updateData: any = {
        status,
        updated_at: new Date().toISOString(),
        is_found: status === 'found',
      };

      if (status === 'found') {
        updateData.found_date = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from(this.table)
        .update(updateData)
        .eq('id', lostPetId)
        .select()
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: this.formatData(data),
        message: 'Lost pet status updated successfully',
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async updateLostPet(
    lostPetId: string,
    updates: Partial<Omit<LostPet, 'id' | 'userId' | 'views' | 'createdAt' | 'updatedAt'>>
  ): Promise<ApiResponse<LostPet>> {
    try {
      const updateData: any = { updated_at: new Date().toISOString() };

      if (updates.petName) updateData.pet_name = updates.petName;
      if (updates.breed) updateData.breed = updates.breed;
      if (updates.color) updateData.color = updates.color;
      if (updates.description) updateData.description = updates.description;
      if (updates.photoUrl) updateData.photo_url = updates.photoUrl;
      if (updates.lastSeenDate) updateData.last_seen_date = updates.lastSeenDate.toISOString();
      if (updates.lastSeenLocation) updateData.last_seen_location = JSON.stringify(updates.lastSeenLocation);
      if (updates.rewardAmount) updateData.reward_amount = updates.rewardAmount;
      if (updates.contactPhone) updateData.contact_phone = updates.contactPhone;
      if (updates.contactEmail) updateData.contact_email = updates.contactEmail;

      const { data, error } = await supabase
        .from(this.table)
        .update(updateData)
        .eq('id', lostPetId)
        .select()
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: this.formatData(data),
        message: 'Lost pet updated successfully',
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async deleteLostPet(lostPetId: string): Promise<ApiResponse<null>> {
    try {
      const { error } = await supabase
        .from(this.table)
        .delete()
        .eq('id', lostPetId);

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: null,
        message: 'Lost pet report deleted successfully',
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async uploadLostPetImage(imageUri: string): Promise<ApiResponse<string>> {
    try {
      const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
      const response = await fetch(imageUri);
      const blob = await response.blob();

      const { data, error } = await supabase.storage
        .from(this.storageBucket)
        .upload(fileName, blob);

      if (error) {
        return { success: false, error: error.message };
      }

      const { data: publicData } = supabase.storage
        .from(this.storageBucket)
        .getPublicUrl(fileName);

      return {
        success: true,
        data: publicData?.publicUrl,
        message: 'Image uploaded successfully',
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getLostPetsBySpecies(species: string): Promise<ApiResponse<LostPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('pet_type', species)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: (data || []).map((p) => this.formatData(p)),
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getRecentLostPets(count: number = 10): Promise<ApiResponse<LostPet[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(count);

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        data: (data || []).map((p) => this.formatData(p)),
        message: 'Recent lost pets fetched successfully',
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  private formatData(data: any): LostPet {
    return {
      id: data.id,
      userId: data.user_id,
      petId: data.pet_id,
      petName: data.pet_name,
      petType: data.pet_type,
      breed: data.breed,
      color: data.color,
      description: data.description,
      photoUrl: data.photo_url,
      lastSeenLocation: JSON.parse(data.last_seen_location || '{}'),
      lastSeenDate: new Date(data.last_seen_date),
      rewardAmount: data.reward_amount,
      contactPhone: data.contact_phone,
      contactEmail: data.contact_email,
      status: data.status,
      views: data.views || 0,
      isFound: data.is_found,
      foundDate: data.found_date ? new Date(data.found_date) : undefined,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }
}

export default new LostPetService();
