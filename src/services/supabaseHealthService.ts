import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { HealthRecord, ApiResponse } from '../types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL and Anon Key are required');
}

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

class HealthService {
  private table = 'health_records';
  private storageBucket = 'health-records';

  /**
   * Create a new health record
   */
  async createHealthRecord(
    userId: string,
    petId: string,
    recordData: Omit<HealthRecord, 'id' | 'userId' | 'petId' | 'createdAt' | 'updatedAt'>
  ): Promise<ApiResponse<HealthRecord>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .insert([
          {
            ...recordData,
            userId,
            petId,
            date: recordData.date?.toISOString(),
            attachments: recordData.attachments || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to create health record',
        };
      }

      return {
        success: true,
        data: this.formatHealthRecordData(data),
        message: 'Health record added successfully',
      };
    } catch (error: any) {
      console.error('Error creating health record:', error);
      return {
        success: false,
        error: error.message || 'Failed to add health record',
      };
    }
  }

  /**
   * Get health record by ID
   */
  async getHealthRecordById(recordId: string): Promise<ApiResponse<HealthRecord>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('id', recordId)
        .single();

      if (error || !data) {
        return {
          success: false,
          error: error?.message || 'Health record not found',
        };
      }

      return {
        success: true,
        data: this.formatHealthRecordData(data),
        message: 'Health record fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching health record:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch health record',
      };
    }
  }

  /**
   * Get all health records for a pet
   */
  async getPetHealthRecords(petId: string): Promise<ApiResponse<HealthRecord[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('petId', petId)
        .order('date', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch health records',
        };
      }

      const records = (data || []).map((record) => this.formatHealthRecordData(record));

      return {
        success: true,
        data: records,
        message: 'Health records fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching pet health records:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch health records',
      };
    }
  }

  /**
   * Get all health records for a user
   */
  async getUserHealthRecords(userId: string): Promise<ApiResponse<HealthRecord[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .order('date', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch health records',
        };
      }

      const records = (data || []).map((record) => this.formatHealthRecordData(record));

      return {
        success: true,
        data: records,
        message: 'Health records fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching user health records:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch health records',
      };
    }
  }

  /**
   * Get health records by type
   */
  async getHealthRecordsByType(
    petId: string,
    recordType: string
  ): Promise<ApiResponse<HealthRecord[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('petId', petId)
        .eq('type', recordType)
        .order('date', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch health records',
        };
      }

      const records = (data || []).map((record) => this.formatHealthRecordData(record));

      return {
        success: true,
        data: records,
        message: 'Health records fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching health records by type:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch health records',
      };
    }
  }

  /**
   * Update health record
   */
  async updateHealthRecord(
    recordId: string,
    updates: Partial<Omit<HealthRecord, 'id' | 'userId' | 'petId' | 'createdAt'>>
  ): Promise<ApiResponse<HealthRecord>> {
    try {
      const updateData: any = {
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      if (updates.date) {
        updateData.date = updates.date.toISOString();
      }

      const { data, error } = await supabase
        .from(this.table)
        .update(updateData)
        .eq('id', recordId)
        .select()
        .single();

      if (error || !data) {
        return {
          success: false,
          error: error?.message || 'Health record not found after update',
        };
      }

      return {
        success: true,
        data: this.formatHealthRecordData(data),
        message: 'Health record updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating health record:', error);
      return {
        success: false,
        error: error.message || 'Failed to update health record',
      };
    }
  }

  /**
   * Delete health record
   */
  async deleteHealthRecord(recordId: string): Promise<ApiResponse<null>> {
    try {
      // First get the record to retrieve attachment URLs
      const { data: recordData, error: fetchError } = await supabase
        .from(this.table)
        .select('attachments')
        .eq('id', recordId)
        .single();

      if (fetchError) {
        return {
          success: false,
          error: 'Health record not found',
        };
      }

      // Delete attachments from storage if they exist
      if (recordData?.attachments && Array.isArray(recordData.attachments)) {
        for (const attachmentUrl of recordData.attachments) {
          try {
            const fileName = attachmentUrl.split('/').pop();
            if (fileName) {
              await supabase.storage
                .from(this.storageBucket)
                .remove([fileName]);
            }
          } catch (error) {
            console.warn('Error deleting attachment:', error);
          }
        }
      }

      // Delete the record
      const { error: deleteError } = await supabase
        .from(this.table)
        .delete()
        .eq('id', recordId);

      if (deleteError) {
        return {
          success: false,
          error: deleteError.message || 'Failed to delete health record',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Health record deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting health record:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete health record',
      };
    }
  }

  /**
   * Upload attachment
   */
  async uploadAttachment(recordId: string, fileUri: string): Promise<ApiResponse<string>> {
    try {
      const fileName = `${recordId}_${Date.now()}.pdf`;

      // Convert URI to blob
      const response = await fetch(fileUri);
      const blob = await response.blob();

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from(this.storageBucket)
        .upload(fileName, blob, {
          contentType: 'application/pdf',
          upsert: true,
        });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to upload attachment',
        };
      }

      // Get public URL
      const { data: publicData } = supabase.storage
        .from(this.storageBucket)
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
        message: 'Attachment uploaded successfully',
      };
    } catch (error: any) {
      console.error('Error uploading attachment:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload attachment',
      };
    }
  }

  /**
   * Delete attachment
   */
  async deleteAttachment(attachmentUrl: string): Promise<ApiResponse<null>> {
    try {
      const fileName = attachmentUrl.split('/').pop();

      if (!fileName) {
        return {
          success: false,
          error: 'Invalid attachment URL',
        };
      }

      const { error } = await supabase.storage
        .from(this.storageBucket)
        .remove([fileName]);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to delete attachment',
        };
      }

      return {
        success: true,
        data: null,
        message: 'Attachment deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting attachment:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete attachment',
      };
    }
  }

  /**
   * Add attachment to existing record
   */
  async addAttachmentToRecord(
    recordId: string,
    attachmentUri: string
  ): Promise<ApiResponse<string>> {
    try {
      // Upload the attachment
      const uploadResult = await this.uploadAttachment(recordId, attachmentUri);

      if (!uploadResult.success || !uploadResult.data) {
        return uploadResult;
      }

      // Get current record
      const { data: recordData, error: fetchError } = await supabase
        .from(this.table)
        .select('attachments')
        .eq('id', recordId)
        .single();

      if (fetchError) {
        return {
          success: false,
          error: 'Health record not found',
        };
      }

      // Add attachment to attachments array
      const currentAttachments = recordData?.attachments || [];
      const updatedAttachments = [...currentAttachments, uploadResult.data];

      // Update record
      await supabase
        .from(this.table)
        .update({
          attachments: updatedAttachments,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', recordId);

      return {
        success: true,
        data: uploadResult.data,
        message: 'Attachment added successfully',
      };
    } catch (error: any) {
      console.error('Error adding attachment to record:', error);
      return {
        success: false,
        error: error.message || 'Failed to add attachment',
      };
    }
  }

  /**
   * Search health records
   */
  async searchHealthRecords(
    userId: string,
    searchTerm: string
  ): Promise<ApiResponse<HealthRecord[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('userId', userId)
        .or(
          `title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`
        )
        .order('date', { ascending: false });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to search health records',
        };
      }

      const records = (data || []).map((record) => this.formatHealthRecordData(record));

      return {
        success: true,
        data: records,
        message: 'Search completed',
      };
    } catch (error: any) {
      console.error('Error searching health records:', error);
      return {
        success: false,
        error: error.message || 'Failed to search health records',
      };
    }
  }

  /**
   * Get recent health records
   */
  async getRecentHealthRecords(
    petId: string,
    limit: number = 10
  ): Promise<ApiResponse<HealthRecord[]>> {
    try {
      const { data, error } = await supabase
        .from(this.table)
        .select('*')
        .eq('petId', petId)
        .order('date', { ascending: false })
        .limit(limit);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to fetch health records',
        };
      }

      const records = (data || []).map((record) => this.formatHealthRecordData(record));

      return {
        success: true,
        data: records,
        message: 'Recent health records fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching recent health records:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch health records',
      };
    }
  }

  /**
   * Get health records count
   */
  async getHealthRecordsCount(petId: string): Promise<ApiResponse<number>> {
    try {
      const { count, error } = await supabase
        .from(this.table)
        .select('*', { count: 'exact', head: true })
        .eq('petId', petId);

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to get health records count',
        };
      }

      return {
        success: true,
        data: count || 0,
        message: 'Health records count fetched successfully',
      };
    } catch (error: any) {
      console.error('Error getting health records count:', error);
      return {
        success: false,
        error: error.message || 'Failed to get health records count',
      };
    }
  }

  /**
   * Format health record data from Supabase
   */
  private formatHealthRecordData(data: any): HealthRecord {
    return {
      id: data.id,
      petId: data.petId,
      userId: data.userId,
      type: data.type,
      title: data.title,
      description: data.description,
      veterinarian: data.veterinarian,
      clinic: data.clinic,
      date: data.date ? new Date(data.date) : new Date(),
      attachments: data.attachments || [],
      notes: data.notes,
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
    };
  }
}

export default new HealthService();
