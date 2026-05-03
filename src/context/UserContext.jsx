import React, { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState({
    nickname: '',
    email: '',
    username: '',
    plan: 'Free',
    avatarUrl: null
  });

  const fetchUser = async () => {
    try {
      const response = await fetch('http://localhost:8081/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setUser({
          nickname: data.nickname || '',
          email: data.email || '',
          username: data.username || '',
          plan: data.plan || 'Free',
          avatarUrl: data.avatarUrl || null
        });
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, fetchUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export default UserContext;
