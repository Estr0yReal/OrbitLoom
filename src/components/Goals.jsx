import React, { useState, useEffect } from 'react';
import { ChevronDown, Trophy, Plus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Goals = () => {
  const { t } = useLanguage();

  const [goals, setGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showCreateGoalModal, setShowCreateGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [goalForm, setGoalForm] = useState({
    title: '',
    targetValue: 2,
    deadline: '',
    noEndDate: false,
    frequency: 'every day'
  });
  const [formErrors, setFormErrors] = useState({});

  const fetchGoals = async () => {
    setIsLoading(true);
    try {
      let url = 'http://localhost:8081/api/goals';
      if (filter === 'completed') url = 'http://localhost:8081/api/goals/completed';
      else if (filter === 'all') url = 'http://localhost:8081/api/goals/all';
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setGoals(data);
      } else {
        console.error('Failed to fetch goals:', response.status);
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [filter]);

  const handleGoalFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setGoalForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!goalForm.title.trim()) {
      errors.title = t('goals.goalRequired');
    }
    if (!goalForm.targetValue || parseFloat(goalForm.targetValue) <= 0) {
      errors.targetValue = t('goals.targetRequired');
    }
    if (!goalForm.noEndDate && !goalForm.deadline) {
      errors.deadline = t('goals.deadlineRequired');
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateGoal = async () => {
    if (!validateForm()) return;
    
    try {
      const goalData = {
        title: goalForm.title,
        targetValue: parseFloat(goalForm.targetValue) || 2,
        currentValue: 0,
        deadline: goalForm.noEndDate ? null : goalForm.deadline,
        frequency: goalForm.frequency,
        status: 'ACTIVE'
      };
      
      const response = await fetch('http://localhost:8081/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goalData)
      });
      
      if (response.ok) {
        setShowCreateGoalModal(false);
        resetForm();
        fetchGoals();
      } else {
        console.error('Failed to create goal:', response.status);
      }
    } catch (error) {
      console.error('Error creating goal:', error);
    }
  };

  const handleUpdateGoal = async () => {
    if (!editingGoal || !validateForm()) return;
    
    try {
      const goalData = {
        title: goalForm.title,
        targetValue: parseFloat(goalForm.targetValue) || editingGoal.targetValue,
        deadline: goalForm.noEndDate ? null : goalForm.deadline,
        frequency: goalForm.frequency,
        status: 'ACTIVE'
      };
      
      const response = await fetch(`http://localhost:8081/api/goals/${editingGoal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goalData)
      });
      
      if (response.ok) {
        setEditingGoal(null);
        resetForm();
        fetchGoals();
      } else {
        console.error('Failed to update goal:', response.status);
      }
    } catch (error) {
      console.error('Error updating goal:', error);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    try {
      const response = await fetch(`http://localhost:8081/api/goals/${goalId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        fetchGoals();
      } else {
        console.error('Failed to delete goal:', response.status);
      }
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const handleCalculateProgress = async (goalId) => {
    try {
      const response = await fetch(`http://localhost:8081/api/goals/${goalId}/calculate-progress`, {
        method: 'POST'
      });
      
      if (response.ok) {
        fetchGoals();
      } else {
        console.error('Failed to calculate progress:', response.status);
      }
    } catch (error) {
      console.error('Error calculating progress:', error);
    }
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setGoalForm({
      title: goal.title,
      targetValue: goal.targetValue,
      deadline: goal.deadline || '',
      noEndDate: !goal.deadline,
      frequency: goal.frequency || 'every day'
    });
  };

  const openCreateModal = () => {
    setEditingGoal(null);
    resetForm();
    setShowCreateGoalModal(true);
  };

  const resetForm = () => {
    setGoalForm({
      title: '',
      targetValue: 2,
      deadline: '',
      noEndDate: false,
      frequency: 'every day'
    });
    setFormErrors({});
  };

  const getProgressPercent = (goal) => {
    if (goal.targetValue <= 0) return 100;
    return Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
  };

  const getStatusText = (goal) => {
    if (goal.status === 'COMPLETED') return t('goals.completed');
    const progress = getProgressPercent(goal);
    if (progress === 0) return t('goals.notStarted');
    if (progress < 50) return t('goals.inProgress');
    return t('goals.almostThere');
  };

  const getFrequencyText = (frequency) => {
    if (frequency === 'every week') return t('goals.weekly');
    if (frequency === 'weekdays') return t('goals.weekdays');
    return t('goals.daily');
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{t('goals.title')}</h2>
        <button 
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
          onClick={openCreateModal}
        >
          {t('goals.newGoal')}
        </button>
      </div>
      
      <div className="mb-6">
        <div className="relative">
          <select 
            className="w-48 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none bg-white"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="active">{t('goals.activeGoals')}</option>
            <option value="completed">{t('goals.completedGoals')}</option>
            <option value="all">{t('goals.allGoals')}</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        </div>
      </div>
      
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-gray-500">{t('goals.loading')}</div>
        </div>
      ) : goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-32 h-32 mb-6 flex items-center justify-center bg-primary/10 rounded-full">
            <Trophy className="w-16 h-16 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">{t('goals.emptyTitle')}</h3>
          <p className="text-gray-600 text-center mb-8 max-w-md">
            {t('goals.emptyDesc')}
          </p>
          <button 
            className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
            onClick={openCreateModal}
          >
            {t('goals.newGoal')}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => {
            const progress = getProgressPercent(goal);
            return (
              <div key={goal.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-medium text-gray-900">{goal.title}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm px-2 py-1 rounded-full ${
                      goal.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {getStatusText(goal)}
                    </span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-600">
                      {goal.currentValue.toFixed(1)} / {goal.targetValue.toFixed(1)} {t('goals.hours')}
                    </span>
                    <span className="text-sm font-medium text-gray-900">{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ease-in-out ${
                        goal.status === 'COMPLETED' ? 'bg-green-500' : 'bg-primary'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    {goal.deadline && (
                      <span className="text-sm text-gray-600">
                        {t('goals.target')}: {new Date(goal.deadline).toLocaleDateString()}
                      </span>
                    )}
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                      {getFrequencyText(goal.frequency)}
                    </span>
                    <button 
                      className="text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                      onClick={() => handleCalculateProgress(goal.id)}
                    >
                      {t('goals.refreshProgress')}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      className="text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                      onClick={() => openEditModal(goal)}
                    >
                      {t('goals.edit')}
                    </button>
                    <button 
                      className="text-red-500 hover:text-red-700 transition-colors text-sm font-medium"
                      onClick={() => handleDeleteGoal(goal.id)}
                    >
                      {t('goals.delete')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {(showCreateGoalModal || editingGoal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">
                {editingGoal ? t('goals.editGoal') : t('goals.createGoal')}
              </h3>
              <button 
                className="text-gray-400 hover:text-gray-600"
                onClick={() => { setShowCreateGoalModal(false); setEditingGoal(null); resetForm(); }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('goals.goalLabel')} <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="title"
                value={goalForm.title}
                onChange={handleGoalFormChange}
                placeholder={t('goals.goalPlaceholder')}
                className={`w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary ${formErrors.title ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
              />
              {formErrors.title && (
                <p className="mt-1 text-sm text-red-500">{formErrors.title}</p>
              )}
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('goals.targetLabel')} <span className="text-red-500">*</span></label>
              <input
                type="number"
                name="targetValue"
                value={goalForm.targetValue}
                onChange={handleGoalFormChange}
                min="0.5"
                step="0.5"
                className={`w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary ${formErrors.targetValue ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
              />
              {formErrors.targetValue && (
                <p className="mt-1 text-sm text-red-500">{formErrors.targetValue}</p>
              )}
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('goals.frequencyLabel')}</label>
              <select
                name="frequency"
                value={goalForm.frequency}
                onChange={handleGoalFormChange}
                className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="every day">{t('goals.everyDay')}</option>
                <option value="every week">{t('goals.everyWeek')}</option>
                <option value="weekdays">{t('goals.weekdaysOption')}</option>
              </select>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('goals.deadlineLabel')} <span className="text-red-500">*</span></label>
              <div className="space-y-2">
                <input
                  type="date"
                  name="deadline"
                  value={goalForm.deadline}
                  onChange={handleGoalFormChange}
                  disabled={goalForm.noEndDate}
                  className={`w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary ${goalForm.noEndDate ? 'bg-gray-50 border-gray-300' : formErrors.deadline ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                />
                {formErrors.deadline && (
                  <p className="text-sm text-red-500">{formErrors.deadline}</p>
                )}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    name="noEndDate"
                    checked={goalForm.noEndDate}
                    onChange={handleGoalFormChange}
                    className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                  <label className="text-sm text-gray-700">{t('goals.noEndDate')}</label>
                </div>
              </div>
            </div>
            
            <div className="mb-6 text-xs text-gray-500">
              {t('goals.progressNote')}
            </div>
            
            <div className="flex justify-end space-x-2">
              <button 
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                onClick={() => { setShowCreateGoalModal(false); setEditingGoal(null); resetForm(); }}
              >
                {t('goals.cancel')}
              </button>
              <button 
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
                onClick={editingGoal ? handleUpdateGoal : handleCreateGoal}
              >
                {editingGoal ? t('goals.updateGoal') : t('goals.createGoalBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
