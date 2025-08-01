// src/components/ProfileDropdown.tsx
import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { LogOut, Edit, User as UserIcon, Crown } from 'lucide-react';
import ProfileEditModal from './ProfileEditModal';
import { api } from '../services/api';
import { User } from '../types';
import { createPortal } from 'react-dom';

interface ProfileDropdownProps {
  user: User;
  onSignOut: () => void;
  onProfileUpdate?: (updatedUser: User) => void;
}

const ProfileDropdown: React.FC<ProfileDropdownProps> = (props) => {
  const { user, onSignOut, onProfileUpdate } = props;
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User>(user);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Update current user when prop changes
  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle opening edit profile modal
  const handleEditProfile = (): void => {
    setIsEditModalOpen(true);
    setIsOpen(false);
  };

  // Handle closing edit profile modal
  const handleCloseEditModal = (): void => {
    setIsEditModalOpen(false);
  };

  // Handle profile update
  const handleProfileUpdate = async (_updatedData: any): Promise<void> => {
    try {
      // Fetch the updated profile from the server to get the latest data
      const updatedProfile = await api.getUserProfile();
      setCurrentUser(updatedProfile);
      
      // Notify parent component if callback is provided
      if (onProfileUpdate) {
        onProfileUpdate(updatedProfile);
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
    }
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="group relative w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center overflow-hidden hover:bg-white/20 hover:border-white/30 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl"
        >
          {currentUser?.photoURL ? (
            <img 
              src={currentUser.photoURL} 
              alt="Profile" 
              className="w-full h-full object-cover rounded-2xl" 
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-white" />
            </div>
          )}
          
          {/* Online indicator */}
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white/20 animate-pulse"></div>
          
          {/* Hover glow effect */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </button>

        {isOpen && (
          <div 
            className="absolute right-0 mt-3 w-72 bg-black/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 z-50 animate-slideDown"
            style={{
              animation: 'slideDown 0.3s ease-out'
            }}
          >
            {/* User Info Header */}
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  {currentUser?.photoURL ? (
                    <img 
                      src={currentUser.photoURL} 
                      alt="Profile" 
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-white/20" 
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
                      <UserIcon className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white/20"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-bold text-white truncate">
                      {currentUser?.displayName || 'User'}
                    </p>
                    <Crown className="w-4 h-4 text-yellow-400" />
                  </div>
                  <p className="text-sm text-gray-300 truncate">
                    {currentUser?.email}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-300">Online</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="p-3">
              <button
                onClick={handleEditProfile}
                className="group w-full flex items-center px-4 py-3 text-white hover:bg-white/10 rounded-2xl transition-all duration-300 transform hover:scale-105"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-300">
                  <Edit className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">Edit Profile</p>
                  <p className="text-xs text-gray-300">Update your information</p>
                </div>
              </button>

              <button
                onClick={() => { onSignOut(); setIsOpen(false); }}
                className="group w-full flex items-center px-4 py-3 text-white hover:bg-red-500/10 rounded-2xl transition-all duration-300 transform hover:scale-105 mt-2"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-300">
                  <LogOut className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">Sign Out</p>
                  <p className="text-xs text-gray-300">See you later!</p>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Profile Edit Modal - Render in portal to avoid positioning issues */}
      {isEditModalOpen && createPortal(
        <ProfileEditModal
          isOpen={isEditModalOpen}
          onClose={handleCloseEditModal}
          user={currentUser}
          onProfileUpdate={handleProfileUpdate}
        />,
        document.body
      )}

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes slideDown {
            from {
              opacity: 0;
              transform: translateY(-10px) scale(0.95);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
        `
      }} />
    </>
  );
};

export default ProfileDropdown;