// src/components/PropertyModal.tsx
import * as React from 'react';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { X, Home, MapPin, DollarSign, User, Phone, Mail, Crown, Calendar, Edit, Trash2, Sparkles } from 'lucide-react';
import { GoogleMap, Marker } from '@react-google-maps/api';
import { Property} from '../types';
import { Timestamp } from 'firebase/firestore';

interface PropertyModalProps {
  property: Property | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (property: Property) => void;
  onDelete?: (property: Property) => void;
}

const PropertyModal: React.FC<PropertyModalProps> = ({ 
  property, 
  isOpen, 
  onClose, 
  onEdit, 
  onDelete 
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const [showImageGallery, setShowImageGallery] = useState<boolean>(false);
  const [imageTransition, setImageTransition] = useState<boolean>(false);
  const [imageLoadError, setImageLoadError] = useState<boolean>(false);

  // Memoize images array to avoid recreation on every render
  const images = useMemo(() => {
    if (!property) return [];
    
    if (property.images && property.images.length > 0) {
      return property.images;
    }
    
    return [property.image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=300&fit=crop'];
  }, [property]);

  // Auto-advance images every 4 seconds
  useEffect(() => {
    if (!property || !images || images.length <= 1) return;

    const interval = setInterval(() => {
      setImageTransition(true);
      setTimeout(() => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
        setImageTransition(false);
      }, 150);
    }, 4000);

    return () => clearInterval(interval);
  }, [property, images.length]);

  // Reset image index when modal opens/closes or property changes
  useEffect(() => {
    if (isOpen) {
      setCurrentImageIndex(0);
      setImageTransition(false);
      setImageLoadError(false);
    }
  }, [isOpen, property?.id]);

  // Memoize map configuration
  const mapConfig = useMemo(() => {
    const containerStyle: React.CSSProperties = {
      width: '100%',
      height: '100%'
    };

    // Default coordinates (e.g., center of India) if property has no coordinates
    const defaultCenter = {
      lat: 20.5937,
      lng: 78.9629
    };
    
    const hasCoordinates = property?.coordinates?.lat && property?.coordinates?.lng;

    const markerPosition = property?.coordinates
      ? { lat: property.coordinates.lat, lng: property.coordinates.lng }
      : null;

    const mapCenter = hasCoordinates ? markerPosition : defaultCenter;

    return {
      containerStyle,
      defaultCenter,
      hasCoordinates,
      markerPosition,
      mapCenter
    };
  }, [property?.coordinates]);

  const isOwner = property?.isOwnProperty || false;

  const formatDate = useCallback((timestamp: Timestamp | Date): string => {
    if (!timestamp) return 'N/A';

    try {
      const date = (timestamp as any).toDate
        ? (timestamp as Timestamp).toDate()
        : new Date((timestamp as any)._seconds * 1000);

      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'N/A';
    }
  }, []);

  const handleContactOwner = useCallback((): void => {
    if (property?.owner?.email) {
      const subject = encodeURIComponent(`Inquiry about ${property.name}`);
      const body = encodeURIComponent(`Hello ${property.owner.displayName},\n\nI am interested in your property "${property.name}" located in ${property.location}.\n\nCould you please provide more details?\n\nThank you!`);
      window.open(`mailto:${property.owner.email}?subject=${subject}&body=${body}`);
    }
  }, [property]);

  const handleCallOwner = useCallback((): void => {
    if (property?.owner?.phone) {
      window.open(`tel:${property.owner.phone}`);
    }
  }, [property]);

  const changeImage = useCallback((newIndex: number): void => {
    if (newIndex === currentImageIndex) return;
    
    setImageTransition(true);
    setTimeout(() => {
      setCurrentImageIndex(newIndex);
      setImageTransition(false);
    }, 150);
  }, [currentImageIndex]);

  const openImageGallery = useCallback((): void => {
    setShowImageGallery(true);
  }, []);

  const closeImageGallery = useCallback((): void => {
    setShowImageGallery(false);
  }, []);

  const handleImageError = useCallback(() => {
    setImageLoadError(true);
  }, []);

  // Early return if modal is not open or no property
  if (!isOpen || !property) return null;

  // If showing image gallery, show only the gallery
  if (showImageGallery) {
    return (
      <div className="fixed inset-0 bg-black/95 backdrop-blur-sm flex items-center justify-center z-[60] animate-fadeIn">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-32 sm:w-64 h-32 sm:h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-48 sm:w-96 h-48 sm:h-96 bg-blue-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="relative w-full h-full flex items-center justify-center p-2 sm:p-4">
          {/* Close Gallery Button */}
          <button
            onClick={closeImageGallery}
            className="absolute top-4 right-4 w-10 h-10 sm:w-12 sm:h-12 bg-white/10 hover:bg-white/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-white hover:text-gray-200 transition-all duration-300 transform hover:scale-105 backdrop-blur-sm z-10"
            aria-label="Close gallery"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          
          {/* Main Gallery Image */}
          <div className="relative max-w-full max-h-full px-8 sm:px-12">
            <div className="relative overflow-hidden rounded-xl sm:rounded-2xl">
              {imageLoadError ? (
                <div className="w-full h-[80vh] bg-gray-800 flex items-center justify-center text-white">
                  <p>Failed to load image</p>
                </div>
              ) : (
                <img
                  src={images[currentImageIndex]}
                  alt={`${property.name} - Image ${currentImageIndex + 1}`}
                  className={`max-w-full max-h-[80vh] sm:max-h-full object-contain shadow-2xl transition-all duration-300 ${
                    imageTransition ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
                  }`}
                  onError={handleImageError}
                />
              )}
            </div>
          </div>
          
          {/* Image Counter and Thumbnails */}
          <div className="absolute bottom-4 sm:bottom-6 left-1/2 transform -translate-x-1/2 text-center">
            <div className="text-white mb-3 sm:mb-4 bg-black/50 backdrop-blur-sm px-3 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl font-medium text-sm sm:text-base">
              {currentImageIndex + 1} of {images.length}
            </div>
            
            {/* Gallery Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 sm:gap-3 justify-center max-w-xs sm:max-w-md overflow-x-auto px-4">
                {images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => changeImage(index)}
                    className={`flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all duration-300 transform hover:scale-105 ${
                      index === currentImageIndex 
                        ? 'border-blue-400 shadow-lg shadow-blue-400/50 scale-105' 
                        : 'border-white/30 hover:border-white/60'
                    }`}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img
                      src={image}
                      alt={`Gallery thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Otherwise show the main property modal
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-40 animate-fadeIn">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/6 left-1/6 w-48 sm:w-72 h-48 sm:h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/6 right-1/6 w-64 sm:w-96 h-64 sm:h-96 bg-purple-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-48 sm:w-64 h-48 sm:h-64 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div 
        className="relative bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl max-w-7xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto border border-white/20 animate-slideUp"
        role="dialog"
        aria-modal="true"
        aria-labelledby="property-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-white/10">
          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl sm:rounded-3xl flex items-center justify-center flex-shrink-0">
              <Home className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="property-modal-title" className="text-lg sm:text-2xl font-bold text-white truncate">{property.name}</h2>
              <p className="text-xs sm:text-sm text-gray-300 flex items-center gap-2 truncate">
                <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate">{property.location}</span>
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-6 flex-shrink-0">
            {isOwner && (
              <div className="hidden sm:flex ml-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-2xl text-sm font-semibold items-center gap-2 shadow-lg">
                <Crown className="w-4 h-4" />
                Your Property
              </div>
            )}
            
            <div className="flex items-center gap-2 sm:gap-3">
              {isOwner && onEdit && (
                <button
                  onClick={() => onEdit(property)}
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/10 hover:bg-blue-500/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-gray-300 hover:text-blue-400 transition-all duration-300 transform hover:scale-105"
                  title="Edit Property"
                  aria-label="Edit Property"
                >
                  <Edit className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}
              {isOwner && onDelete && (
                <button
                  onClick={() => onDelete(property)}
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/10 hover:bg-red-500/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-gray-300 hover:text-red-400 transition-all duration-300 transform hover:scale-105"
                  title="Delete Property"
                  aria-label="Delete Property"
                >
                  <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}
              <button 
                onClick={onClose} 
                className="w-8 h-8 sm:w-10 sm:h-10 bg-white/10 hover:bg-white/20 rounded-xl sm:rounded-2xl flex items-center justify-center text-gray-300 hover:text-white transition-all duration-300 transform hover:scale-105"
                aria-label="Close modal"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Owner Badge */}
        {isOwner && (
          <div className="sm:hidden mx-4 mt-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-2xl text-sm font-semibold flex items-center gap-2 shadow-lg w-fit">
            <Crown className="w-4 h-4" />
            Your Property
          </div>
        )}
        
        <div className="p-4 sm:p-6">
          <div className="grid lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Property Images Gallery */}
            <div className="space-y-3 sm:space-y-4">
              <div className="relative group">
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/20 shadow-2xl">
                  {imageLoadError ? (
                    <div className="w-full h-64 sm:h-96 bg-gray-800 flex items-center justify-center text-white">
                      <p>Failed to load image</p>
                    </div>
                  ) : (
                    <img
                      src={images[currentImageIndex]}
                      alt={`${property.name} - Image ${currentImageIndex + 1}`}
                      className={`w-full h-64 sm:h-96 object-cover cursor-pointer transition-all duration-300 ${
                        imageTransition ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
                      } group-hover:scale-[1.02]`}
                      onClick={openImageGallery}
                      onError={handleImageError}
                    />
                  )}
                  
                  {/* Elegant overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
                  
                  {/* Auto-slide indicator */}
                  {images.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                      {images.map((_: string, index: number) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full transition-all duration-300 ${
                            index === currentImageIndex 
                              ? 'bg-white shadow-lg scale-125' 
                              : 'bg-white/50 hover:bg-white/80'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Thumbnail strip - now clickable to jump to specific image */}
              {images.length > 1 && (
                <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2">
                  {images.map((image: string, index: number) => (
                    <button
                      key={index}
                      onClick={() => changeImage(index)}
                      className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all duration-300 transform hover:scale-105 ${
                        index === currentImageIndex 
                          ? 'border-blue-400 shadow-lg shadow-blue-400/50 scale-105' 
                          : 'border-white/30 hover:border-white/60'
                      }`}
                      aria-label={`View image ${index + 1}`}
                    >
                      <img
                        src={image}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Property Details */}
            <div className="space-y-4 sm:space-y-6">
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-white/20">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-3 sm:mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
                  Property Details
                </h3>
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl sm:rounded-2xl">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <Home className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
                      <span className="text-xs sm:text-sm text-gray-300">Type</span>
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-white bg-blue-500/20 px-2 py-1 sm:px-3 sm:py-1 rounded-lg sm:rounded-xl">{property.type}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl sm:rounded-2xl">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
                      <span className="text-xs sm:text-sm text-gray-300">Price</span>
                    </div>
                    <span className="text-sm sm:text-lg font-bold text-green-400">{property.price?.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl sm:rounded-2xl">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" />
                      <span className="text-xs sm:text-sm text-gray-300">Posted</span>
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-white">{formatDate(property.createdAt)}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-white/20">
                <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
                  Description
                </h4>
                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">{property.description}</p>
              </div>
            </div>
          </div>
          
          {/* Owner Information */}
          <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-gradient-to-r from-white/5 to-white/10 backdrop-blur-sm rounded-2xl sm:rounded-3xl border border-white/20">
            <h4 className="font-bold text-white mb-4 sm:mb-6 flex items-center gap-2">
              <User className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-400" />
              Property Owner
            </h4>
            <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl sm:rounded-3xl flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-lg flex-shrink-0">
                  {property.owner?.displayName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-white text-sm sm:text-lg truncate">{property.owner?.displayName || 'Anonymous User'}</p>
                  {property.owner?.email && (
                    <p className="text-xs sm:text-sm text-gray-300 flex items-center gap-2 mt-1 truncate">
                      <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="truncate">{property.owner.email}</span>
                    </p>
                  )}
                  {property.owner?.phone && (
                    <p className="text-xs sm:text-sm text-gray-300 flex items-center gap-2 mt-1">
                      <Phone className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      {property.owner.phone}
                    </p>
                  )}
                </div>
              </div>
              
              {!isOwner && (
                <div className="flex flex-col gap-2 sm:gap-3">
                  {property.owner?.email && (
                    <button
                      onClick={handleContactOwner}
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white py-2 sm:py-3 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg"
                    >
                      <Mail className="w-3 h-3 sm:w-4 sm:h-4" />
                      Send Email
                    </button>
                  )}
                  {property.owner?.phone && (
                    <button
                      onClick={handleCallOwner}
                      className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-2 sm:py-3 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg"
                    >
                      <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
                      Call Now
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {/* Location Map */}
          <div className="mt-6 sm:mt-8 bg-white/5 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-white/20">
            <h4 className="font-bold text-white mb-3 sm:mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-red-400" />
              Location Map
            </h4>
            <div className="h-60 sm:h-80 bg-gray-900/50 rounded-xl sm:rounded-2xl overflow-hidden border border-white/10">
              {mapConfig.mapCenter && (
                <GoogleMap
                  mapContainerStyle={mapConfig.containerStyle}
                  center={mapConfig.mapCenter}
                  zoom={mapConfig.hasCoordinates ? 15 : 5}
                  options={{
                    streetViewControl: false,
                    mapTypeControl: false,
                  }}
                >
                  {mapConfig.markerPosition && <Marker position={mapConfig.markerPosition} />}
                </GoogleMap>
              )}
            </div>
            {!mapConfig.hasCoordinates && (
              <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-red-500/10 border border-red-400/20 rounded-xl sm:rounded-2xl">
                <p className="text-xs sm:text-sm text-red-300 flex items-center gap-2">
                  <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                  Seller didn't provide the geolocation. Please contact the owner for accurate location.
                </p>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex justify-end p-4 sm:p-6 border-t border-white/10">
          <button 
            onClick={onClose} 
            className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white py-2 sm:py-3 px-6 sm:px-8 rounded-xl sm:rounded-2xl transition-all duration-300 transform hover:scale-105 font-medium text-sm sm:text-base"
          >
            Close
          </button>
        </div>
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
        
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default PropertyModal;