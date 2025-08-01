// src/components/AddPropertyModal.tsx
import * as React from 'react';
import { useState } from 'react';
import { X, Loader, User, Phone, Upload, Image as ImageIcon, Home, MapPin, DollarSign, FileText, Map, Sparkles, AlertCircle } from 'lucide-react';
import { PropertyFormData, PropertyType, FormErrors, ImagePreview, CloudinaryResponse } from '../types';

interface AddPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (propertyData: PropertyFormData) => Promise<void>;
  loading: boolean;
}

const AddPropertyModal: React.FC<AddPropertyModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  loading 
}) => {
  const [formData, setFormData] = useState<PropertyFormData>({
    name: '',
    type: 'Plot',
    price: '',
    location: '',
    description: '',
    ownerName: '',
    ownerPhone: '',
    latitude: '',
    longitude: ''
  });

  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([]);
  const [uploadingImages, setUploadingImages] = useState<boolean>(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [currentStep, setCurrentStep] = useState<number>(1);

  const propertyTypes: PropertyType[] = [
    'Plot', 'Shed', 'Retail Store', 'Plot Store', 'Commercial', 
    'Residential', 'Apartment', 'Villa', 'Office Space', 'Warehouse'
  ];

  // Function to upload image to Cloudinary
  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);
    formDataUpload.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET!);
    formDataUpload.append('folder', 'property-photos');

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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const files = Array.from(e.target.files || []);
    const totalImages = images.length + files.length;
    
    if (totalImages > 5) {
      setErrors(prev => ({ ...prev, images: 'You can upload maximum 5 images' }));
      return;
    }

    // Clear image error if it exists
    if (errors.images) {
      setErrors(prev => ({ ...prev, images: '' }));
    }

    // Add new images to state
    setImages(prev => [...prev, ...files]);

    // Create previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, {
          file,
          url: e.target?.result as string,
          id: Date.now() + Math.random()
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number): void => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    // Basic validation
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Property name is required';
    if (!formData.price || Number(formData.price) <= 0) newErrors.price = 'Valid price is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    
    // Phone validation if provided
    if (formData.ownerPhone && !/^[0-9+\-\s()]{10,15}$/.test(formData.ownerPhone.replace(/\s/g, ''))) {
      newErrors.ownerPhone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        setUploadingImages(true);
        
        // Upload all images to Cloudinary
        let imageUrls: string[] = [];
        if (images.length > 0) {
          const uploadPromises = images.map(image => uploadToCloudinary(image));
          imageUrls = await Promise.all(uploadPromises);
        }

        const coordinates = (formData.latitude && formData.longitude) ? {
          lat: parseFloat(formData.latitude as string),
          lng: parseFloat(formData.longitude as string)
        } : undefined;

        // Submit form with image URLs
        await onSubmit({
          ...formData,
          price: parseInt(formData.price as string),
          images: imageUrls,
          coordinates
        });
        
        // Reset form
        setFormData({
          name: '',
          type: 'Plot',
          price: '',
          location: '',
          description: '',
          ownerName: '',
          ownerPhone: '',
          latitude: '',
          longitude: ''
        });
        setImages([]);
        setImagePreviews([]);
        setErrors({});
        setCurrentStep(1);
        
      } catch (error) {
        setErrors({ submit: 'Failed to upload images. Please try again.' });
      } finally {
        setUploadingImages(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div 
        className="relative bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/20 animate-slideUp"
        style={{
          animation: 'slideUp 0.4s ease-out'
        }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center">
              <Home className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Add New Property</h2>
              <p className="text-sm text-gray-300">List your property with style</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center text-gray-300 hover:text-white transition-all duration-300 transform hover:scale-105"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Step Indicator */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-semibold transition-all duration-300 ${
                  currentStep >= step 
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' 
                    : 'bg-white/10 text-gray-400'
                }`}>
                  {step}
                </div>
                {step < 3 && (
                  <div className={`w-12 h-1 mx-2 rounded-full transition-all duration-300 ${
                    currentStep > step ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-white/20'
                  }`}></div>
                )}
              </div>
            ))}
          </div>

          {/* Property Information */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                <Home className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white">Property Information</h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Property Name *
                </label>
                <div className="relative">
                  <Home className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 backdrop-blur-sm transition-all duration-300 ${
                      errors.name ? 'border-red-400' : ''
                    }`}
                    placeholder="Enter property name"
                  />
                </div>
                {errors.name && (
                  <p className="text-red-400 text-xs mt-2 flex items-center gap-1 animate-shake">
                    <AlertCircle className="w-3 h-3" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Property Type *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 backdrop-blur-sm transition-all duration-300"
                >
                  {propertyTypes.map(type => (
                    <option key={type} value={type} className="bg-gray-800 text-white">{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Price (₹) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 backdrop-blur-sm transition-all duration-300 ${
                      errors.price ? 'border-red-400' : ''
                    }`}
                    placeholder="Enter price"
                    min="0"
                  />
                </div>
                {errors.price && (
                  <p className="text-red-400 text-xs mt-2 flex items-center gap-1 animate-shake">
                    <AlertCircle className="w-3 h-3" />
                    {errors.price}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Location *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 backdrop-blur-sm transition-all duration-300 ${
                      errors.location ? 'border-red-400' : ''
                    }`}
                    placeholder="Enter location"
                  />
                </div>
                {errors.location && (
                  <p className="text-red-400 text-xs mt-2 flex items-center gap-1 animate-shake">
                    <AlertCircle className="w-3 h-3" />
                    {errors.location}
                  </p>
                )}
              </div>
            </div>

            {/* Property Images Upload */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-200">
                Property Images (Up to 5 images)
              </label>
              
              {/* Upload Button */}
              <div className="flex items-center gap-4">
                <label 
                  htmlFor="property-images" 
                  className="cursor-pointer inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-2xl font-medium transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Images
                </label>
                <input
                  id="property-images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={images.length >= 5}
                />
                <div className="text-sm text-gray-300 bg-white/10 px-4 py-2 rounded-2xl backdrop-blur-sm">
                  {images.length}/5 images selected
                </div>
              </div>

              {errors.images && (
                <p className="text-red-400 text-xs flex items-center gap-1 animate-shake">
                  <AlertCircle className="w-3 h-3" />
                  {errors.images}
                </p>
              )}

              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={preview.id} className="relative group">
                      <img
                        src={preview.url}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-2xl border-2 border-white/20 transition-all duration-300 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform hover:scale-110 shadow-lg"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {images.length === 0 && (
                <div className="border-2 border-dashed border-white/30 rounded-2xl p-8 text-center bg-white/5 backdrop-blur-sm">
                  <ImageIcon className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                  <p className="text-gray-300 mb-2">No images selected</p>
                  <p className="text-sm text-gray-400">Upload up to 5 images to showcase your property</p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Property Description *
              </label>
              <div className="relative">
                <FileText className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className={`w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 backdrop-blur-sm transition-all duration-300 resize-none ${
                    errors.description ? 'border-red-400' : ''
                  }`}
                  placeholder="Describe your property, its features, and any additional details..."
                />
              </div>
              {errors.description && (
                <p className="text-red-400 text-xs mt-2 flex items-center gap-1 animate-shake">
                  <AlertCircle className="w-3 h-3" />
                  {errors.description}
                </p>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Contact Information</h3>
                <p className="text-sm text-gray-300">Optional - helps buyers reach you</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Display Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="ownerName"
                    value={formData.ownerName}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 backdrop-blur-sm transition-all duration-300"
                    placeholder="Your preferred display name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    name="ownerPhone"
                    value={formData.ownerPhone}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 backdrop-blur-sm transition-all duration-300 ${
                      errors.ownerPhone ? 'border-red-400' : ''
                    }`}
                    placeholder="+91 9876543210"
                  />
                </div>
                {errors.ownerPhone && (
                  <p className="text-red-400 text-xs mt-2 flex items-center gap-1 animate-shake">
                    <AlertCircle className="w-3 h-3" />
                    {errors.ownerPhone}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Geo Marker Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                <Map className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Geo Location</h3>
                <p className="text-sm text-gray-300">Optional - helps buyers find exact location</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Latitude</label>
                <input
                  type="number"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 backdrop-blur-sm transition-all duration-300"
                  placeholder="e.g. 28.6139"
                  step="any"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Longitude</label>
                <input
                  type="number"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 backdrop-blur-sm transition-all duration-300"
                  placeholder="e.g. 77.2090"
                  step="any"
                />
              </div>
            </div>
          </div>

          {errors.submit && (
            <div className="p-4 bg-red-500/10 border border-red-400/20 rounded-2xl animate-shake">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-sm text-red-300">{errors.submit}</p>
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 text-sm font-medium text-gray-300 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl transition-all duration-300 transform hover:scale-105"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploadingImages}
              className="flex-1 px-6 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading || uploadingImages ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  {uploadingImages ? 'Uploading Images...' : 'Adding Property...'}
                </>
              ) : (
                <>
                  <Home className="w-4 h-4" />
                  Add Property
                  <Sparkles className="w-4 h-4 opacity-70" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <style>{`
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
      `}</style>
    </div>
  );
};

export default AddPropertyModal;