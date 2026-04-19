// Email validation
export const validateEmail = (email: string): { valid: boolean; error?: string } => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    return { valid: false, error: 'Email is required' };
  }
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }
  return { valid: true };
};

// Password validation
export const validatePassword = (password: string): { valid: boolean; error?: string } => {
  if (!password) {
    return { valid: false, error: 'Password is required' };
  }
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one number' };
  }
  return { valid: true };
};

// Name validation
export const validateName = (name: string): { valid: boolean; error?: string } => {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Name is required' };
  }
  if (name.trim().length < 2) {
    return { valid: false, error: 'Name must be at least 2 characters' };
  }
  if (name.trim().length > 50) {
    return { valid: false, error: 'Name must not exceed 50 characters' };
  }
  return { valid: true };
};

// Phone validation
export const validatePhone = (phone: string): { valid: boolean; error?: string } => {
  const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
  if (!phone) {
    return { valid: false, error: 'Phone number is required' };
  }
  if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
    return { valid: false, error: 'Invalid phone number format' };
  }
  return { valid: true };
};

// Pet name validation
export const validatePetName = (name: string): { valid: boolean; error?: string } => {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Pet name is required' };
  }
  if (name.trim().length < 1) {
    return { valid: false, error: 'Pet name is required' };
  }
  if (name.trim().length > 30) {
    return { valid: false, error: 'Pet name must not exceed 30 characters' };
  }
  return { valid: true };
};

// Breed validation
export const validateBreed = (breed: string): { valid: boolean; error?: string } => {
  if (!breed || breed.trim().length === 0) {
    return { valid: false, error: 'Breed is required' };
  }
  if (breed.trim().length > 50) {
    return { valid: false, error: 'Breed must not exceed 50 characters' };
  }
  return { valid: true };
};

// Age validation
export const validateAge = (age: number | string): { valid: boolean; error?: string } => {
  const ageNum = typeof age === 'string' ? parseInt(age, 10) : age;
  if (isNaN(ageNum)) {
    return { valid: false, error: 'Age must be a valid number' };
  }
  if (ageNum < 0) {
    return { valid: false, error: 'Age cannot be negative' };
  }
  if (ageNum > 50) {
    return { valid: false, error: 'Age must be less than 50 years' };
  }
  return { valid: true };
};

// Weight validation
export const validateWeight = (weight: number | string): { valid: boolean; error?: string } => {
  const weightNum = typeof weight === 'string' ? parseFloat(weight) : weight;
  if (isNaN(weightNum)) {
    return { valid: false, error: 'Weight must be a valid number' };
  }
  if (weightNum <= 0) {
    return { valid: false, error: 'Weight must be greater than 0' };
  }
  if (weightNum > 200) {
    return { valid: false, error: 'Weight seems too high' };
  }
  return { valid: true };
};

// Date validation
export const validateDate = (date: Date | string): { valid: boolean; error?: string } => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) {
    return { valid: false, error: 'Invalid date' };
  }
  if (dateObj > new Date()) {
    return { valid: false, error: 'Date cannot be in the future' };
  }
  return { valid: true };
};

// Future date validation (for due dates, appointments)
export const validateFutureDate = (date: Date | string): { valid: boolean; error?: string } => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(dateObj.getTime())) {
    return { valid: false, error: 'Invalid date' };
  }
  if (dateObj <= new Date()) {
    return { valid: false, error: 'Date must be in the future' };
  }
  return { valid: true };
};

// Vaccine type validation
export const validateVaccineType = (vaccineType: string): { valid: boolean; error?: string } => {
  if (!vaccineType || vaccineType.trim().length === 0) {
    return { valid: false, error: 'Vaccine type is required' };
  }
  if (vaccineType.trim().length > 50) {
    return { valid: false, error: 'Vaccine type must not exceed 50 characters' };
  }
  return { valid: true };
};

