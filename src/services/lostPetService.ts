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
  GeoPoint,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage, STORAGE_PATHS } from './firebaseConfig';
import { LostPet, ApiResponse } from '../types';

class LostPetService {
  private lostPetsCollection = 'lostPets';

  /**
   * Report a lost pet
   */
  async reportLostPet(
    userId: string,
    lostPetData: Omit<
      LostPet,
      'id' | 'userId' | 'views' | 'createdAt' | 'updatedAt'
    >
  ): Promise<ApiResponse<LostPet>> {
    try {
      const lostPetsRef = collection(db, this.lostPetsCollection);

      const docData = {
        ...lostPetData,
        userId,
        views: 0,
        lastSeenDate: Timestamp.fromDate(new Date(lostPetData.lastSeenDate)),
        foundDate: lostPetData.foundDate
          ? Timestamp.fromDate(new Date(lostPetData.foundDate))
          : null,
        lastSeenLocation: new GeoPoint(
          lostPetData.lastSeenLocation.latitude,
          lostPetData.lastSeenLocation.longitude
        ),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docSnap = await addDoc(lostPetsRef, docData);

      return {
        success: true,
        data: {
          id: docSnap.id,
          ...lostPetData,
          userId,
          views: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        message: 'Lost pet reported successfully',
      };
    } catch (error: any) {
      console.error('Error reporting lost pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to report lost pet',
      };
    }
  }

  /**
   * Get lost pet by ID
   */
  async getLostPetById(lostPetId: string): Promise<ApiResponse<LostPet>> {
    try {
      const lostPetRef = doc(db, this.lostPetsCollection, lostPetId);
      const docSnap = await getDoc(lostPetRef);

      if (!docSnap.exists()) {
        return {
          success: false,
          error: 'Lost pet report not found',
        };
      }

      // Increment views
      try {
        await updateDoc(lostPetRef, {
          views: (docSnap.data().views || 0) + 1,
        });
      } catch (error) {
        console.warn('Error incrementing views:', error);
      }

      const data = docSnap.data();
      return {
        success: true,
        data: this.formatLostPetData(docSnap.id, data),
        message: 'Lost pet report fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching lost pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch lost pet',
      };
    }
  }

  /**
   * Get all active lost pets
   */
  async getAllActiveLostPets(): Promise<ApiResponse<LostPet[]>> {
    try {
      const lostPetsRef = collection(db, this.lostPetsCollection);
      const q = query(
        lostPetsRef,
        where('status', '==', 'active'),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const lostPets: LostPet[] = [];

      querySnapshot.forEach((doc) => {
        lostPets.push(this.formatLostPetData(doc.id, doc.data()));
      });

      return {
        success: true,
        data: lostPets,
        message: 'Lost pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching lost pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch lost pets',
      };
    }
  }

  /**
   * Get lost pets for a user
   */
  async getUserLostPets(userId: string): Promise<ApiResponse<LostPet[]>> {
    try {
      const lostPetsRef = collection(db, this.lostPetsCollection);
      const q = query(
        lostPetsRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const lostPets: LostPet[] = [];

      querySnapshot.forEach((doc) => {
        lostPets.push(this.formatLostPetData(doc.id, doc.data()));
      });

      return {
        success: true,
        data: lostPets,
        message: 'User lost pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching user lost pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch lost pets',
      };
    }
  }

  /**
   * Search lost pets by name or breed
   */
  async searchLostPets(searchTerm: string): Promise<ApiResponse<LostPet[]>> {
    try {
      const lostPetsRef = collection(db, this.lostPetsCollection);
      const q = query(
        lostPetsRef,
        where('status', '==', 'active'),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const lostPets: LostPet[] = [];

      querySnapshot.forEach((doc) => {
        const pet = this.formatLostPetData(doc.id, doc.data());
        if (
          pet.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pet.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pet.description.toLowerCase().includes(searchTerm.toLowerCase())
        ) {
          lostPets.push(pet);
        }
      });

      return {
        success: true,
        data: lostPets,
        message: 'Search completed',
      };
    } catch (error: any) {
      console.error('Error searching lost pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to search lost pets',
      };
    }
  }

  /**
   * Update lost pet status
   */
  async updateLostPetStatus(
    lostPetId: string,
    status: 'active' | 'found' | 'resolved'
  ): Promise<ApiResponse<LostPet>> {
    try {
      const lostPetRef = doc(db, this.lostPetsCollection, lostPetId);

      const updateData: any = {
        status,
        updatedAt: Timestamp.now(),
      };

      if (status === 'found') {
        updateData.foundDate = Timestamp.now();
      }

      await updateDoc(lostPetRef, updateData);

      const updatedDoc = await getDoc(lostPetRef);
      if (!updatedDoc.exists()) {
        return {
          success: false,
          error: 'Lost pet not found after update',
        };
      }

      return {
        success: true,
        data: this.formatLostPetData(updatedDoc.id, updatedDoc.data()),
        message: 'Lost pet status updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating lost pet status:', error);
      return {
        success: false,
        error: error.message || 'Failed to update lost pet status',
      };
    }
  }

  /**
   * Update lost pet details
   */
  async updateLostPet(
    lostPetId: string,
    updates: Partial<
      Omit<LostPet, 'id' | 'userId' | 'views' | 'createdAt' | 'updatedAt'>
    >
  ): Promise<ApiResponse<LostPet>> {
    try {
      const lostPetRef = doc(db, this.lostPetsCollection, lostPetId);

      const updateData: any = {
        ...updates,
        updatedAt: Timestamp.now(),
      };

      if (updates.lastSeenDate) {
        updateData.lastSeenDate = Timestamp.fromDate(
          new Date(updates.lastSeenDate)
        );
      }

      if (updates.lastSeenLocation) {
        updateData.lastSeenLocation = new GeoPoint(
          updates.lastSeenLocation.latitude,
          updates.lastSeenLocation.longitude
        );
      }

      if (updates.foundDate) {
        updateData.foundDate = Timestamp.fromDate(new Date(updates.foundDate));
      }

      await updateDoc(lostPetRef, updateData);

      const updatedDoc = await getDoc(lostPetRef);
      if (!updatedDoc.exists()) {
        return {
          success: false,
          error: 'Lost pet not found after update',
        };
      }

      return {
        success: true,
        data: this.formatLostPetData(updatedDoc.id, updatedDoc.data()),
        message: 'Lost pet updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating lost pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to update lost pet',
      };
    }
  }

  /**
   * Delete lost pet report
   */
  async deleteLostPet(lostPetId: string): Promise<ApiResponse<null>> {
    try {
      const lostPetRef = doc(db, this.lostPetsCollection, lostPetId);
      const docSnap = await getDoc(lostPetRef);

      if (!docSnap.exists()) {
        return {
          success: false,
          error: 'Lost pet report not found',
        };
      }

      const data = docSnap.data();

      // Delete images from storage
      if (data.images && Array.isArray(data.images)) {
        for (const imageUrl of data.images) {
          try {
            const imageRef = ref(storage, imageUrl);
            await deleteObject(imageRef);
          } catch (error) {
            console.warn('Error deleting lost pet image:', error);
          }
        }
      }

      // Delete single photoUrl if it exists
      if (data.photoUrl) {
        try {
          const photoRef = ref(storage, data.photoUrl);
          await deleteObject(photoRef);
        } catch (error) {
          console.warn('Error deleting lost pet photo:', error);
        }
      }

      // Delete the document
      await deleteDoc(lostPetRef);

      return {
        success: true,
        data: null,
        message: 'Lost pet report deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting lost pet:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete lost pet report',
      };
    }
  }

  /**
   * Upload lost pet image
   */
  async uploadLostPetImage(imageUri: string): Promise<ApiResponse<string>> {
    try {
      const fileName = `${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      const imageRef = ref(
        storage,
        `${STORAGE_PATHS.LOST_PET_PHOTOS}/${fileName}`
      );

      const response = await fetch(imageUri);
      const blob = await response.blob();

      await uploadBytes(imageRef, blob);
      const downloadUrl = await getDownloadURL(imageRef);

      return {
        success: true,
        data: downloadUrl,
        message: 'Image uploaded successfully',
      };
    } catch (error: any) {
      console.error('Error uploading lost pet image:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload image',
      };
    }
  }

  /**
   * Upload multiple lost pet images
   */
  async uploadMultipleLostPetImages(
    imageUris: string[]
  ): Promise<ApiResponse<string[]>> {
    try {
      const uploadedUrls: string[] = [];

      for (const imageUri of imageUris) {
        const result = await this.uploadLostPetImage(imageUri);
        if (result.success && result.data) {
          uploadedUrls.push(result.data);
        }
      }

      return {
        success: uploadedUrls.length > 0,
        data: uploadedUrls,
        message: `${uploadedUrls.length} image(s) uploaded successfully`,
      };
    } catch (error: any) {
      console.error('Error uploading multiple images:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload images',
      };
    }
  }

  /**
   * Get lost pets by species
   */
  async getLostPetsBySpecies(species: string): Promise<ApiResponse<LostPet[]>> {
    try {
      const lostPetsRef = collection(db, this.lostPetsCollection);
      const q = query(
        lostPetsRef,
        where('species', '==', species),
        where('status', '==', 'active'),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const lostPets: LostPet[] = [];

      querySnapshot.forEach((doc) => {
        lostPets.push(this.formatLostPetData(doc.id, doc.data()));
      });

      return {
        success: true,
        data: lostPets,
        message: 'Lost pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching lost pets by species:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch lost pets',
      };
    }
  }

  /**
   * Get recently reported lost pets
   */
  async getRecentLostPets(count: number = 10): Promise<ApiResponse<LostPet[]>> {
    try {
      const lostPetsRef = collection(db, this.lostPetsCollection);
      const q = query(
        lostPetsRef,
        where('status', '==', 'active'),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const lostPets: LostPet[] = [];

      querySnapshot.forEach((doc) => {
        if (lostPets.length < count) {
          lostPets.push(this.formatLostPetData(doc.id, doc.data()));
        }
      });

      return {
        success: true,
        data: lostPets,
        message: 'Recent lost pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching recent lost pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch recent lost pets',
      };
    }
  }

  /**
   * Format lost pet data from Firestore
   */
  private formatLostPetData(id: string, data: any): LostPet {
    return {
      id,
      userId: data.userId,
      petId: data.petId,
      petName: data.petName,
      species: data.species,
      breed: data.breed,
      color: data.color,
      description: data.description,
      photoUrl: data.photoUrl,
      lastSeenLocation: {
        latitude: data.lastSeenLocation.latitude,
        longitude: data.lastSeenLocation.longitude,
        address: data.lastSeenLocation.address,
      },
      lastSeenDate: data.lastSeenDate
        ? data.lastSeenDate.toDate()
        : new Date(),
      rewardAmount: data.rewardAmount,
      contactPhone: data.contactPhone,
      contactEmail: data.contactEmail,
      status: data.status,
      views: data.views || 0,
      isFound: data.status === 'found',
      foundDate: data.foundDate ? data.foundDate.toDate() : undefined,
      createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
      updatedAt: data.updatedAt ? data.updatedAt.toDate() : new Date(),
    };
  }
}

export default new LostPetService();
