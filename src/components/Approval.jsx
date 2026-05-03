import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';
import { 
  ChevronLeft, ChevronRight, Calendar, MoreVertical, 
  ChevronDown, ChevronUp, DollarSign, CheckCircle, 
  Download, Send, Edit3, Trash2, X, AlertCircle, Clock
} from 'lucide-react';

const Approval = () => {
  const { t } = useLanguage();
  const { user } = useUser();

  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [sortField, setSortField] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [activeMenu, setActiveMenu] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});
  const [projects, setProjects] = useState([]);
  const [timeLogs, setTimeLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitStatus, setSubmitStatus] = useState('draft');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', client: '', billable: true, color: '#6B7280' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getWeekInfo = (offset) => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() + mondayOffset + offset * 7);
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    weekEnd.setHours(0, 0, 0, 0);
    
    const jan1 = new Date(weekStart.getFullYear(), 0, 1);
    const days = Math.floor((weekStart - jan1) / (24 * 60 * 60 * 1000));
    const weekNum = Math.ceil((days + jan1.getDay() + 1) / 7);
    
    let label;
    if (offset === 0) label = 'This week';
    else if (offset === -1) label = 'Last week';
    else if (offset === 1) label = 'Next week';
    else if (offset < -1) label = `${Math.abs(offset)} weeks ago`;
    else label = `In ${offset} weeks`;
    
    return { weekStart, weekEnd, weekNum, label };
  };

  const weekInfo = getWeekInfo(currentWeekOffset);

  const formatLocalDateTime = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d}T${h}:${min}:${s}`;
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [projectsRes, timeLogsRes] = await Promise.all([
        fetch('http://localhost:8081/api/projects'),
        fetch(`http://localhost:8081/api/time-logs/week?startDate=${formatLocalDateTime(weekInfo.weekStart)}&endDate=${formatLocalDateTime(weekInfo.weekEnd)}`),
      ]);
      
      if (projectsRes.ok) {
        const projectsData = await projectsRes.json();
        setProjects(projectsData);
      }
      
      if (timeLogsRes.ok) {
        const timeLogsData = await timeLogsRes.json();
        setTimeLogs(timeLogsData);
      }
    } catch (error) {
      console.error('Error fetching approval data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentWeekOffset]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const handleClickOutside = () => setActiveMenu(null);
    if (activeMenu !== null) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [activeMenu]);

  const dayHeaders = () => {
    const dayNames = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    return dayNames.map((name, i) => {
      const d = new Date(weekInfo.weekStart);
      d.setDate(d.getDate() + i);
      return {
        name,
        date: `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`,
        isWeekend: i >= 5,
        fullDate: d,
      };
    });
  };

  const days = dayHeaders();

  const getProjectRows = () => {
    const projectHoursMap = {};
    
    projects.forEach((p) => {
      projectHoursMap[p.id] = Array(7).fill(0);
    });
    projectHoursMap['none'] = Array(7).fill(0);
    
    timeLogs.forEach((log) => {
      const pid = log.projectId || 'none';
      if (!projectHoursMap[pid]) {
        projectHoursMap[pid] = Array(7).fill(0);
      }
      
      const logStart = new Date(log.startTime);
      const dayIndex = Math.floor((logStart - weekInfo.weekStart) / (24 * 60 * 60 * 1000));
      if (dayIndex >= 0 && dayIndex < 7) {
        const hours = (log.duration || 0) / 60;
        projectHoursMap[pid][dayIndex] += hours;
      }
    });
    
    const rows = [];
    
    projects.forEach((p) => {
      const hours = projectHoursMap[p.id] || Array(7).fill(0);
      const total = hours.reduce((a, b) => a + b, 0);
      const entryCount = timeLogs.filter((l) => l.projectId === p.id).length;
      rows.push({
        id: p.id,
        name: p.name,
        client: p.client || '',
        color: p.color || '#6B7280',
        billable: p.billable !== false,
        count: entryCount,
        hours,
        total,
      });
    });
    
    const noneHours = projectHoursMap['none'] || Array(7).fill(0);
    const noneTotal = noneHours.reduce((a, b) => a + b, 0);
    if (noneTotal > 0) {
      const noneCount = timeLogs.filter((l) => !l.projectId).length;
      rows.push({
        id: 'none',
        name: 'No Project',
        client: '',
        color: '#9CA3AF',
        billable: false,
        count: noneCount,
        hours: noneHours,
        total: noneTotal,
      });
    }
    
    return rows;
  };

  const projectRows = getProjectRows();

  const dailyTotals = Array(7).fill(0);
  projectRows.forEach((p) => {
    p.hours.forEach((h, i) => {
      dailyTotals[i] += h;
    });
  });
  const grandTotal = dailyTotals.reduce((a, b) => a + b, 0);
  const billableTotal = projectRows.filter((p) => p.billable).reduce((sum, p) => sum + p.total, 0);
  const billablePercent = grandTotal > 0 ? Math.round((billableTotal / grandTotal) * 100) : 0;

  const formatHours = (h) => {
    if (h === 0) return '-';
    return `${h.toFixed(2)}h`;
  };

  const formatTotalHours = (total) => {
    const hours = Math.floor(total);
    const minutes = Math.floor((total - hours) * 60);
    const seconds = Math.floor(((total - hours) * 60 - minutes) * 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const sortedData = [...projectRows].sort((a, b) => {
    if (!sortField) return 0;
    let valA, valB;
    if (sortField === 'name') {
      valA = a.name.toLowerCase();
      valB = b.name.toLowerCase();
    } else if (sortField === 'total') {
      valA = a.total;
      valB = b.total;
    }
    if (typeof valA === 'string') {
      return sortDirection === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortDirection === 'asc' ? valA - valB : valB - valA;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className="w-3 h-3 text-gray-300 ml-1" />;
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3 h-3 text-primary ml-1" />
    ) : (
      <ChevronDown className="w-3 h-3 text-primary ml-1" />
    );
  };

  const toggleExpand = (id) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEditProject = (project) => {
    setActiveMenu(null);
    setEditingProject(project);
    setEditForm({
      name: project.name,
      client: project.client || '',
      billable: project.billable,
      color: project.color || '#6B7280',
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editingProject || editingProject.id === 'none') return;
    try {
      const response = await fetch(`http://localhost:8081/api/projects/${editingProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editForm.name,
          client: editForm.client,
          billable: editForm.billable,
          color: editForm.color,
        }),
      });
      if (response.ok) {
        setShowEditModal(false);
        setEditingProject(null);
        showToast(t('approval.projectUpdated'));
        fetchData();
      } else {
        showToast(t('approval.updateFailed') || 'Update failed', 'error');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      showToast(t('approval.updateFailed') || 'Update failed', 'error');
    }
  };

  const handleDeleteClick = (project) => {
    setActiveMenu(null);
    if (project.id === 'none') return;
    setDeletingProjectId(project.id);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProjectId) return;
    try {
      const response = await fetch(`http://localhost:8081/api/projects/${deletingProjectId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setShowDeleteConfirm(false);
        setDeletingProjectId(null);
        showToast(t('approval.projectDeleted'));
        fetchData();
      } else {
        showToast(t('approval.deleteFailed') || 'Delete failed', 'error');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      showToast(t('approval.deleteFailed') || 'Delete failed', 'error');
    }
  };

  const handleExport = () => {
    const headers = ['Project', 'Client', 'Billable', ...days.map(d => `${d.name} ${d.date}`), 'Total'];
    const csvRows = [headers.join(',')];
    
    projectRows.forEach(project => {
      const row = [
        `"${project.name}"`,
        `"${project.client}"`,
        project.billable ? 'Yes' : 'No',
        ...project.hours.map(h => h > 0 ? h.toFixed(2) : ''),
        project.total.toFixed(2),
      ];
      csvRows.push(row.join(','));
    });

    const totalRow = [
      '"Total"',
      '',
      '',
      ...dailyTotals.map(t => t > 0 ? t.toFixed(2) : ''),
      grandTotal.toFixed(2),
    ];
    csvRows.push(totalRow.join(','));

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `timesheet_week_${weekInfo.weekNum}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(t('approval.exportSuccess') || 'Exported successfully');
  };

  const handleSubmitForApproval = () => {
    if (submitStatus === 'submitted') {
      setSubmitStatus('draft');
      showToast(t('approval.unsubmitted') || 'Timesheet unsubmitted');
    } else {
      setSubmitStatus('submitted');
      showToast(t('approval.submittedSuccess') || 'Timesheet submitted for approval');
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-[1400px]">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center space-x-2 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium transition-all duration-300 ${
          toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
        }`}>
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2 text-sm">
          <span className="text-gray-400">{t('approval.approvals')}</span>
          <span className="text-gray-300">/</span>
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 rounded-full bg-pink-400 flex items-center justify-center">
              <span className="text-[10px] text-white font-medium">M</span>
            </div>
            <span className="text-gray-700 font-medium">{user?.username || user?.nickname || 'User'} (You) {t('approval.timesheet')}</span>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span className="text-gray-400">{t('approval.approverLabel')}</span>
            <div className="flex items-center space-x-1.5">
              <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-[10px] text-primary font-medium">S</span>
              </div>
              <span className="text-gray-700">Sara Watson</span>
            </div>
          </div>
          {submitStatus === 'submitted' ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500 text-white">
              <CheckCircle className="w-3 h-3 mr-1" />
              SUBMITTED
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-400 text-white">
              <Clock className="w-3 h-3 mr-1" />
              DRAFT
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <button
              onClick={() => setCurrentWeekOffset(currentWeekOffset - 1)}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-gray-500" />
            </button>
            <Calendar className="w-4 h-4 text-gray-400 mx-1" />
            <span className="text-sm font-medium text-gray-700 min-w-[160px] text-center">
              {weekInfo.label} · W{weekInfo.weekNum}
            </span>
            <button
              onClick={() => setCurrentWeekOffset(currentWeekOffset + 1)}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          {currentWeekOffset !== 0 && (
            <button
              onClick={() => setCurrentWeekOffset(0)}
              className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
            >
              {t('approval.backToThisWeek') || 'Back to this week'}
            </button>
          )}
        </div>

        <div className="flex items-center space-x-6">
          <div className="text-sm">
            <span className="text-gray-400">{t('approval.totalHours')}:</span>{' '}
            <span className="font-bold text-gray-900">{formatTotalHours(grandTotal)}</span>
          </div>
          <div className="text-sm">
            <span className="text-gray-400">{t('approval.billableHours')}:</span>{' '}
            <span className="font-bold text-gray-900">{formatTotalHours(billableTotal)}</span>
            <span className="text-gray-400"> | </span>
            <span className="font-bold text-primary">{billablePercent}%</span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th
                  className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-600 select-none min-w-[240px]"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center">
                    <ChevronDown className="w-3 h-3 text-gray-300 mr-2" />
                    <span>{t('approval.name')}</span>
                    <SortIcon field="name" />
                  </div>
                </th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider w-10">
                  $
                </th>
                {days.map((day, i) => (
                  <th
                    key={i}
                    className={`text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider min-w-[80px] ${
                      day.isWeekend ? 'text-gray-300' : 'text-gray-400'
                    }`}
                  >
                    <div>{day.name}</div>
                    <div className={`text-[10px] ${day.isWeekend ? 'text-gray-200' : 'text-gray-300'}`}>
                      {day.date}
                    </div>
                  </th>
                ))}
                <th
                  className="text-right px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50 min-w-[80px] cursor-pointer hover:text-gray-600 select-none"
                  onClick={() => handleSort('total')}
                >
                  <div className="flex items-center justify-end">
                    <span>{t('approval.total')}</span>
                    <SortIcon field="total" />
                  </div>
                </th>
                <th className="w-10 px-2 py-3 bg-gray-50"></th>
              </tr>
            </thead>
            <tbody>
              {sortedData.length > 0 ? (
                sortedData.map((project, idx) => (
                  <React.Fragment key={project.id}>
                    <tr
                      className={`border-b border-gray-50 hover:bg-blue-50/30 transition-colors ${
                        idx % 2 === 1 ? 'bg-gray-50/20' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => toggleExpand(project.id)}
                            className="p-0.5 hover:bg-gray-100 rounded transition-colors"
                          >
                            {expandedRows[project.id] ? (
                              <ChevronDown className="w-3 h-3 text-gray-400" />
                            ) : (
                              <ChevronRight className="w-3 h-3 text-gray-400" />
                            )}
                          </button>
                          <span className="text-xs text-gray-300 w-4">{project.count}</span>
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                          <div>
                            <span
                              className="text-sm font-medium"
                              style={{ color: project.billable && project.id !== 'none' ? project.color : '#374151' }}
                            >
                              {project.name}
                            </span>
                            {project.client && (
                              <span className="text-xs text-gray-400 ml-2">{project.client}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="text-center px-2 py-3">
                        {project.billable && <DollarSign className="w-3.5 h-3.5 text-green-500 inline" />}
                      </td>
                      {project.hours.map((h, i) => (
                        <td
                          key={i}
                          className={`text-center px-3 py-3 text-sm ${
                            days[i].isWeekend ? 'text-gray-300 bg-gray-50/30' : 'text-gray-700'
                          }`}
                        >
                          {formatHours(h)}
                        </td>
                      ))}
                      <td className="text-right px-4 py-3 text-sm font-semibold text-gray-900 bg-gray-50/50">
                        {project.total.toFixed(2)}h
                      </td>
                      <td className="px-2 py-3 bg-gray-50/50">
                        <div className="relative">
                          <button
                            onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === project.id ? null : project.id); }}
                            className="p-1 rounded hover:bg-gray-100 text-gray-300 hover:text-gray-500 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {activeMenu === project.id && (
                            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-36 py-1">
                              {project.id !== 'none' && (
                                <>
                                  <button
                                    onClick={() => handleEditProject(project)}
                                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>{t('approval.edit')}</span>
                                  </button>
                                  <button
                                    onClick={() => handleDeleteClick(project)}
                                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>{t('approval.delete')}</span>
                                  </button>
                                </>
                              )}
                              {project.id === 'none' && (
                                <div className="px-3 py-2 text-xs text-gray-400 italic">
                                  {t('approval.cannotEditNoProject') || 'Cannot edit unassigned entries'}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                    {expandedRows[project.id] && (
                      <tr className="bg-gray-50/30">
                        <td colSpan={days.length + 4} className="px-12 py-2">
                          <div className="space-y-1">
                            {timeLogs
                              .filter((l) => {
                                const pid = l.projectId || 'none';
                                return pid.toString() === project.id.toString();
                              })
                              .map((log) => {
                                const logStart = new Date(log.startTime);
                                const logEnd = new Date(log.endTime);
                                const h = (log.duration || 0) / 60;
                                return (
                                  <div key={log.id} className="flex items-center space-x-4 text-xs text-gray-500 py-1">
                                    <span className="w-24">{log.taskName || 'Untitled'}</span>
                                    <span>{logStart.toLocaleDateString()}</span>
                                    <span>{logStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {logEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    <span className="font-medium text-gray-700">{h.toFixed(2)}h</span>
                                  </div>
                                );
                              })}
                            {timeLogs.filter((l) => {
                              const pid = l.projectId || 'none';
                              return pid.toString() === project.id.toString();
                            }).length === 0 && (
                              <div className="text-xs text-gray-400 py-1 italic">{t('approval.noEntries') || 'No entries'}</div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              ) : (
                <tr>
                  <td colSpan={days.length + 4} className="px-6 py-12 text-center text-gray-400">
                    {t('approval.noRecords')}
                  </td>
                </tr>
              )}
            </tbody>
            {sortedData.length > 0 && (
              <tfoot>
                <tr className="bg-gray-50 border-t border-gray-200">
                  <td className="px-4 py-3 text-sm font-bold text-gray-900">{t('approval.total')}</td>
                  <td className="px-2 py-3"></td>
                  {dailyTotals.map((total, i) => (
                    <td
                      key={i}
                      className={`text-center px-3 py-3 text-sm font-semibold ${
                        days[i].isWeekend ? 'text-gray-300' : 'text-gray-900'
                      }`}
                    >
                      {total > 0 ? `${total.toFixed(2)}h` : '-'}
                    </td>
                  ))}
                  <td className="text-right px-4 py-3 text-sm font-bold text-gray-900 bg-gray-100/50">
                    {grandTotal.toFixed(2)}h
                  </td>
                  <td className="px-2 py-3 bg-gray-100/50"></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-gray-400">
          {projectRows.length} {t('approval.projects')} · {grandTotal.toFixed(2)}h {t('approval.totalLower')}
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleExport}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>{t('approval.export')}</span>
          </button>
          <button 
            onClick={handleSubmitForApproval}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center space-x-2 ${
              submitStatus === 'submitted' 
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                : 'bg-primary text-white hover:bg-primary/90'
            }`}
          >
            {submitStatus === 'submitted' ? (
              <>
                <X className="w-4 h-4" />
                <span>{t('approval.unsubmit') || 'Unsubmit'}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>{t('approval.submitForApproval')}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[420px]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">{t('approval.editProject') || 'Edit Project'}</h3>
              <button
                onClick={() => { setShowEditModal(false); setEditingProject(null); }}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('approval.projectName') || 'Project Name'}</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('approval.client') || 'Client'}</label>
                <input
                  type="text"
                  value={editForm.client}
                  onChange={(e) => setEditForm({ ...editForm, client: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('approval.color') || 'Color'}</label>
                  <input
                    type="color"
                    value={editForm.color}
                    onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                    className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('approval.billable') || 'Billable'}</label>
                  <label className="flex items-center space-x-2 mt-2">
                    <input
                      type="checkbox"
                      checked={editForm.billable}
                      onChange={(e) => setEditForm({ ...editForm, billable: e.target.checked })}
                      className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-700">{t('approval.billableYes') || 'Yes'}</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => { setShowEditModal(false); setEditingProject(null); }}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                {t('approval.cancel') || 'Cancel'}
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                {t('approval.save') || 'Save'}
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
                <h3 className="text-lg font-semibold text-gray-900">{t('approval.confirmDelete') || 'Delete Project?'}</h3>
              </div>
              <p className="text-sm text-gray-500 ml-[52px]">
                {t('approval.deleteWarning') || 'This action cannot be undone. All time logs associated with this project will become unassigned.'}
              </p>
            </div>
            <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-gray-100">
              <button
                onClick={() => { setShowDeleteConfirm(false); setDeletingProjectId(null); }}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                {t('approval.cancel') || 'Cancel'}
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
              >
                {t('approval.confirmDeleteBtn') || 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Approval;
