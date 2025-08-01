// src/App.tsx
import * as React from 'react';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, Filter, Plus, Loader, Home, Users, Sparkles, TrendingUp, Heart } from 'lucide-react';
import PropertyCard from './components/PropertyCard';
import PropertyModal from './components/PropertyModal';
import AddPropertyModal from './components/AddPropertyModal';
import Auth from './components/Auth';
import { api } from './services/api';
import { auth } from './firebase';
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { LoadScript } from '@react-google-maps/api';
import ProfileDropdown from './components/ProfileDropdown';
import { Property, PropertyFormData } from './types';
import logoSvg from './assets/logo.svg';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  useEffect(() => {
    console.log('Setting up auth state listener...');
    const unsubscribe = onAuthStateChanged(auth, (currentUser: User | null) => {
      console.log('Auth state changed:', currentUser ? {
        uid: currentUser.uid,
        email: currentUser.email,
        emailVerified: currentUser.emailVerified
      } : null);
      setUser(currentUser);
      setAuthLoading(false);
    });
    
    // Cleanup subscription on unmount
    return () => {
      console.log('Cleaning up auth listener');
      unsubscribe();
    };
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        <div className="relative flex items-center space-x-4">
          <div className="flex items-center space-x-4">
            <Loader className="w-8 h-8 animate-spin text-white" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY!}>
      {user ? <PropertyDashboard user={user} /> : <Auth />}
    </LoadScript>
  );
};

// Main App Component
interface PropertyDashboardProps {
  user: User;
}

