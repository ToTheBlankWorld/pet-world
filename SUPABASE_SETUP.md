# 🗄️ Pet World - Supabase Setup Guide

## Complete Supabase Configuration for Pet World App

This guide will help you set up Supabase for the Pet World React Native application.

---

## 📋 Prerequisites

- Supabase account (free at https://supabase.com)
- GitHub or Google account for Supabase signup
- Pet World project files ready
- Basic understanding of SQL (optional)

---

## 🚀 Step 1: Create Supabase Project

### 1.1 Sign Up / Login
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with GitHub or Google
4. Verify your email

### 1.2 Create New Project
1. In Supabase dashboard, click "New Project"
2. Fill in project details:
   - **Name**: pet-world-db
   - **Database Password**: Use a strong password (save it!)
   - **Region**: Choose closest to your location
   - **Pricing**: Free tier (sufficient for development)
3. Click "Create new project"
4. Wait for project initialization (2-3 minutes)

### 1.3 Get Your Credentials
1. In project dashboard, go to **Settings → API**
2. Copy and save:
   - **Project URL** (supabase_url)
   - **anon (public) Key** (supabase_anon_key)
3. Never share these keys!

---

## 🔐 Step 2: Enable Authentication

### 2.1 Setup Email/Password Auth
1. Go to **Authentication → Providers**
2. Enable **Email** provider
3. Configure settings:
   - Email confirmations: Enable (optional for development)
   - Double confirm email: Disable
   - Secure email change: Disable
4. Click "Save"

### 2.2 Configure Auth Settings
1. Go to **Authentication → Settings**
2. Set "Redirect URLs" (optional):
   - Add: `com.petworld://auth/callback`
   - Add: `http://localhost:19006`
3. Set JWT expiry: 3600 seconds (1 hour)
4. Save changes

---

## 📊 Step 3: Create Database Tables

### 3.1 Create Users Table
Go to **SQL Editor** and run:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  avatar TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own data
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);
```

### 3.2 Create Pets Table
```sql
CREATE TABLE pets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  breed VARCHAR(255) NOT NULL,
  species VARCHAR(50) NOT NULL,
  age INTEGER,
  weight DECIMAL(10, 2),
  color VARCHAR(100),
  photo_url TEXT,
  microchip_id VARCHAR(50),
  date_of_birth DATE,
  medical_history TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own pets" ON pets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own pets" ON pets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pets" ON pets
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own pets" ON pets
  FOR DELETE USING (auth.uid() = user_id);
```

### 3.3 Create Vaccinations Table
```sql
CREATE TABLE vaccinations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pet_id UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  vaccine_type VARCHAR(255) NOT NULL,
  veterinarian VARCHAR(255),
  clinic VARCHAR(255),
  date_administered DATE NOT NULL,
  next_due_date DATE,
  notes TEXT,
  certificate_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE vaccinations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own vaccinations" ON vaccinations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own vaccinations" ON vaccinations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own vaccinations" ON vaccinations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own vaccinations" ON vaccinations
  FOR DELETE USING (auth.uid() = user_id);
