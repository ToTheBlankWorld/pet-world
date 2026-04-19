import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  doc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage, STORAGE_PATHS } from './firebaseConfig';
import { HealthRecord, ApiResponse } from '../types';

class HealthService {
  private healthRecordsCollection = 'healthRecords';

  /**
   * Create a new health record
   */
  async createHealthRecord(
    userId: string,
    petId: string,
    recordData: Omit<HealthRecord, 'id' | 'userId' | 'petId' | 'createdAt' | 'updatedAt'>
  ): Promise<ApiResponse<HealthRecord>> {
    try {
      const recordsRef = collection(db, this.healthRecordsCollection);

      const docData = {
        ...recordData,
        userId,
        petId,
        date: recordData.date
          ? Timestamp.fromDate(new Date(recordData.date))
          : Timestamp.now(),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docSnap = await addDoc(recordsRef, docData);

      return {
        success: true,
        data: {
          id: docSnap.id,
          ...recordData,
          userId,
          petId,
          date: recordData.date || new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        message: 'Health record created successfully',
      };
    } catch (error: any) {
      console.error('Error creating health record:', error);
      return {
        success: false,
        error: error.message || 'Failed to create health record',
      };
    }
  }

  /**
   * Get health record by ID
   */
  async getHealthRecordById(recordId: string): Promise<ApiResponse<HealthRecord>> {
    try {
      const recordRef = doc(db, this.healthRecordsCollection, recordId);
      const docSnap = await getDoc(recordRef);

      if (!docSnap.exists()) {
        return {
          success: false,
          error: 'Health record not found',
        };
      }

      const data = docSnap.data();
      return {
        success: true,
        data: this.formatHealthRecordData(docSnap.id, data),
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
      const recordsRef = collection(db, this.healthRecordsCollection);
      const q = query(
        recordsRef,
        where('petId', '==', petId),
        orderBy('date', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const records: HealthRecord[] = [];

      querySnapshot.forEach((doc) => {
        records.push(this.formatHealthRecordData(doc.id, doc.data()));
      });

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
      const recordsRef = collection(db, this.healthRecordsCollection);
      const q = query(
        recordsRef,
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const records: HealthRecord[] = [];

      querySnapshot.forEach((doc) => {
        records.push(this.formatHealthRecordData(doc.id, doc.data()));
      });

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
      const recordsRef = collection(db, this.healthRecordsCollection);
      const q = query(
        recordsRef,
        where('petId', '==', petId),
        where('type', '==', recordType),
        orderBy('date', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const records: HealthRecord[] = [];

      querySnapshot.forEach((doc) => {
        records.push(this.formatHealthRecordData(doc.id, doc.data()));
      });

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
      const recordRef = doc(db, this.healthRecordsCollection, recordId);

      const updateData: any = {
        ...updates,
        updatedAt: Timestamp.now(),
      };

      if (updates.date) {
        updateData.date = Timestamp.fromDate(new Date(updates.date));
      }

      await updateDoc(recordRef, updateData);

      // Fetch and return updated record
      const updatedDoc = await getDoc(recordRef);
      if (!updatedDoc.exists()) {
        return {
          success: false,
          error: 'Health record not found after update',
        };
      }

      return {
        success: true,
        data: this.formatHealthRecordData(updatedDoc.id, updatedDoc.data()),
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
      const recordRef = doc(db, this.healthRecordsCollection, recordId);
      const recordDoc = await getDoc(recordRef);

      if (!recordDoc.exists()) {
        return {
          success: false,
          error: 'Health record not found',
        };
      }

      const recordData = recordDoc.data();

      // Delete attachments from storage if they exist
      if (recordData.attachments && Array.isArray(recordData.attachments)) {
        for (const attachmentUrl of recordData.attachments) {
          try {
            const attachmentRef = ref(storage, attachmentUrl);
            await deleteObject(attachmentRef);
          } catch (error) {
            console.warn('Error deleting attachment:', error);
          }
        }
      }

      // Delete the record document
      await deleteDoc(recordRef);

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
  async uploadAttachment(
    recordId: string,
    attachmentUri: string
  ): Promise<ApiResponse<string>> {
    try {
      const fileName = `${recordId}_${Date.now()}`;
      const attachmentRef = ref(
        storage,
        `${STORAGE_PATHS.HEALTH_RECORDS}/${fileName}`
      );

      // Convert URI to blob
      const response = await fetch(attachmentUri);
      const blob = await response.blob();

      // Upload to Firebase Storage
      await uploadBytes(attachmentRef, blob);

      // Get download URL
      const downloadUrl = await getDownloadURL(attachmentRef);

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
      const attachmentRef = ref(storage, attachmentUrl);
      await deleteObject(attachmentRef);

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
      const recordRef = doc(db, this.healthRecordsCollection, recordId);
      const recordDoc = await getDoc(recordRef);

      if (!recordDoc.exists()) {
        return {
          success: false,
          error: 'Health record not found',
        };
      }

      // Add attachment to attachments array
      const currentAttachments = recordDoc.data().attachments || [];
      const updatedAttachments = [...currentAttachments, uploadResult.data];

      await updateDoc(recordRef, {
        attachments: updatedAttachments,
        updatedAt: Timestamp.now(),
      });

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
   * Search health records by title or description
   */
  async searchHealthRecords(
    userId: string,
    searchTerm: string
  ): Promise<ApiResponse<HealthRecord[]>> {
    try {
      const recordsRef = collection(db, this.healthRecordsCollection);
      const q = query(
        recordsRef,
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const records: HealthRecord[] = [];

      querySnapshot.forEach((doc) => {
        const record = this.formatHealthRecordData(doc.id, doc.data());
        if (
          record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.description.toLowerCase().includes(searchTerm.toLowerCase())
        ) {
          records.push(record);
        }
      });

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
   * Get recent health records for a pet
   */
  async getRecentHealthRecords(
    petId: string,
    limit: number = 10
  ): Promise<ApiResponse<HealthRecord[]>> {
    try {
      const recordsRef = collection(db, this.healthRecordsCollection);
      const q = query(
        recordsRef,
        where('petId', '==', petId),
        orderBy('date', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const records: HealthRecord[] = [];

      querySnapshot.forEach((doc) => {
        if (records.length < limit) {
          records.push(this.formatHealthRecordData(doc.id, doc.data()));
        }
      });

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
   * Format health record data from Firestore
   */
  private formatHealthRecordData(id: string, data: any): HealthRecord {
    return {
      id,
      petId: data.petId,
      userId: data.userId,
      type: data.type,
      title: data.title,
      description: data.description,
      veterinarian: data.veterinarian,
      clinic: data.clinic,
      date: data.date ? data.date.toDate() : new Date(),
      attachments: data.attachments || [],
      notes: data.notes,
      createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
      updatedAt: data.updatedAt ? data.updatedAt.toDate() : new Date(),
    };
  }
}

export default new HealthService();
