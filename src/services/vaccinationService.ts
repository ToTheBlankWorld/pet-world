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
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { Vaccination, VaccinationSchedule, ApiResponse } from '../types';

class VaccinationService {
  private vaccinationsCollection = 'vaccinations';
  private schedulesCollection = 'vaccinationSchedules';

  /**
   * Create a new vaccination record
   */
  async createVaccination(
    userId: string,
    petId: string,
    vaccinationData: Omit<
      Vaccination,
      'id' | 'userId' | 'petId' | 'createdAt' | 'updatedAt'
    >
  ): Promise<ApiResponse<Vaccination>> {
    try {
      const vaccinationsRef = collection(db, this.vaccinationsCollection);

      const docData = {
        ...vaccinationData,
        userId,
        petId,
        dateAdministered: Timestamp.fromDate(
          new Date(vaccinationData.dateAdministered)
        ),
        nextDueDate: vaccinationData.nextDueDate
          ? Timestamp.fromDate(new Date(vaccinationData.nextDueDate))
          : null,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docSnap = await addDoc(vaccinationsRef, docData);

      return {
        success: true,
        data: {
          id: docSnap.id,
          ...vaccinationData,
          userId,
          petId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        message: 'Vaccination record created successfully',
      };
    } catch (error: any) {
      console.error('Error creating vaccination:', error);
      return {
        success: false,
        error: error.message || 'Failed to create vaccination record',
      };
    }
  }

  /**
   * Get vaccination by ID
   */
  async getVaccinationById(vaccinationId: string): Promise<ApiResponse<Vaccination>> {
    try {
      const vaccinationRef = doc(db, this.vaccinationsCollection, vaccinationId);
      const docSnap = await getDoc(vaccinationRef);

      if (!docSnap.exists()) {
        return {
          success: false,
          error: 'Vaccination record not found',
        };
      }

      const data = docSnap.data();
      return {
        success: true,
        data: this.formatVaccinationData(docSnap.id, data),
        message: 'Vaccination record fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching vaccination:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch vaccination record',
      };
    }
  }

  /**
   * Get all vaccinations for a pet
   */
  async getPetVaccinations(petId: string): Promise<ApiResponse<Vaccination[]>> {
    try {
      const vaccinationsRef = collection(db, this.vaccinationsCollection);
      const q = query(
        vaccinationsRef,
        where('petId', '==', petId),
        orderBy('dateAdministered', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const vaccinations: Vaccination[] = [];

      querySnapshot.forEach((doc) => {
        vaccinations.push(this.formatVaccinationData(doc.id, doc.data()));
      });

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
      const vaccinationsRef = collection(db, this.vaccinationsCollection);
      const q = query(
        vaccinationsRef,
        where('userId', '==', userId),
        orderBy('dateAdministered', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const vaccinations: Vaccination[] = [];

      querySnapshot.forEach((doc) => {
        vaccinations.push(this.formatVaccinationData(doc.id, doc.data()));
      });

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
      const vaccinationsRef = collection(db, this.vaccinationsCollection);
      const now = Timestamp.now();

      const q = query(
        vaccinationsRef,
        where('userId', '==', userId),
        where('nextDueDate', '>=', now),
        orderBy('nextDueDate', 'asc')
      );

      const querySnapshot = await getDocs(q);
      const vaccinations: Vaccination[] = [];

      querySnapshot.forEach((doc) => {
        vaccinations.push(this.formatVaccinationData(doc.id, doc.data()));
      });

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
    updates: Partial<
      Omit<Vaccination, 'id' | 'userId' | 'petId' | 'createdAt'>
    >
  ): Promise<ApiResponse<Vaccination>> {
    try {
      const vaccinationRef = doc(db, this.vaccinationsCollection, vaccinationId);

      const updateData: any = {
        ...updates,
        updatedAt: Timestamp.now(),
      };

      if (updates.dateAdministered) {
        updateData.dateAdministered = Timestamp.fromDate(
          new Date(updates.dateAdministered)
        );
      }

      if (updates.nextDueDate) {
        updateData.nextDueDate = Timestamp.fromDate(
          new Date(updates.nextDueDate)
        );
      }

      await updateDoc(vaccinationRef, updateData);

      const updatedDoc = await getDoc(vaccinationRef);
      if (!updatedDoc.exists()) {
        return {
          success: false,
          error: 'Vaccination record not found after update',
        };
      }

      return {
        success: true,
        data: this.formatVaccinationData(updatedDoc.id, updatedDoc.data()),
        message: 'Vaccination record updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating vaccination:', error);
      return {
        success: false,
        error: error.message || 'Failed to update vaccination record',
      };
    }
  }

  /**
   * Delete vaccination record
   */
  async deleteVaccination(vaccinationId: string): Promise<ApiResponse<null>> {
    try {
      const vaccinationRef = doc(db, this.vaccinationsCollection, vaccinationId);
      await deleteDoc(vaccinationRef);

      return {
        success: true,
        data: null,
        message: 'Vaccination record deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting vaccination:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete vaccination record',
      };
    }
  }

  /**
   * Create vaccination schedule
   */
  async createVaccinationSchedule(
    petId: string,
    scheduleData: Omit<VaccinationSchedule, 'id' | 'createdAt'>
  ): Promise<ApiResponse<VaccinationSchedule>> {
    try {
      const schedulesRef = collection(db, this.schedulesCollection);

      const docData = {
        ...scheduleData,
        petId,
        dueDate: Timestamp.fromDate(new Date(scheduleData.dueDate)),
        createdAt: Timestamp.now(),
      };

      const docSnap = await addDoc(schedulesRef, docData);

      return {
        success: true,
        data: {
          id: docSnap.id,
          ...scheduleData,
          petId,
          createdAt: new Date(),
        },
        message: 'Vaccination schedule created successfully',
      };
    } catch (error: any) {
      console.error('Error creating vaccination schedule:', error);
      return {
        success: false,
        error: error.message || 'Failed to create vaccination schedule',
      };
    }
  }

  /**
   * Get vaccination schedules for a pet
   */
  async getPetVaccinationSchedules(
    petId: string
  ): Promise<ApiResponse<VaccinationSchedule[]>> {
    try {
      const schedulesRef = collection(db, this.schedulesCollection);
      const q = query(
        schedulesRef,
        where('petId', '==', petId),
        orderBy('dueDate', 'asc')
      );

      const querySnapshot = await getDocs(q);
      const schedules: VaccinationSchedule[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        schedules.push({
          id: doc.id,
          petId: data.petId,
          vaccineType: data.vaccineType,
          dueDate: data.dueDate.toDate(),
          reminderDaysBefore: data.reminderDaysBefore,
          isCompleted: data.isCompleted,
          completedDate: data.completedDate?.toDate(),
          createdAt: data.createdAt.toDate(),
        });
      });

      return {
        success: true,
        data: schedules,
        message: 'Vaccination schedules fetched successfully',
      };
    } catch (error: any) {
      console.error('Error fetching vaccination schedules:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch vaccination schedules',
      };
    }
  }

  /**
   * Update vaccination schedule
   */
  async updateVaccinationSchedule(
    scheduleId: string,
    updates: Partial<Omit<VaccinationSchedule, 'id' | 'createdAt'>>
  ): Promise<ApiResponse<VaccinationSchedule>> {
    try {
      const scheduleRef = doc(db, this.schedulesCollection, scheduleId);

      const updateData: any = { ...updates };

      if (updates.dueDate) {
        updateData.dueDate = Timestamp.fromDate(new Date(updates.dueDate));
      }

      if (updates.completedDate) {
        updateData.completedDate = Timestamp.fromDate(
          new Date(updates.completedDate)
        );
      }

      await updateDoc(scheduleRef, updateData);

      const updatedDoc = await getDoc(scheduleRef);
      if (!updatedDoc.exists()) {
        return {
          success: false,
          error: 'Schedule not found after update',
        };
      }

      const data = updatedDoc.data();
      return {
        success: true,
        data: {
          id: updatedDoc.id,
          petId: data.petId,
          vaccineType: data.vaccineType,
          dueDate: data.dueDate.toDate(),
          reminderDaysBefore: data.reminderDaysBefore,
          isCompleted: data.isCompleted,
          completedDate: data.completedDate?.toDate(),
          createdAt: data.createdAt.toDate(),
        },
        message: 'Vaccination schedule updated successfully',
      };
    } catch (error: any) {
      console.error('Error updating vaccination schedule:', error);
      return {
        success: false,
        error: error.message || 'Failed to update vaccination schedule',
      };
    }
  }

  /**
   * Mark vaccination as completed
   */
  async markVaccinationCompleted(
    scheduleId: string
  ): Promise<ApiResponse<VaccinationSchedule>> {
    return this.updateVaccinationSchedule(scheduleId, {
      isCompleted: true,
      completedDate: new Date(),
    });
  }

  /**
   * Delete vaccination schedule
   */
  async deleteVaccinationSchedule(scheduleId: string): Promise<ApiResponse<null>> {
    try {
      const scheduleRef = doc(db, this.schedulesCollection, scheduleId);
      await deleteDoc(scheduleRef);

      return {
        success: true,
        data: null,
        message: 'Vaccination schedule deleted successfully',
      };
    } catch (error: any) {
      console.error('Error deleting vaccination schedule:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete vaccination schedule',
      };
    }
  }

  /**
   * Get vaccination count for a pet
   */
  async getVaccinationCount(petId: string): Promise<ApiResponse<number>> {
    try {
      const vaccinationsRef = collection(db, this.vaccinationsCollection);
      const q = query(vaccinationsRef, where('petId', '==', petId));

      const querySnapshot = await getDocs(q);

      return {
        success: true,
        data: querySnapshot.size,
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
   * Search vaccinations by type
   */
  async searchVaccinationsByType(
    userId: string,
    vaccineType: string
  ): Promise<ApiResponse<Vaccination[]>> {
    try {
      const vaccinationsRef = collection(db, this.vaccinationsCollection);
      const q = query(
        vaccinationsRef,
        where('userId', '==', userId),
        orderBy('dateAdministered', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const vaccinations: Vaccination[] = [];

      querySnapshot.forEach((doc) => {
        const vaccination = this.formatVaccinationData(doc.id, doc.data());
        if (
          vaccination.vaccineType
            .toLowerCase()
            .includes(vaccineType.toLowerCase())
        ) {
          vaccinations.push(vaccination);
        }
      });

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
   * Batch delete vaccinations
   */
  async deleteVaccinations(vaccinationIds: string[]): Promise<ApiResponse<null>> {
    try {
      const batch = writeBatch(db);

      for (const vaccinationId of vaccinationIds) {
        const vaccinationRef = doc(
          db,
          this.vaccinationsCollection,
          vaccinationId
        );
        batch.delete(vaccinationRef);
      }

      await batch.commit();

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
   * Format vaccination data from Firestore
   */
  private formatVaccinationData(id: string, data: any): Vaccination {
    return {
      id,
      userId: data.userId,
      petId: data.petId,
      vaccineType: data.vaccineType,
      veterinarian: data.veterinarian,
      clinic: data.clinic,
      dateAdministered: data.dateAdministered
        ? data.dateAdministered.toDate()
        : new Date(),
      nextDueDate: data.nextDueDate
        ? data.nextDueDate.toDate()
        : undefined,
      notes: data.notes,
      certificateUrl: data.certificateUrl,
      createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
      updatedAt: data.updatedAt ? data.updatedAt.toDate() : new Date(),
    };
  }
}

export default new VaccinationService();
