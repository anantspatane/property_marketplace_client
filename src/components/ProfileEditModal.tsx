// src/components/ProfileEditModal.tsx
import * as React from 'react';
import { useState, useEffect } from 'react';
import { X, User, Upload, Camera, Sparkles, Save, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { api } from '../services/api';
import { User as UserType, ProfileFormData, CloudinaryResponse } from '../types';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserType;
  onProfileUpdate: (updatedData: any) => Promise<void>;
}

const ProfileEditModal: React.FC<ProfileEditModalProps> = (props) => {
  const { isOpen, onClose, user, onProfileUpdate } = props;
  const [formData, setFormData] = useState<ProfileFormData>({
    displayName: '',
    address: '',
    photoURL: ''
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  // Initialize form data when modal opens or user changes
  useEffect(() => {
    if (isOpen && user) {
      setFormData({
        displayName: user.displayName || '',
        address: (user as any).address || '',
        photoURL: user.photoURL || ''
      });
      setPhotoPreview(user.photoURL || null);
      setPhoto(null);
      setError('');
      setSuccess('');
    }
  }, [isOpen, user]);

  // Handle photo file selection
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  // Upload image to Cloudinary
  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);
    formDataUpload.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET!);
    formDataUpload.append('folder', 'profile-photos');

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formDataUpload,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to upload image');
      }

      const data: CloudinaryResponse = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw new Error('Failed to upload image to Cloudinary');
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      let photoURL = formData.photoURL;

      // Upload new photo if selected
      if (photo) {
        photoURL = await uploadToCloudinary(photo);
      }

      // Prepare update data
      const updateData: ProfileFormData = {
        displayName: formData.displayName.trim(),
        address: formData.address.trim(),
        photoURL: photoURL
      };

      // Update profile via API
      await api.updateUserProfile(updateData);

      setSuccess('Profile updated successfully!');
      
      // Notify parent component about the update
      if (onProfileUpdate) {
        await onProfileUpdate(updateData);
      }

      // Close modal after a short delay
      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Failed to update profile: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Don't render if modal is not open
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div 
        className="relative bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-white/20 animate-slideUp"
        style={{
          animation: 'slideUp 0.4s ease-out'
        }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Edit Profile</h2>
              <p className="text-sm text-gray-300">Update your information</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center text-gray-300 hover:text-white transition-all duration-300 transform hover:scale-105"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Profile Photo Section */}
          <div className="text-center">
            <label className="block text-sm font-medium text-gray-200 mb-4">
              Profile Photo
            </label>
            <div className="flex flex-col items-center space-y-4">
              <div className="relative group">
                {photoPreview ? (
                  <img 
                    src={photoPreview} 
                    alt="Profile Preview" 
                    className="w-24 h-24 rounded-3xl object-cover border-4 border-white/20 shadow-xl group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white border-4 border-white/20 shadow-xl group-hover:scale-105 transition-transform duration-300">
                    <User className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
              
              <label 
                htmlFor="photo-upload" 
                className="cursor-pointer inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-2xl font-medium transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <Upload className="w-4 h-4 mr-2" />
                Change Photo
              </label>
              <input 
                id="photo-upload" 
                name="photo-upload" 
                type="file" 
                className="sr-only" 
                onChange={handlePhotoChange} 
                accept="image/*" 
              />
            </div>
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Display Name *
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleInputChange}
                required
                className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 backdrop-blur-sm transition-all duration-300"
                placeholder="Enter your display name"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 backdrop-blur-sm transition-all duration-300 resize-none"
              placeholder="Enter your address (optional)"
            />
          </div>

          {/* Email (Read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Email
            </label>
            <input
              type="email"
              value={user?.email || ''}
              readOnly
              className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-gray-400 cursor-not-allowed backdrop-blur-sm"
            />
            <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Email cannot be changed
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div 
              className="p-4 bg-red-500/10 border border-red-400/20 rounded-2xl animate-shake"
              style={{
                animation: 'shake 0.5s ease-in-out'
              }}
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div 
              className="p-4 bg-green-500/10 border border-green-400/20 rounded-2xl animate-fadeIn"
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <p className="text-sm text-green-300">{success}</p>
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-3 text-sm font-medium text-gray-300 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.displayName.trim()}
              className="px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Update Profile
                  <Sparkles className="w-4 h-4 opacity-70" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(30px) scale(0.95);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
          }
        `
      }} />
    </div>
  );
};

export default ProfileEditModal;