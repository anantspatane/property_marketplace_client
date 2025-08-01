// src/components/PropertyCard.tsx
import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { MapPin, DollarSign, Eye, User, Phone, Mail, Crown, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Property, User as UserType } from '../types';

interface PropertyCardProps {
  property: Property;
  onView: (property: Property) => void;
  currentUser: UserType;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, onView }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const isOwner = property.isOwnProperty;
  const AUTO_SCROLL_INTERVAL = 4000; // 4 seconds per image
  const PROGRESS_UPDATE_INTERVAL = 50; // Update progress every 50ms
  
  // Handle both new multiple images format and old single image format
  const images = property.images && property.images.length > 0 
    ? property.images 
    : [property.image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&h=400&fit=crop'];

  // Auto-scroll functionality
  useEffect(() => {
    if (images.length <= 1 || isHovered) return;

    // Start progress animation
    setProgress(0);
    let currentProgress = 0;
    
    progressIntervalRef.current = setInterval(() => {
      currentProgress += (PROGRESS_UPDATE_INTERVAL / AUTO_SCROLL_INTERVAL) * 100;
      setProgress(currentProgress);
    }, PROGRESS_UPDATE_INTERVAL);

    // Auto-advance to next image
    intervalRef.current = setTimeout(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
      setProgress(0);
    }, AUTO_SCROLL_INTERVAL);

    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [currentImageIndex, images.length, isHovered]);

  // Reset progress when hovering
  useEffect(() => {
    if (isHovered) {
      setProgress(0);
      if (intervalRef.current) clearTimeout(intervalRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    }
  }, [isHovered]);

  const nextImage = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
    setProgress(0);
  };

  const prevImage = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    setProgress(0);
  };

  const handleCardClick = (): void => {
    onView(property);
  };
  
  return (
    <div 
      className="group relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden hover:border-white/30 transition-all duration-500 cursor-pointer transform hover:scale-[1.02] hover:-translate-y-2 shadow-lg hover:shadow-2xl hover:shadow-purple-500/20"
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      {/* Floating badges */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        {isOwner && (
          <div className="bg-gradient-to-r from-green-500/90 to-emerald-500/90 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center shadow-lg animate-pulse">
            <Crown className="w-3 h-3 mr-1" />
            My Property
          </div>
        )}
      </div>
      
      {/* Image carousel with enhanced styling */}
      <div className="h-56 relative overflow-hidden">
        <div 
          className="flex transition-transform duration-700 ease-out h-full"
          style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}
        >
          {images.map((image: string, index: number) => (
            <div key={index} className="min-w-full h-full relative">
              <img 
                src={image} 
                alt={`${property.name} - Image ${index + 1}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              />
              {/* Image overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          ))}
        </div>
        
        {/* Enhanced navigation arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black/30 backdrop-blur-sm text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-black/50 hover:scale-110 border border-white/20"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black/30 backdrop-blur-sm text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-black/50 hover:scale-110 border border-white/20"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
        
        {/* Enhanced progress bar and indicators */}
        {images.length > 1 && (
          <div className="absolute bottom-0 left-0 right-0 p-4">
            {/* Progress bars for each image */}
            <div className="flex space-x-1 mb-2">
              {images.map((_: string, index: number) => (
                <div key={index} className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
                  <div 
                    className={`h-full transition-all duration-300 rounded-full ${
                      index === currentImageIndex 
                        ? 'bg-gradient-to-r from-indigo-400 to-purple-400' 
                        : index < currentImageIndex 
                        ? 'bg-white/60' 
                        : 'bg-transparent'
                    }`}
                    style={{ 
                      width: index === currentImageIndex ? `${progress}%` : index < currentImageIndex ? '100%' : '0%',
                      transition: index === currentImageIndex ? 'none' : 'width 0.3s ease'
                    }}
                  />
                </div>
              ))}
            </div>
            
            {/* Image counter with enhanced styling */}
            <div className="flex justify-center">
              <div className="bg-black/40 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full border border-white/20 font-medium">
                {currentImageIndex + 1} / {images.length}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Enhanced content section */}
      <div className="p-6 space-y-4">
        {/* Header with title and type */}
        <div className="flex items-start justify-between">
          <h3 className="text-xl font-bold text-white truncate group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-indigo-200 group-hover:to-purple-200 group-hover:bg-clip-text transition-all duration-300">
            {property.name}
          </h3>
          <span className="text-xs bg-gradient-to-r from-indigo-500/80 to-purple-500/80 backdrop-blur-sm text-white px-3 py-1.5 rounded-full border border-white/20 font-medium ml-2 shrink-0">
            {property.type}
          </span>
        </div>
        
        {/* Location with icon animation */}
        <div className="flex items-center text-gray-200 group-hover:text-white transition-colors duration-300">
          <MapPin className="w-4 h-4 mr-2 flex-shrink-0 group-hover:text-indigo-300 group-hover:animate-pulse" />
          <span className="text-sm truncate">{property.location}</span>
        </div>
        
        {/* Enhanced price display */}
        <div className="flex items-center">
          <DollarSign className="w-5 h-5 mr-1 text-green-400 group-hover:animate-bounce" />
          <span className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
            {property.price?.toLocaleString()}
          </span>
        </div>
        
        {/* Description with fade effect */}
        <p className="text-gray-300 text-sm line-clamp-2 group-hover:text-gray-200 transition-colors duration-300">
          {property.description}
        </p>
        
        {/* Enhanced owner information */}
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 transition-all duration-300">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mr-3 group-hover:scale-110 transition-transform duration-300">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {property.owner?.displayName || 'Anonymous User'}
              </p>
              <div className="flex items-center gap-4 mt-1">
                {property.owner?.email && (
                  <div className="flex items-center text-xs text-gray-300 group-hover:text-gray-200 min-w-0 flex-1">
                    <Mail className="w-3 h-3 mr-1 flex-shrink-0" />
                    <span className="truncate" title={property.owner.email}>
                      {property.owner.email}
                    </span>
                  </div>
                )}
                {property.owner?.phone && (
                  <div className="flex items-center text-xs text-gray-300 group-hover:text-gray-200">
                    <Phone className="w-3 h-3 mr-1 flex-shrink-0" />
                    <span>{property.owner.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Enhanced CTA button */}
        <button
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
            e.stopPropagation();
            onView(property);
          }}
          className="w-full bg-gradient-to-r from-indigo-500/80 to-purple-500/80 hover:from-indigo-500 hover:to-purple-500 backdrop-blur-sm text-white py-3 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center font-semibold border border-white/20 hover:border-white/30 hover:shadow-lg hover:shadow-purple-500/25 group-hover:transform group-hover:scale-105"
        >
          <Eye className="w-4 h-4 mr-2 group-hover:animate-pulse" />
          View Details
          <div className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Star className="w-4 h-4" />
          </div>
        </button>
      </div>
      
      {/* Subtle glow effect */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </div>
  );
};

export default PropertyCard;