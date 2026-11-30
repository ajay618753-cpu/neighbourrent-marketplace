import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, SubscriptionTier } from '../types';
import { storageService } from './storageService';
import { INITIAL_USERS } from './mockData';

interface AuthContextType {
  currentUser: User | null;
  activeRole: 'renter' | 'owner' | 'admin' | 'provider';
  isLoggedIn: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  isRenter: boolean;
  isProvider: boolean;
  isPro: boolean;
  login: (email: string, role?: UserRole) => boolean;
  register: (userData: { name: string; email: string; phone: string; city: string; locality: string; role: UserRole }) => User;
  logout: () => void;
  switchDemoUser: (persona: 'renter' | 'owner_pro' | 'owner_free' | 'admin') => void;
  toggleRoleView: () => void;
  updateProfile: (updates: Partial<User>) => void;
  upgradeSubscription: (tier: SubscriptionTier) => void;
  resetDemoData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => storageService.getCurrentUser());

  useEffect(() => {
    const unsubscribe = storageService.subscribe(() => {
      setCurrentUser(storageService.getCurrentUser());
    });
    return unsubscribe;
  }, []);

  const activeRole: 'renter' | 'owner' | 'admin' | 'provider' =
    currentUser?.role === 'admin'
      ? 'admin'
      : (currentUser?.activeRoleView || currentUser?.role || 'renter');

  const isLoggedIn = !!currentUser;
  const isAdmin = currentUser?.role === 'admin';
  const isOwner = currentUser?.role === 'owner' || currentUser?.activeRoleView === 'owner';
  const isRenter = currentUser?.role === 'renter' || currentUser?.activeRoleView === 'renter';
  const isProvider = !!currentUser?.isServiceProvider || currentUser?.activeRoleView === 'provider';
  const isPro = currentUser?.subscriptionTier === 'pro';

  const login = (email: string, requestedRole?: UserRole): boolean => {
    const users = storageService.getUsers();
    let found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found && requestedRole) {
      found = users.find((u) => u.role === requestedRole);
    }
    if (found) {
      if (found.isSuspended) {
        alert('This account has been suspended by the platform administrator.');
        return false;
      }
      storageService.setCurrentUser(found);
      return true;
    }
    return false;
  };

  const register = (userData: {
    name: string;
    email: string;
    phone: string;
    city: string;
    locality: string;
    role: UserRole;
  }): User => {
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      role: userData.role,
      activeRoleView: userData.role === 'owner' ? 'owner' : 'renter',
      subscriptionTier: 'free',
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      city: userData.city,
      locality: userData.locality,
      rating: 5.0,
      reviewCount: 0,
      verified: true,
      joinedDate: new Date().toISOString().split('T')[0],
      isSuspended: false,
      activeListingsCount: 0,
    };

    const users = storageService.getUsers();
    users.push(newUser);
    localStorage.setItem('nr_users', JSON.stringify(users));
    storageService.setCurrentUser(newUser);

    storageService.addAuditLog({
      action: 'USER_REGISTERED',
      actorId: newUser.id,
      actorName: newUser.name,
      actorRole: newUser.role,
      targetResource: `user:${newUser.id}`,
      details: `New ${newUser.role} user registered from ${newUser.locality}, ${newUser.city}`,
    });

    return newUser;
  };

  const logout = () => {
    // In demo mode, reset to first renter or clear
    const defaultRenter = INITIAL_USERS[0];
    storageService.setCurrentUser(defaultRenter);
  };

  const switchDemoUser = (persona: 'renter' | 'owner_pro' | 'owner_free' | 'admin') => {
    let targetId = 'user-renter-1';
    if (persona === 'owner_pro') targetId = 'user-owner-pro';
    if (persona === 'owner_free') targetId = 'user-owner-free';
    if (persona === 'admin') targetId = 'user-admin';

    const targetUser = storageService.getUserById(targetId) || INITIAL_USERS[0];
    storageService.setCurrentUser(targetUser);
  };

  const toggleRoleView = () => {
    if (!currentUser) return;
    if (currentUser.role === 'admin') return;

    const newView = currentUser.activeRoleView === 'owner' ? 'renter' : 'owner';
    storageService.updateUser(currentUser.id, { activeRoleView: newView });
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    storageService.updateUser(currentUser.id, updates);
  };

  const upgradeSubscription = (tier: SubscriptionTier) => {
    if (!currentUser) return;
    storageService.updateUser(currentUser.id, { subscriptionTier: tier });
    storageService.addNotification({
      userId: currentUser.id,
      title: tier === 'pro' ? 'Upgraded to Pro Owner Plan!' : 'Switched to Free Plan',
      message:
        tier === 'pro'
          ? 'You now enjoy 4% commission, up to 20 listings, rental analytics, and maintenance reminders.'
          : 'Your account is now on the Free tier (8% commission, 3 listings max).',
      type: 'system',
      link: '/owner/subscription',
    });
  };

  const resetDemoData = () => {
    storageService.resetAllData();
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole,
        isLoggedIn,
        isAdmin,
        isOwner,
        isRenter,
        isProvider,
        isPro,
        login,
        register,
        logout,
        switchDemoUser,
        toggleRoleView,
        updateProfile,
        upgradeSubscription,
        resetDemoData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