```

### 3.4 Create Health Records Table
```sql
CREATE TABLE health_records (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pet_id UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  veterinarian VARCHAR(255),
  clinic VARCHAR(255),
  date TIMESTAMP NOT NULL,
  attachments TEXT[],
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE health_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own health records" ON health_records
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own health records" ON health_records
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own health records" ON health_records
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own health records" ON health_records
  FOR DELETE USING (auth.uid() = user_id);
```

### 3.5 Create Lost Pets Table
```sql
CREATE TABLE lost_pets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pet_id UUID REFERENCES pets(id) ON DELETE SET NULL,
  pet_name VARCHAR(255) NOT NULL,
  pet_type VARCHAR(50) NOT NULL,
  breed VARCHAR(255),
  color VARCHAR(100),
  description TEXT NOT NULL,
  photo_url TEXT,
  last_seen_location JSONB,
  last_seen_date TIMESTAMP NOT NULL,
  reward_amount DECIMAL(10, 2),
  contact_phone VARCHAR(20) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  views INTEGER DEFAULT 0,
  is_found BOOLEAN DEFAULT FALSE,
  found_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE lost_pets ENABLE ROW LEVEL SECURITY;

-- Anyone can view lost pets
CREATE POLICY "Anyone can view lost pets" ON lost_pets
  FOR SELECT USING (true);

-- Users can create lost pet reports
CREATE POLICY "Users can create lost pet reports" ON lost_pets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update own lost pet reports
CREATE POLICY "Users can update own lost pet reports" ON lost_pets
  FOR UPDATE USING (auth.uid() = user_id);

-- Users can delete own lost pet reports
CREATE POLICY "Users can delete own lost pet reports" ON lost_pets
  FOR DELETE USING (auth.uid() = user_id);
```

### 3.6 Create Adoptions Table
```sql
CREATE TABLE adoptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  provider_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  age INTEGER NOT NULL,
  breed VARCHAR(255) NOT NULL,
  species VARCHAR(50) NOT NULL,
  photo_urls TEXT[],
  description TEXT NOT NULL,
  temperament TEXT,
  health_status VARCHAR(255),
  vaccinated BOOLEAN DEFAULT FALSE,
  neutered BOOLEAN DEFAULT FALSE,
  shelter_name VARCHAR(255) NOT NULL,
  shelter_contact VARCHAR(255),
  location VARCHAR(255),
  adoption_fee DECIMAL(10, 2),
  status VARCHAR(50) DEFAULT 'available',
  adopted_by UUID REFERENCES users(id),
  adopted_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE adoptions ENABLE ROW LEVEL SECURITY;

-- Anyone can view available adoptions
CREATE POLICY "Anyone can view available adoptions" ON adoptions
  FOR SELECT USING (status = 'available' OR auth.uid() = provider_id);

-- Providers can create listings
CREATE POLICY "Providers can create adoption listings" ON adoptions
  FOR INSERT WITH CHECK (auth.uid() = provider_id);

-- Providers can update own listings
CREATE POLICY "Providers can update own listings" ON adoptions
  FOR UPDATE USING (auth.uid() = provider_id);
```

### 3.7 Create Notifications Table
```sql
CREATE TABLE notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  data JSONB,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  read_at TIMESTAMP
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);
```

---

## 🪣 Step 4: Create Storage Buckets

Go to **Storage → Buckets** and create the following buckets:

### 4.1 User Avatars
1. Click "New Bucket"
2. Name: `user-avatars`
3. Privacy: **Public**
4. Create

### 4.2 Pet Photos
1. Click "New Bucket"
2. Name: `pet-photos`
3. Privacy: **Public**
4. Create

### 4.3 Health Records
1. Click "New Bucket"
2. Name: `health-records`
3. Privacy: **Private**
4. Create

### 4.4 Lost Pet Photos
1. Click "New Bucket"
2. Name: `lost-pet-photos`
3. Privacy: **Public**
4. Create

### 4.5 Adoption Photos
1. Click "New Bucket"
2. Name: `adoption-photos`
3. Privacy: **Public**
4. Create

---

## 🔒 Step 5: Configure Storage Policies

For each public bucket (`user-avatars`, `pet-photos`, `lost-pet-photos`, `adoption-photos`):

1. Go to **Storage → Policies**
2. Add a policy:
   - Click "New Policy"
   - Choose "For query or insert operations"
   - Enable for authenticated users
3. Add another policy for downloads:
   - Choose "For select operations"
   - Enable for all users (public)

For `health-records` (private):
1. Only authenticated users can upload
2. Only the owner can read their files

---

## 🔑 Step 6: Configure .env File

Create a `.env` file in your project root:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Replace with your actual credentials from **Settings → API**

---

## 🧪 Step 7: Test the Connection

Run this in your project:

```bash
npm start
```

Try registering a new account in the app. If successful, you should see:
1. New user in Supabase **Authentication → Users**
2. New record in `users` table in **SQL Editor**

---

## 📊 Database Schema Summary

| Table | Purpose |
|-------|---------|
| `users` | User profiles |
| `pets` | Pet information |
| `vaccinations` | Vaccination records |
| `health_records` | Medical history |
| `lost_pets` | Lost pet reports |
| `adoptions` | Adoption listings |
| `notifications` | User notifications |

---

## 🚨 Important Security Notes

✅ **Row Level Security (RLS) Enabled**: Users can only access their own data
✅ **Public Buckets**: Pet photos, lost pet photos are public for sharing
✅ **Private Buckets**: Health records stored privately
✅ **Authentication Required**: All tables require authenticated access

---

## 🐛 Troubleshooting

### Error: "PGRST301 jwt malformed"
**Solution**: Verify your `EXPO_PUBLIC_SUPABASE_ANON_KEY` is correct in `.env`

### Error: "Permission denied" when uploading files
**Solution**: 
- Check bucket policies are set to Public
- Verify storage RLS policies allow authenticated uploads
- Check file permissions in bucket settings

### Users can't create accounts
**Solution**:
- Enable Email provider in Authentication
- Check email configuration in Auth settings
- Verify users table has proper RLS policies

### Database queries return empty
**Solution**:
- Ensure RLS policies are created correctly
- Verify user is authenticated
- Check user_id matches in table records

---

## 📚 Useful SQL Queries

### View all users
```sql
SELECT id, email, name, created_at FROM users;
```

### View user's pets
```sql
SELECT * FROM pets WHERE user_id = 'user-id-here';
```

### View upcoming vaccinations
```sql
SELECT * FROM vaccinations 
WHERE next_due_date > NOW() 
ORDER BY next_due_date ASC;
```

### Delete a user (cascades to all related data)
```sql
DELETE FROM users WHERE id = 'user-id-here';
```

---

## 🔗 Useful Links

- Supabase Documentation: https://supabase.com/docs
- SQL Editor Guide: https://supabase.com/docs/guides/sql-editor
- Auth Documentation: https://supabase.com/docs/guides/auth
- Storage Guide: https://supabase.com/docs/guides/storage
- RLS Guide: https://supabase.com/docs/guides/auth/row-level-security

---

## ✅ Setup Checklist

- [ ] Supabase project created
- [ ] Authentication (Email) enabled
- [ ] All 7 database tables created
- [ ] RLS policies configured for all tables
- [ ] 5 storage buckets created
- [ ] Storage policies configured
- [ ] `.env` file created with credentials
- [ ] Connection tested with app signup
- [ ] Users table populated with test user
- [ ] Ready for development!

---

## 🎉 You're Ready!

Your Supabase backend is now fully configured for Pet World. The app can now:
- ✅ Register and authenticate users
- ✅ Store pet data
- ✅ Track vaccinations
- ✅ Store health records
- ✅ Report lost pets
- ✅ Browse adoptions
- ✅ Upload and store images

Start your development with:
```bash
npm start
```

Happy coding! 🐾