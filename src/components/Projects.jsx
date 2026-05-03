import React, { useState, useEffect } from 'react';
import { X, Check, Trash2, AlertCircle } from 'lucide-react';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('All, except Archived');
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#2563EB');
  const [error, setError] = useState('');
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingProject, setDeletingProject] = useState(null);
  const [toast, setToast] = useState(null);

  const colorOptions = [
    '#2563EB', '#8B5CF6', '#EC4899', '#F97316', '#D97706', '#10B981',
    '#06B6D4', '#F59E0B', '#14B8A6', '#7C3AED', '#EF4444', '#6B7280'
  ];

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8081/api/projects');
      if (response.ok) {
        const data = await response.json();
        const formattedProjects = data.map(project => ({
          id: project.id,
          name: project.name,
          color: getColorClassFromHex(project.color),
          client: project.client || '',
          timeframe: project.createdAt ? new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '',
          timeStatus: '0.00 h',
          team: '',
          rawColor: project.color
        }));
        setProjects(formattedProjects);
      } else {
        console.error('Failed to fetch projects:', response.status);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async () => {
    if (!projectName.trim()) {
      setError('Please enter a Project name');
      return;
    }
    
    try {
      const response = await fetch('http://localhost:8081/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: projectName.trim(),
          description: '',
          color: selectedColor
        })
      });
      
      if (response.ok) {
        setShowCreateModal(false);
        setProjectName('');
        setSelectedColor('#2563EB');
        setError('');
        showToast('Project created successfully');
        window.dispatchEvent(new CustomEvent('projects-changed'));
        fetchProjects();
      } else {
        setError('Failed to create project');
      }
    } catch (error) {
      console.error('Error creating project:', error);
      setError('Error creating project');
    }
  };

  const handleDeleteProject = async () => {
    if (!deletingProject) return;
    try {
      const response = await fetch(`http://localhost:8081/api/projects/${deletingProject.id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setShowDeleteConfirm(false);
        setDeletingProject(null);
        showToast('Project deleted successfully');
        window.dispatchEvent(new CustomEvent('projects-changed'));
        fetchProjects();
      } else {
        showToast('Failed to delete project', 'error');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      showToast('Error deleting project', 'error');
    }
  };

  const getColorClassFromHex = (hexColor) => {
    if (!hexColor) return 'bg-gray-100 text-gray-700';
    const colorMap = {
      '#2563EB': 'bg-blue-100 text-blue-700',
      '#8B5CF6': 'bg-purple-100 text-purple-700',
      '#EC4899': 'bg-pink-100 text-pink-700',
      '#F97316': 'bg-orange-100 text-orange-700',
      '#D97706': 'bg-amber-100 text-amber-700',
      '#10B981': 'bg-green-100 text-green-700',
      '#06B6D4': 'bg-cyan-100 text-cyan-700',
      '#F59E0B': 'bg-yellow-100 text-yellow-700',
      '#14B8A6': 'bg-teal-100 text-teal-700',
      '#7C3AED': 'bg-violet-100 text-violet-700',
      '#EF4444': 'bg-red-100 text-red-700',
      '#6B7280': 'bg-gray-100 text-gray-700'
    };
    return colorMap[hexColor] || 'bg-gray-100 text-gray-700';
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
        <h2 className="text-2xl font-bold">Projects</h2>
        <button 
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
          onClick={() => setShowCreateModal(true)}
        >
          + New project
        </button>
      </div>
      
      <div className="flex items-center space-x-4 mb-6">
        <select 
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>All, except Archived</option>
          <option>All</option>
          <option>Active</option>
          <option>Archived</option>
        </select>
        
        <div className="flex items-center space-x-2">
          <button className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors">Client</button>
          <button className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors">Member</button>
          <button className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors">Project name</button>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Project</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Client</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Timeframe</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Time Status</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Team</th>
              <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="6" className="px-6 py-20 text-center text-gray-500">Loading...</td>
              </tr>
            ) : projects.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-20 text-center text-gray-500">No projects found</td>
              </tr>
            ) : (
              projects.map((project, index) => (
                <tr key={project.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${index < projects.length - 1 ? '' : ''}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: project.rawColor || '#6B7280' }}></div>
                      <span className="font-medium">{project.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{project.client || '-'}</td>
                  <td className="px-6 py-4 text-gray-500">{project.timeframe || '-'}</td>
                  <td className="px-6 py-4 text-gray-500">{project.timeStatus}</td>
                  <td className="px-6 py-4 text-gray-500">{project.team || '-'}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      onClick={() => { setDeletingProject(project); setShowDeleteConfirm(true); }}
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Create new project</h3>
                <button className="text-gray-400 hover:text-gray-600" onClick={() => setShowCreateModal(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mb-6">
                <div className="flex items-center mb-2">
                  <div className="w-4 h-4 rounded-full mr-3" style={{ backgroundColor: selectedColor }}></div>
                  <input
                    type="text"
                    placeholder="Project name"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                  />
                </div>
                {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                
                <div className="mt-4">
                  <div className="grid grid-cols-6 gap-2">
                    {colorOptions.map((color) => (
                      <button
                        key={color}
                        className={`w-8 h-8 rounded-full flex items-center justify-center relative ${
                          selectedColor === color ? 'ring-2 ring-offset-2 ring-primary' : ''
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setSelectedColor(color)}
                      >
                        {selectedColor === color && <Check className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <button 
                className="w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
                onClick={handleCreateProject}
              >
                Create project
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[380px]">
            <div className="px-6 py-5">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Project?</h3>
              </div>
              <p className="text-sm text-gray-500 ml-[52px]">
                Are you sure you want to delete "{deletingProject?.name}"? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => { setShowDeleteConfirm(false); setDeletingProject(null); }}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProject}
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

export default Projects;
