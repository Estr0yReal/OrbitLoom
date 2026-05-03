import React, { useState, useEffect } from 'react';
import { Search, Plus, Check, Trash2, AlertCircle, X } from 'lucide-react';

const Tags = () => {
  const [tags, setTags] = useState([]);
  const [filteredTags, setFilteredTags] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewTagInput, setShowNewTagInput] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingTag, setDeletingTag] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const tagColors = [
    { bg: 'bg-blue-100', text: 'text-blue-700' },
    { bg: 'bg-purple-100', text: 'text-purple-700' },
    { bg: 'bg-pink-100', text: 'text-pink-700' },
    { bg: 'bg-orange-100', text: 'text-orange-700' },
    { bg: 'bg-green-100', text: 'text-green-700' },
    { bg: 'bg-cyan-100', text: 'text-cyan-700' },
    { bg: 'bg-yellow-100', text: 'text-yellow-700' },
    { bg: 'bg-teal-100', text: 'text-teal-700' },
    { bg: 'bg-violet-100', text: 'text-violet-700' },
    { bg: 'bg-red-100', text: 'text-red-700' },
    { bg: 'bg-amber-100', text: 'text-amber-700' },
    { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  ];

  const getTagColor = (index) => tagColors[index % tagColors.length];

  const fetchTags = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8081/api/tags');
      if (response.ok) {
        const data = await response.json();
        setTags(data);
        setFilteredTags(data);
      } else {
        console.error('Failed to fetch tags:', response.status);
      }
    } catch (error) {
      console.error('Error fetching tags:', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchTags();
  }, []);

  useEffect(() => {
    if (searchQuery === '') {
      setFilteredTags(tags);
    } else {
      const filtered = tags.filter(tag =>
        tag.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredTags(filtered);
    }
  }, [searchQuery, tags]);

  const handleAddTag = async () => {
    if (newTagName.trim() !== '') {
      try {
        const response = await fetch('http://localhost:8081/api/tags', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newTagName.trim() })
        });
        
        if (response.ok) {
          setNewTagName('');
          setShowNewTagInput(false);
          showToast('Tag created successfully');
          window.dispatchEvent(new CustomEvent('tags-changed'));
          fetchTags();
        } else if (response.status === 409) {
          showToast('Tag already exists', 'error');
        } else {
          showToast('Failed to create tag', 'error');
        }
      } catch (error) {
        console.error('Error creating tag:', error);
        showToast('Error creating tag', 'error');
      }
    }
  };

  const handleDeleteTag = async () => {
    if (!deletingTag) return;
    try {
      const response = await fetch(`http://localhost:8081/api/tags/${deletingTag.id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setShowDeleteConfirm(false);
        setDeletingTag(null);
        setSelectedTags(selectedTags.filter(id => id !== deletingTag.id));
        showToast('Tag deleted successfully');
        window.dispatchEvent(new CustomEvent('tags-changed'));
        fetchTags();
      } else {
        showToast('Failed to delete tag', 'error');
      }
    } catch (error) {
      console.error('Error deleting tag:', error);
      showToast('Error deleting tag', 'error');
    }
  };

  const handleBatchDelete = async () => {
    if (selectedTags.length === 0) return;
    try {
      let successCount = 0;
      for (const tagId of selectedTags) {
        const response = await fetch(`http://localhost:8081/api/tags/${tagId}`, { method: 'DELETE' });
        if (response.ok) successCount++;
      }
      setSelectedTags([]);
      setIsSelectAll(false);
      showToast(`${successCount} tag(s) deleted successfully`);
      window.dispatchEvent(new CustomEvent('tags-changed'));
      fetchTags();
    } catch (error) {
      console.error('Error batch deleting tags:', error);
      showToast('Error deleting tags', 'error');
    }
  };

  const handleTagSelect = (tagId) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter(id => id !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
    }
  };

  const handleSelectAll = () => {
    if (isSelectAll) {
      setSelectedTags([]);
    } else {
      setSelectedTags(filteredTags.map(tag => tag.id));
    }
    setIsSelectAll(!isSelectAll);
  };

  return (
    <div className="p-6">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center space-x-2 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium transition-all duration-300 ${
          toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
        }`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Tags</h2>
        <button
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
          onClick={() => setShowNewTagInput(!showNewTagInput)}
        >
          + New Tag
        </button>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search tags..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {showNewTagInput && (
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder="Enter tag name..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddTag(); }}
              autoFocus
            />
            <button
              className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
              onClick={handleAddTag}
            >
              Add
            </button>
            <button
              className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              onClick={() => setShowNewTagInput(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {selectedTags.length > 0 && (
        <div className="mb-4 flex items-center space-x-3">
          <span className="text-sm text-gray-500">{selectedTags.length} selected</span>
          <button
            className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center space-x-1"
            onClick={handleBatchDelete}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete selected</span>
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex items-center">
          <div className="flex items-center mr-4">
            <input
              type="checkbox"
              checked={isSelectAll}
              onChange={handleSelectAll}
              className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
            />
          </div>
          <div className="flex items-center font-medium text-gray-700 text-sm">TAG</div>
        </div>

        <div>
          {isLoading ? (
            <div className="px-6 py-20 text-center text-gray-500">Loading tags...</div>
          ) : filteredTags.length === 0 ? (
            <div className="px-6 py-20 text-center text-gray-500">No tags found</div>
          ) : (
            filteredTags.map((tag, index) => {
              const color = getTagColor(index);
              return (
              <div
                key={tag.id}
                className={`flex items-center px-6 py-3.5 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                  selectedTags.includes(tag.id) ? 'bg-primary/5' : ''
                }`}
              >
                <div className="flex items-center mr-4">
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag.id)}
                    onChange={() => handleTagSelect(tag.id)}
                    className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                </div>
                <div className="flex-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${color.bg} ${color.text}`}>
                    {tag.name}
                  </span>
                </div>
                <button
                  className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  onClick={() => { setDeletingTag(tag); setShowDeleteConfirm(true); }}
                  title="Delete tag"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
            })
          )}
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[380px]">
            <div className="px-6 py-5">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Tag?</h3>
              </div>
              <p className="text-sm text-gray-500 ml-[52px]">
                Are you sure you want to delete "{deletingTag?.name}"? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => { setShowDeleteConfirm(false); setDeletingTag(null); }}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteTag}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tags;
