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
  WriteBatch,
  writeBatch,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage, STORAGE_PATHS } from './firebaseConfig';
import { Pet, ApiResponse } from '../types';

class PetService {
  private petsCollection = 'pets';

  /**
   * Create a new pet
   */
  async createPet(
    userId: string,
    petData: Omit<Pet, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<ApiResponse<Pet>> {
    try {
      const petRef = collection(db, this.petsCollection);

      const docData = {
        ...petData,
        userId,
        dateOfBirth: petData.dateOfBirth
          ? Timestamp.fromDate(new Date(petData.dateOfBirth))
          : null,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docSnap = await addDoc(petRef, docData);

      return {
        success: true,
        data: {
          id: docSnap.id,
          ...petData,
          userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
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
      const petRef = doc(db, this.petsCollection, petId);
      const docSnap = await getDoc(petRef);

      if (!docSnap.exists()) {
        return {
          success: false,
          error: 'Pet not found',
        };
      }

      const data = docSnap.data();
      return {
        success: true,
        data: this.formatPetData(docSnap.id, data),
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
      const petsRef = collection(db, this.petsCollection);
      const q = query(
        petsRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const pets: Pet[] = [];

      querySnapshot.forEach((doc) => {
        pets.push(this.formatPetData(doc.id, doc.data()));
      });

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
      const petRef = doc(db, this.petsCollection, petId);

      const updateData: any = {
        ...updates,
        updatedAt: Timestamp.now(),
      };

      if (updates.dateOfBirth) {
        updateData.dateOfBirth = Timestamp.fromDate(
          new Date(updates.dateOfBirth)
        );
      }

      await updateDoc(petRef, updateData);

      // Fetch and return updated pet
      const updatedDoc = await getDoc(petRef);
      if (!updatedDoc.exists()) {
        return {
          success: false,
          error: 'Pet not found after update',
        };
      }

      return {
        success: true,
        data: this.formatPetData(updatedDoc.id, updatedDoc.data()),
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
      // First, get the pet to retrieve image URL
      const petRef = doc(db, this.petsCollection, petId);
      const petDoc = await getDoc(petRef);

      if (!petDoc.exists()) {
        return {
          success: false,
          error: 'Pet not found',
        };
      }

      const petData = petDoc.data();

      // Delete pet image from storage if it exists
      if (petData.photoUrl) {
        try {
          const photoRef = ref(storage, petData.photoUrl);
          await deleteObject(photoRef);
        } catch (error) {
          console.warn('Error deleting pet photo:', error);
          // Continue with deletion even if image deletion fails
        }
      }

      // Delete the pet document
      await deleteDoc(petRef);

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
      const fileName = `${petId}_${Date.now()}`;
      const photoRef = ref(
        storage,
        `${STORAGE_PATHS.PET_PHOTOS}/${fileName}`
      );

      // Convert URI to blob
      const response = await fetch(photoUri);
      const blob = await response.blob();

      // Upload to Firebase Storage
      await uploadBytes(photoRef, blob);

      // Get download URL
      const downloadUrl = await getDownloadURL(photoRef);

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
      const petRef = doc(db, this.petsCollection, petId);
      const petDoc = await getDoc(petRef);

      if (petDoc.exists() && petDoc.data().photoUrl) {
        try {
          const oldPhotoRef = ref(storage, petDoc.data().photoUrl);
          await deleteObject(oldPhotoRef);
        } catch (error) {
          console.warn('Error deleting old photo:', error);
        }
      }

      // Upload new photo
      const uploadResult = await this.uploadPetPhoto(petId, photoUri);

      if (uploadResult.success && uploadResult.data) {
        // Update pet document with new photo URL
        await updateDoc(petRef, {
          photoUrl: uploadResult.data,
          updatedAt: Timestamp.now(),
        });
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
      const petsRef = collection(db, this.petsCollection);
      const q = query(
        petsRef,
        where('userId', '==', userId),
        orderBy('name')
      );

      const querySnapshot = await getDocs(q);
      const pets: Pet[] = [];

      querySnapshot.forEach((doc) => {
        const pet = this.formatPetData(doc.id, doc.data());
        if (
          pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pet.breed.toLowerCase().includes(searchTerm.toLowerCase())
        ) {
          pets.push(pet);
        }
      });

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
      const petsRef = collection(db, this.petsCollection);
      const q = query(
        petsRef,
        where('userId', '==', userId),
        where('species', '==', petType),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const pets: Pet[] = [];

      querySnapshot.forEach((doc) => {
        pets.push(this.formatPetData(doc.id, doc.data()));
      });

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
      const petsRef = collection(db, this.petsCollection);
      const q = query(petsRef, where('userId', '==', userId));

      const querySnapshot = await getDocs(q);

      return {
        success: true,
        data: querySnapshot.size,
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
      const batch = writeBatch(db);

      for (const petId of petIds) {
        const petRef = doc(db, this.petsCollection, petId);
        batch.delete(petRef);
      }

      await batch.commit();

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
   * Format pet data from Firestore
   */
  private formatPetData(id: string, data: any): Pet {
    return {
      id,
      userId: data.userId,
      name: data.name,
      breed: data.breed,
      species: data.species,
      age: data.age,
      weight: data.weight,
      color: data.color,
      photoUrl: data.photoUrl,
      microchipId: data.microchipId,
      dateOfBirth: data.dateOfBirth
        ? data.dateOfBirth.toDate()
        : new Date(),
      medicalHistory: data.medicalHistory,
      createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
      updatedAt: data.updatedAt ? data.updatedAt.toDate() : new Date(),
    };
  }
}

export default new PetService();
