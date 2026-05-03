import React, { useState, useRef, useEffect } from 'react';
import { Camera, User, Check } from 'lucide-react';
import { useUser } from '../context/UserContext';

const Settings = () => {
  const { fetchUser } = useUser();
  const [activeTab, setActiveTab] = useState('Profile');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [plan, setPlan] = useState('Free');
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [preview, setPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8081/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setNickname(data.nickname || '');
        setEmail(data.email || '');
        setUsername(data.username || '');
        setPlan(data.plan || 'Free');
        if (data.avatarUrl) {
          setAvatarUrl(data.avatarUrl);
          setPreview(`http://localhost:8081${data.avatarUrl}`);
        }
      } else {
        console.error('Failed to fetch profile:', response.status);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setFormErrors(prev => ({ ...prev, avatar: 'Image size must be less than 2MB' }));
        return;
      }
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        setFormErrors(prev => ({ ...prev, avatar: 'Only JPG and PNG images are allowed' }));
        return;
      }
      setFormErrors(prev => {
        const updated = { ...prev };
        delete updated.avatar;
        return updated;
      });
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!nickname.trim()) {
      errors.nickname = 'Please enter a nickname';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveChanges = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append('nickname', nickname);
      if (avatarFile) {
        formData.append('file', avatarFile);
      }

      const response = await fetch('http://localhost:8081/api/user/profile', {
        method: 'PUT',
        body: formData
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setNickname(updatedUser.nickname || '');
        if (updatedUser.avatarUrl) {
          setAvatarUrl(updatedUser.avatarUrl);
          setPreview(`http://localhost:8081${updatedUser.avatarUrl}`);
        }
        setAvatarFile(null);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        fetchUser();
      } else {
        console.error('Failed to save changes:', response.status);
      }
    } catch (error) {
      console.error('Error saving changes:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    fetchProfile();
    setAvatarFile(null);
    setPreview(avatarUrl ? `http://localhost:8081${avatarUrl}` : null);
    setFormErrors({});
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-6">Settings</h2>
        <div className="flex items-center justify-center py-20">
          <div className="text-gray-500">Loading profile...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Settings</h2>

      <div className="flex space-x-6 mb-8">
        <button
          className={`px-1 py-2 border-b-2 ${activeTab === 'Profile' ? 'border-primary text-primary font-medium' : 'border-transparent text-gray-600'}`}
          onClick={() => setActiveTab('Profile')}
        >
          Profile
        </button>
        <button
          className={`px-1 py-2 border-b-2 ${activeTab === 'Account' ? 'border-primary text-primary font-medium' : 'border-transparent text-gray-600'}`}
          onClick={() => setActiveTab('Account')}
        >
          Account
        </button>
        <button
          className={`px-1 py-2 border-b-2 ${activeTab === 'Notifications' ? 'border-primary text-primary font-medium' : 'border-transparent text-gray-600'}`}
          onClick={() => setActiveTab('Notifications')}
        >
          Notifications
        </button>
      </div>

      {activeTab === 'Profile' && (
        <div className="max-w-md mx-auto space-y-8">
          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {preview ? (
                  <img src={preview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-gray-400" />
                )}
              </div>
              <button
                className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors"
                onClick={() => fileInputRef.current.click()}
              >
                <Camera className="w-5 h-5" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                className="hidden"
                accept="image/jpeg,image/png"
              />
            </div>
            <p className="text-sm text-gray-600">Change profile photo</p>
            {formErrors.avatar && (
              <p className="text-sm text-red-500 mt-1">{formErrors.avatar}</p>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nickname <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (formErrors.nickname) {
                    setFormErrors(prev => {
                      const updated = { ...prev };
                      delete updated.nickname;
                      return updated;
                    });
                  }
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${formErrors.nickname ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                placeholder="Enter your nickname"
              />
              {formErrors.nickname && (
                <p className="mt-1 text-sm text-red-500">{formErrors.nickname}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                type="text"
                value={username}
                readOnly
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                readOnly
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plan</label>
              <div className="px-4 py-2 border border-gray-200 rounded-lg bg-primary/5 text-primary font-medium">
                {plan}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
            <button
              className="text-gray-600 hover:text-gray-900 transition-colors"
              onClick={handleReset}
            >
              Reset
            </button>
            <button
              className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center space-x-2"
              onClick={handleSaveChanges}
              disabled={isSaving}
            >
              {isSaving ? (
                <span>Saving...</span>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </div>

          {showSuccess && (
            <div className="fixed bottom-6 right-6 bg-green-500 text-white px-4 py-2 rounded-lg flex items-center space-x-2 shadow-lg">
              <Check className="w-5 h-5" />
              <span>Changes saved successfully!</span>
            </div>
          )}
        </div>
      )}

      {activeTab === 'Account' && (
        <div className="max-w-md mx-auto space-y-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="font-medium mb-4">Account Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-500">Username</label>
                <p className="font-medium">{username}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-500">Email</label>
                <p className="font-medium">{email}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-500">Plan</label>
                <p className="font-medium text-primary">{plan}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-500">Account Status</label>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Notifications' && (
        <div className="max-w-md mx-auto space-y-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="font-medium mb-4">Notification Preferences</h3>
            <p className="text-gray-500 text-sm">Notification settings coming soon.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