const PropertyDashboard: React.FC<PropertyDashboardProps> = (props) => {
  const { user } = props;
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [addLoading, setAddLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('All');
  const [filterOwnership, setFilterOwnership] = useState<string>('All');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Test API connection
  const testConnection = async (): Promise<void> => {
    try {
      console.log('Testing API connection...');
      const health = await api.healthCheck();
      console.log('Health check passed:', health);
    } catch (error) {
      console.error('Health check failed:', error);
    }
  };

  // Fetch properties from API - Always fetch all properties, filter client-side
  const fetchProperties = async (): Promise<void> => {
    try {
      console.log('Starting fetchProperties...');
      setLoading(true);
      setError(null);
      
      // Ensure user is authenticated and token is available
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      console.log('User is authenticated:', user.uid);
      
      // Wait for user to be fully loaded and token to be ready
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log('Calling api.getProperties...');
      // Always fetch all properties - we'll filter client-side
      const data = await api.getProperties(false);
      console.log('Properties fetched successfully:', data);
      
      setProperties(data);
    } catch (error) {
      console.error('Error in fetchProperties:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setError(`Failed to fetch properties: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Add new property
  const handleAddProperty = async (propertyData: PropertyFormData): Promise<void> => {
    try {
      console.log('Adding new property:', propertyData);
      setAddLoading(true);
      setError(null);
      
      await api.createProperty(propertyData);
      console.log('Property created successfully');
      
      // Refresh all properties
      await fetchProperties();
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding property:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setError(`Failed to add property: ${errorMessage}`);
    } finally {
      setAddLoading(false);
    }
  };
  
  const handleSignOut = async (): Promise<void> => {
    try {
      console.log('Signing out...');
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  // Handle ownership filter change - Now only changes filter state
  const handleOwnershipFilterChange = (newFilter: string): void => {
    console.log('Changing ownership filter to:', newFilter);
    setFilterOwnership(newFilter);
  };

  // Client-side filtering logic - Fixed to properly handle "My Properties"
  useEffect(() => {
    console.log('Applying filters...', { filterOwnership, filterType, searchTerm, userUid: user?.uid });
    let filtered = [...properties];
    
    // Apply ownership filter FIRST - this is the key fix
    if (filterOwnership === 'My Properties') {
      filtered = filtered.filter(property => {
        const isOwner = property.owner?.uid === user?.uid;
        console.log('Property ownership check:', {
          propertyId: property.id,
          propertyName: property.name,
          ownerUid: property.owner?.uid,
          currentUserUid: user?.uid,
          isOwner
        });
        return isOwner;
      });
    }

    
    // Apply type filter
    if (filterType !== 'All') {
      filtered = filtered.filter(property => property.type === filterType);
    }
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(property =>
        property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.owner?.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.owner?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    console.log('Filtered properties:', filtered.length, 'out of', properties.length);
    setFilteredProperties(filtered);
  }, [properties, filterType, searchTerm, filterOwnership, user?.uid]);

  // Initialize data on component mount - only when user is available
  useEffect(() => {
    if (user) {
      console.log('User available, testing connection and fetching properties...');
      testConnection();
      
      // Add a delay to ensure Firebase is fully initialized
      const timer = setTimeout(() => {
        fetchProperties(); // Fetch all properties once
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [user]);

  const propertyTypes = ['All', ...new Set(properties.map(p => p.type))];
  // Fix: Calculate my properties count based on current user ID
  const myPropertiesCount = properties.filter(p => 
    p.owner?.uid === user?.uid
  ).length;

  const allPropertiesCount = properties.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 relative overflow-x-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-pink-500/15 rounded-full blur-3xl animate-pulse delay-2000"></div>
        
        {/* Floating particles */}
        <div className="absolute top-1/3 left-1/5 w-2 h-2 bg-white/20 rounded-full animate-float"></div>
        <div className="absolute top-2/3 right-1/3 w-3 h-3 bg-purple-400/30 rounded-full animate-float-delay-1"></div>
        <div className="absolute bottom-1/3 left-2/3 w-2 h-2 bg-pink-400/30 rounded-full animate-float-delay-2"></div>
      </div>

      {/* Header - INCREASED Z-INDEX */}
      <header className="relative z-50 bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div className="flex items-center min-w-0 flex-1">
              <div className="flex items-center gap-2 sm:gap-4 group min-w-0">
                <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transform rotate-12 group-hover:rotate-0 transition-transform duration-300 cursor-pointer shadow-lg flex-shrink-0 bg-transparent backdrop-blur-sm border-2 border-white/30 hover:border-white/50">
                  <img 
                    src={logoSvg} 
                    alt="Logo" 
                    className="w-4 h-4 sm:w-6 sm:h-6"  
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent truncate">
                    Property Marketplace
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-300 opacity-80 hidden sm:block">Discover your dream space</p>
                </div>
              </div>

              {/* Enhanced property counts - responsive visibility */}
              <div className="hidden xl:flex ml-8 items-center gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-3 py-2 border border-white/20 hover:bg-white/15 transition-all duration-300">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-3 h-3 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-300">Total</p>
                      <p className="text-sm font-bold text-white">{allPropertiesCount}</p>
                    </div>
                  </div>
                </div>
                
                {myPropertiesCount > 0 && (
                  <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-2xl px-3 py-2 border border-green-400/30">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                        <Heart className="w-3 h-3 text-white" />
                      </div>
                      <div>
                        <p className="text-xs text-green-200">Yours</p>
                        <p className="text-sm font-bold text-green-100">{myPropertiesCount}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
              {/* Enhanced Add Property button */}
              <button
                onClick={() => setShowAddModal(true)}
                className="group bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-3 py-2 sm:px-6 sm:py-3 rounded-2xl flex items-center transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:scale-105 hover:-translate-y-0.5 font-semibold"
              >
                <div className="w-4 h-4 sm:w-5 sm:h-5 mr-0 sm:mr-2 bg-white/20 rounded-lg flex items-center justify-center group-hover:rotate-90 transition-transform duration-300">
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                </div>
                <span className="hidden sm:flex items-center gap-1">
                  Add Property
                  <Sparkles className="w-4 h-4 opacity-70" />
                </span>
              </button>
              
              {/* PROFILE DROPDOWN WITH HIGHEST Z-INDEX */}
              <div className="relative z-[100]">
                <ProfileDropdown 
                  user={user} 
                  onSignOut={handleSignOut} 
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Error Display with modern styling */}
        {error && (
          <div className="mb-6 bg-red-500/10 backdrop-blur-lg border border-red-400/20 rounded-2xl p-4 animate-slideDown">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-red-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Home className="w-4 h-4 text-red-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-red-300 mb-1">Connection Error</h3>
                <p className="text-red-200 text-sm mb-3">{error}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => fetchProperties()}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-200 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={testConnection}
                    className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300"
                  >
                    Test Connection
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MINIMAL Search and Filter Section */}
        <div className="mb-6 animate-fadeInUp">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10 shadow-lg">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Compact Search Input */}
              <div className="relative group flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
                <input
                  type="text"
                  placeholder="Search properties, locations, owners..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 backdrop-blur-sm transition-all duration-300 hover:bg-white/15 text-sm"
                />
              </div>
              
              {/* Compact Filter buttons */}
              <div className="flex gap-2 sm:gap-3">
                {/* Ownership Filter */}
                <div className="relative">
                  <select
                    value={filterOwnership}
                    onChange={(e) => handleOwnershipFilterChange(e.target.value)}
                    className="pl-3 pr-8 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none backdrop-blur-sm transition-all duration-300 hover:bg-white/15 cursor-pointer text-sm min-w-32 sm:min-w-36"
                  >
                    <option value="All" className="bg-gray-800 text-white">All Properties</option>
                    <option value="My Properties" className="bg-gray-800 text-white">My Properties</option>
                  </select>
                  <Users className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>

                {/* Type Filter */}
                <div className="relative">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="pl-3 pr-8 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none backdrop-blur-sm transition-all duration-300 hover:bg-white/15 cursor-pointer text-sm min-w-28 sm:min-w-32"
                  >
                    {propertyTypes.map(type => (
                      <option key={type} value={type} className="bg-gray-800 text-white">
                        {type === 'All' ? 'All Types' : type}
                      </option>
                    ))}
                  </select>
                  <Filter className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Compact Mobile Stats Row */}
            <div className="flex xl:hidden justify-between items-center mt-3 pt-3 border-t border-white/10">
              <div className="text-sm text-gray-300">
                {filterOwnership === 'My Properties' ? '✨ Your Properties' : '🏡 All Properties'}
              </div>
              <div className="flex gap-3">
                <div className="flex items-center gap-1.5 text-xs text-white">
                  <TrendingUp className="w-3 h-3 text-blue-400" />
                  <span>{allPropertiesCount} Total</span>
                </div>
                {myPropertiesCount > 0 && (
                  <div className="flex items-center gap-1.5 text-xs text-green-200">
                    <Heart className="w-3 h-3 text-green-400" />
                    <span>{myPropertiesCount} Yours</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 animate-pulse">
              <div className="flex items-center space-x-3 mb-3">
                <span className="text-white text-base font-medium">Loading properties</span>
              </div>
              <div className="flex gap-1.5 justify-center">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce delay-200"></div>
              </div>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="text-center py-12 animate-fadeInUp">
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10 max-w-md mx-auto">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 transform rotate-12 hover:rotate-0 transition-transform duration-500">
                <Home className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">No Properties Found</h3>
              <p className="text-gray-300 text-sm mb-4">
                {searchTerm || filterType !== 'All' 
                  ? 'Try adjusting your search or filter criteria.' 
                  : filterOwnership === 'My Properties'
                  ? 'Add your first property to get started!'
                  : 'No properties available at the moment.'}
              </p>
              {filterOwnership === 'My Properties' && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 flex items-center gap-2 mx-auto text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add Your First Property
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fadeInUp">
            {filteredProperties.map((property, index) => (
              <div
                key={property.id}
                className="animate-slideUp"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <PropertyCard
                  property={property}
                  currentUser={user}
                  onView={(property: Property) => {
                    setSelectedProperty(property);
                    setShowModal(true);
                  }}
                />
              </div>
            ))}
          </div>
        )}
        <footer className="mt-16 pt-8 border-t border-white/10">
          <div className="text-center space-y-2">
            <p className="text-sm text-gray-300">
              Showcase Project by <span className="font-semibold text-white">Anant Patane</span>
            </p>
            <p className="text-xs text-gray-400 opacity-75">
              <a 
                href="mailto:anantpatane.github@gmail.com" 
                className="hover:text-white transition-colors underline decoration-dotted"
              >
                anantpatane.github@gmail.com
              </a>
            </p>
            <p className="text-xs text-gray-400 opacity-60">
              Note: This application uses placeholder data and sample images for demonstration purposes
            </p>
          </div>
        </footer>
      </main>

      {/* Property Modal wrapped in createPortal */}
      {showModal && selectedProperty && createPortal(
        <div className="fixed inset-0 z-[9999]">
          <PropertyModal
            property={selectedProperty}
            isOpen={showModal}
            onClose={() => {
              setShowModal(false);
              setSelectedProperty(null);
            }}
          />
        </div>,
        document.body
      )}

      <AddPropertyModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddProperty}
        loading={addLoading}
      />

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes slideDown {
            from {
              opacity: 0;
              transform: translateY(-20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes float {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-10px);
            }
          }
          
          @keyframes float-delay-1 {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-15px);
            }
          }
          
          @keyframes float-delay-2 {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-8px);
            }
          }
          
          .animate-slideUp {
            animation: slideUp 0.6s ease-out;
          }
          
          .animate-fadeInUp {
            animation: fadeInUp 0.6s ease-out;
          }
          
          .animate-slideDown {
            animation: slideDown 0.4s ease-out;
          }
          
          .animate-float {
            animation: float 3s ease-in-out infinite;
          }
          
          .animate-float-delay-1 {
            animation: float-delay-1 4s ease-in-out infinite;
          }
          
          .animate-float-delay-2 {
            animation: float-delay-2 5s ease-in-out infinite;
          }
          
          /* Custom scrollbar */
          ::-webkit-scrollbar {
            width: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
          }
          
          ::-webkit-scrollbar-thumb {
            background: linear-gradient(to bottom, #6366f1, #8b5cf6);
            border-radius: 10px;
          }
          
          ::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(to bottom, #4f46e5, #7c3aed);
          }

          /* Enhanced select styling */
          select {
            background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
            background-position: right 0.5rem center;
            background-repeat: no-repeat;
            background-size: 1em 1em;
          }
        `
      }} />
    </div>
  );
};

export default App;