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
  limit,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage, STORAGE_PATHS } from './firebaseConfig';
import { AdoptionPet, ApiResponse, PaginatedResponse } from '../types';

class AdoptionService {
  private adoptionsCollection = 'adoptions';

  /**
   * Create a new adoption listing
   */
  async createAdoptionListing(
    providerId: string,
    adoptionData: Omit<AdoptionPet, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<ApiResponse<AdoptionPet>> {
    try {
      const adoptionsRef = collection(db, this.adoptionsCollection);

      const docData = {
        ...adoptionData,
        providerId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docSnap = await addDoc(adoptionsRef, docData);

      return {
        success: true,
        data: {
          id: docSnap.id,
          ...adoptionData,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        message: 'Adoption listing created successfully',
      };
    } catch (error: any) {
      console.error('Error creating adoption listing:', error);
      return {
        success: false,
        error: error.message || 'Failed to create adoption listing',
      };
    }
  }

  /**
   * Get adoption pet by ID
   */
  async getAdoptionPetById(petId: string): Promise<ApiResponse<AdoptionPet>> {
    try {
      const petRef = doc(db, this.adoptionsCollection, petId);
      const docSnap = await getDoc(petRef);

      if (!docSnap.exists()) {
        return {
          success: false,
          error: 'Adoption pet not found',
        };
      }

      const data = docSnap.data();
      return {
        success: true,
        data: this.formatAdoptionData(docSnap.id, data),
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
   * Get all available adoption pets
   */
  async getAvailableAdoptionPets(
    pageSize: number = 20,
    pageNumber: number = 1
  ): Promise<ApiResponse<PaginatedResponse<AdoptionPet>>> {
    try {
      const adoptionsRef = collection(db, this.adoptionsCollection);
      const q = query(
        adoptionsRef,
        where('status', '==', 'available'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      );

      const querySnapshot = await getDocs(q);
      const pets: AdoptionPet[] = [];
      let totalCount = querySnapshot.size;

      querySnapshot.forEach((doc) => {
        pets.push(this.formatAdoptionData(doc.id, doc.data()));
      });

      return {
        success: true,
        data: {
          data: pets,
          total: totalCount,
          page: pageNumber,
          limit: pageSize,
          hasMore: pets.length === pageSize,
        },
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
   * Get adoption listings by provider
   */
  async getProviderAdoptionListings(
    providerId: string
  ): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const adoptionsRef = collection(db, this.adoptionsCollection);
      const q = query(
        adoptionsRef,
        where('providerId', '==', providerId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const pets: AdoptionPet[] = [];

      querySnapshot.forEach((doc) => {
        pets.push(this.formatAdoptionData(doc.id, doc.data()));
      });

      return {
        success: true,
        data: pets,
        message: 'Provider listings fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching provider listings:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch listings',
      };
    }
  }

  /**
   * Search adoption pets
   */
  async searchAdoptionPets(
    searchTerm: string
  ): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const adoptionsRef = collection(db, this.adoptionsCollection);
      const q = query(
        adoptionsRef,
        where('status', '==', 'available'),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const pets: AdoptionPet[] = [];

      querySnapshot.forEach((doc) => {
        const pet = this.formatAdoptionData(doc.id, doc.data());
        if (
          pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pet.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pet.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pet.shelterName.toLowerCase().includes(searchTerm.toLowerCase())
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
      console.error('Error searching adoption pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to search pets',
      };
    }
  }

  /**
   * Filter adoption pets by type
   */
  async filterAdoptionPetsBySpecies(
    species: string
  ): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const adoptionsRef = collection(db, this.adoptionsCollection);
      const q = query(
        adoptionsRef,
        where('species', '==', species),
        where('status', '==', 'available'),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const pets: AdoptionPet[] = [];

      querySnapshot.forEach((doc) => {
        pets.push(this.formatAdoptionData(doc.id, doc.data()));
      });

      return {
        success: true,
        data: pets,
        message: 'Pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error filtering adoption pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to filter pets',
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
      const petRef = doc(db, this.adoptionsCollection, petId);

      const updateData: any = {
        ...updates,
        updatedAt: Timestamp.now(),
      };

      await updateDoc(petRef, updateData);

      // Fetch and return updated listing
      const updatedDoc = await getDoc(petRef);
      if (!updatedDoc.exists()) {
        return {
          success: false,
          error: 'Adoption pet not found after update',
        };
      }

      return {
        success: true,
        data: this.formatAdoptionData(updatedDoc.id, updatedDoc.data()),
        message: 'Adoption listing updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating adoption listing:', error);
      return {
        success: false,
        error: error.message || 'Failed to update listing',
      };
    }
  }

  /**
   * Mark pet as adopted
   */
  async markAsAdopted(petId: string, adoptedBy: string): Promise<ApiResponse<null>> {
    try {
      const petRef = doc(db, this.adoptionsCollection, petId);

      await updateDoc(petRef, {
        status: 'adopted',
        adoptedBy,
        adoptedDate: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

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
   * Mark pet as pending adoption
   */
  async markAsPending(petId: string): Promise<ApiResponse<null>> {
    try {
      const petRef = doc(db, this.adoptionsCollection, petId);

      await updateDoc(petRef, {
        status: 'pending',
        updatedAt: Timestamp.now(),
      });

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
   * Delete adoption listing
   */
  async deleteAdoptionListing(petId: string): Promise<ApiResponse<null>> {
    try {
      const petRef = doc(db, this.adoptionsCollection, petId);
      const petDoc = await getDoc(petRef);

      if (!petDoc.exists()) {
        return {
          success: false,
          error: 'Adoption pet not found',
        };
      }

      const petData = petDoc.data();

      // Delete pet photos from storage if they exist
      if (petData.photoUrls && Array.isArray(petData.photoUrls)) {
        for (const photoUrl of petData.photoUrls) {
          try {
            const photoRef = ref(storage, photoUrl);
            await deleteObject(photoRef);
          } catch (error) {
            console.warn('Error deleting adoption pet photo:', error);
          }
        }
      }

      // Delete the adoption listing document
      await deleteDoc(petRef);

      return {
        success: true,
        data: null,
        message: 'Adoption listing deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting adoption listing:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete listing',
      };
    }
  }

  /**
   * Upload adoption pet photo
   */
  async uploadAdoptionPetPhoto(
    petId: string,
    photoUri: string
  ): Promise<ApiResponse<string>> {
    try {
      const fileName = `${petId}_${Date.now()}`;
      const photoRef = ref(
        storage,
        `${STORAGE_PATHS.ADOPTION_PHOTOS}/${fileName}`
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
      console.error('Error uploading adoption pet photo:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload photo',
      };
    }
  }

  /**
   * Upload multiple photos for adoption listing
   */
  async uploadMultipleAdoptionPhotos(
    petId: string,
    photoUris: string[]
  ): Promise<ApiResponse<string[]>> {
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
   * Get recently added adoption pets
   */
  async getRecentAdoptionPets(count: number = 10): Promise<ApiResponse<AdoptionPet[]>> {
    try {
      const adoptionsRef = collection(db, this.adoptionsCollection);
      const q = query(
        adoptionsRef,
        where('status', '==', 'available'),
        orderBy('createdAt', 'desc'),
        limit(count)
      );

      const querySnapshot = await getDocs(q);
      const pets: AdoptionPet[] = [];

      querySnapshot.forEach((doc) => {
        pets.push(this.formatAdoptionData(doc.id, doc.data()));
      });

      return {
        success: true,
        data: pets,
        message: 'Recent adoption pets fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching recent adoption pets:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch recent pets',
      };
    }
  }

  /**
   * Get adoption pet count
   */
  async getAdoptionPetCount(): Promise<ApiResponse<number>> {
    try {
      const adoptionsRef = collection(db, this.adoptionsCollection);
      const q = query(adoptionsRef, where('status', '==', 'available'));

      const querySnapshot = await getDocs(q);

      return {
        success: true,
        data: querySnapshot.size,
        message: 'Pet count fetched successfully',
      };
    } catch (error: any) {
      console.error('Error getting adoption pet count:', error);
      return {
        success: false,
        error: error.message || 'Failed to get pet count',
      };
    }
  }

  /**
   * Format adoption pet data from Firestore
   */
  private formatAdoptionData(id: string, data: any): AdoptionPet {
    return {
      id,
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
      createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
      updatedAt: data.updatedAt ? data.updatedAt.toDate() : new Date(),
    };
  }
}

export default new AdoptionService();