// Description validation
export const validateDescription = (description: string, minLength: number = 10, maxLength: number = 1000): { valid: boolean; error?: string } => {
  if (!description || description.trim().length === 0) {
    return { valid: false, error: 'Description is required' };
  }
  if (description.trim().length < minLength) {
    return { valid: false, error: `Description must be at least ${minLength} characters` };
  }
  if (description.trim().length > maxLength) {
    return { valid: false, error: `Description must not exceed ${maxLength} characters` };
  }
  return { valid: true };
};

// Title validation
export const validateTitle = (title: string): { valid: boolean; error?: string } => {
  if (!title || title.trim().length === 0) {
    return { valid: false, error: 'Title is required' };
  }
  if (title.trim().length < 3) {
    return { valid: false, error: 'Title must be at least 3 characters' };
  }
  if (title.trim().length > 100) {
    return { valid: false, error: 'Title must not exceed 100 characters' };
  }
  return { valid: true };
};

// Location validation
export const validateLocation = (latitude: number, longitude: number): { valid: boolean; error?: string } => {
  if (isNaN(latitude) || isNaN(longitude)) {
    return { valid: false, error: 'Invalid location coordinates' };
  }
  if (latitude < -90 || latitude > 90) {
    return { valid: false, error: 'Invalid latitude' };
  }
  if (longitude < -180 || longitude > 180) {
    return { valid: false, error: 'Invalid longitude' };
  }
  return { valid: true };
};

// Reward amount validation
export const validateRewardAmount = (amount: number | string): { valid: boolean; error?: string } => {
  if (amount === '' || amount === null || amount === undefined) {
    return { valid: true }; // Optional field
  }
  const amountNum = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(amountNum)) {
    return { valid: false, error: 'Reward amount must be a valid number' };
  }
  if (amountNum < 0) {
    return { valid: false, error: 'Reward amount cannot be negative' };
  }
  if (amountNum > 1000000) {
    return { valid: false, error: 'Reward amount seems too high' };
  }
  return { valid: true };
};

// Batch validation for login
export const validateLoginForm = (email: string, password: string): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};
  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(password);

  if (!emailValidation.valid) {
    errors.email = emailValidation.error || 'Invalid email';
  }
  if (!passwordValidation.valid) {
    errors.password = passwordValidation.error || 'Invalid password';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Batch validation for registration
export const validateRegisterForm = (email: string, password: string, confirmPassword: string, displayName: string): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(password);
  const nameValidation = validateName(displayName);

  if (!emailValidation.valid) {
    errors.email = emailValidation.error || 'Invalid email';
  }
  if (!passwordValidation.valid) {
    errors.password = passwordValidation.error || 'Invalid password';
  }
  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  if (!nameValidation.valid) {
    errors.displayName = nameValidation.error || 'Invalid name';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Batch validation for add pet
export const validateAddPetForm = (name: string, breed: string, age: number | string): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  const nameValidation = validatePetName(name);
  const breedValidation = validateBreed(breed);
  const ageValidation = validateAge(age);

  if (!nameValidation.valid) {
    errors.name = nameValidation.error || 'Invalid pet name';
  }
  if (!breedValidation.valid) {
    errors.breed = breedValidation.error || 'Invalid breed';
  }
  if (!ageValidation.valid) {
    errors.age = ageValidation.error || 'Invalid age';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// Batch validation for lost pet report
export const validateLostPetForm = (petName: string, description: string, phone: string, latitude: number, longitude: number): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  const nameValidation = validatePetName(petName);
  const descriptionValidation = validateDescription(description, 20, 500);
  const phoneValidation = validatePhone(phone);
  const locationValidation = validateLocation(latitude, longitude);

  if (!nameValidation.valid) {
    errors.petName = nameValidation.error || 'Invalid pet name';
  }
  if (!descriptionValidation.valid) {
    errors.description = descriptionValidation.error || 'Invalid description';
  }
  if (!phoneValidation.valid) {
    errors.phone = phoneValidation.error || 'Invalid phone';
  }
  if (!locationValidation.valid) {
    errors.location = locationValidation.error || 'Invalid location';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};
