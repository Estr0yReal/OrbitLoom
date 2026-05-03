import React, { useState, useEffect } from 'react';
import { Calendar, List, FileText, ChevronDown, Play, Clock, Tag as TagIcon } from 'lucide-react';

const TimesheetList = () => {
  const [timeEntries, setTimeEntries] = useState([]);
  const [groupedEntries, setGroupedEntries] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  
  // 模拟时间记录数据
  const mockTimeEntries = [
    {
      id: 1,
      taskName: 'Project Work',
      projectName: 'Graduation Project',
      projectColor: '#A052FF',
      tags: ['major', 'project'],
      startTime: '2026-04-06T09:00:00',
      endTime: '2026-04-06T10:30:00',
      duration: 90
    },
    {
      id: 2,
      taskName: 'Math Homework',
      projectName: 'Math',
      projectColor: '#2563EB',
      tags: ['math', 'homework'],
      startTime: '2026-04-06T14:00:00',
      endTime: '2026-04-06T16:00:00',
      duration: 120
    },
    {
      id: 3,
      taskName: 'English Reading',
      projectName: 'English',
      projectColor: '#F97316',
      tags: ['english', 'reading'],
      startTime: '2026-04-05T10:00:00',
      endTime: '2026-04-05T11:00:00',
      duration: 60
    },
    {
      id: 4,
      taskName: 'Programming',
      projectName: 'Computer Science',
      projectColor: '#10B981',
      tags: ['cs', 'coding'],
      startTime: '2026-04-05T15:00:00',
      endTime: '2026-04-05T18:00:00',
      duration: 180
    },
    {
      id: 5,
      taskName: 'Study',
      projectName: 'Politics',
      projectColor: '#6366F1',
      tags: ['politics', 'study'],
      startTime: '2026-04-04T09:00:00',
      endTime: '2026-04-04T10:00:00',
      duration: 60
    }
  ];
  
  // 格式化时间
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };
  
  // 格式化日期
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', weekday: 'long' });
    }
  };
  
  // 格式化持续时间
  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:00`;
  };
  
  // 按日期分组时间记录
  const groupEntriesByDate = (entries) => {
    const grouped = {};
    
    entries.forEach(entry => {
      const date = new Date(entry.startTime).toDateString();
      if (!grouped[date]) {
        grouped[date] = {
          dateString: entry.startTime,
          entries: [],
          totalDuration: 0
        };
      }
      grouped[date].entries.push(entry);
      grouped[date].totalDuration += entry.duration;
    });
    
    return grouped;
  };
  
  // 初始化时间记录数据
  useEffect(() => {
    const fetchTimeEntries = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:8081/api/time-logs');
        if (response.ok) {
          const data = await response.json();
          // 转换数据格式以匹配前端需求
          const formattedEntries = data.map(entry => ({
            id: entry.id,
            taskName: entry.taskName,
            projectName: entry.projectName,
            projectColor: entry.projectColor,
            tags: entry.tags || [],
            startTime: entry.startTime,
            endTime: entry.endTime,
            duration: Math.round(entry.durationSeconds / 60) // 转换为分钟
          }));
          setTimeEntries(formattedEntries);
          setGroupedEntries(groupEntriesByDate(formattedEntries));
        } else {
          console.error('Failed to fetch time entries:', response.status);
          // 使用模拟数据作为 fallback
          setTimeEntries(mockTimeEntries);
          setGroupedEntries(groupEntriesByDate(mockTimeEntries));
        }
      } catch (error) {
        console.error('Error fetching time entries:', error);
        // 使用模拟数据作为 fallback
        setTimeEntries(mockTimeEntries);
        setGroupedEntries(groupEntriesByDate(mockTimeEntries));
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchTimeEntries();
  }, []);
  
  return (
    <div className="p-6">
      {/* 工具栏 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold">List</h2>
          <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
            <button className="px-3 py-1 rounded-md text-gray-600 hover:bg-gray-200 transition-colors">
              <Calendar className="w-4 h-4 mr-1 inline" /> Calendar
            </button>
            <button className="px-3 py-1 rounded-md bg-white text-gray-900 shadow-sm">
              <List className="w-4 h-4 mr-1 inline" /> List
            </button>
            <button className="px-3 py-1 rounded-md text-gray-600 hover:bg-gray-200 transition-colors">
              <FileText className="w-4 h-4 mr-1 inline" /> Timesheet
            </button>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Group by:</span>
            <select className="px-3 py-1 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
              <option>Day</option>
              <option>Week</option>
              <option>Month</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Bulk Edit</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        </div>
      </div>
      
      {/* 时间记录列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="px-6 py-20 text-center text-gray-500">
            Loading time entries...
          </div>
        ) : Object.keys(groupedEntries).length === 0 ? (
          <div className="px-6 py-20 text-center text-gray-500">
            No time entries found
          </div>
        ) : (
          Object.values(groupedEntries).map((group, index) => (
            <div key={group.dateString} className={index > 0 ? 'border-t border-gray-100' : ''}>
              {/* 日期分组头部 */}
              <div className="flex items-center justify-between px-6 py-4 bg-gray-50">
                <h3 className="font-medium text-gray-900">{formatDate(group.dateString)}</h3>
                <span className="text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-1 inline" />
                  {formatDuration(group.totalDuration)}
                </span>
              </div>
              
              {/* 时间记录行 */}
              <div>
                {group.entries.map((entry, entryIndex) => (
                  <div 
                    key={entry.id} 
                    className={`flex items-center justify-between px-6 py-4 ${entryIndex < group.entries.length - 1 ? 'border-b border-gray-100' : ''} hover:bg-gray-50 transition-colors`}
                  >
                    {/* 任务和项目 */}
                    <div className="flex items-center">
                      <div className="mr-3">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: entry.projectColor }}
                        />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{entry.taskName}</div>
                        <div className="text-sm text-gray-500">{entry.projectName}</div>
                      </div>
                    </div>
                    
                    {/* 标签 */}
                    <div className="flex items-center space-x-2">
                      {entry.tags.map((tag, tagIndex) => (
                        <span key={tagIndex} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full flex items-center">
                          <TagIcon className="w-3 h-3 mr-1" />
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    {/* 时间范围和持续时间 */}
                    <div className="text-right">
                      <div className="text-sm text-gray-600">
                        {formatTime(entry.startTime)} - {formatTime(entry.endTime)}
                      </div>
                      <div className="text-sm font-medium text-gray-900">
                        {formatDuration(entry.duration)}
                      </div>
                    </div>
                    
                    {/* 播放按钮 */}
                    <div className="ml-4">
                      <button className="p-2 bg-primary bg-opacity-10 text-primary rounded-full hover:bg-opacity-20 transition-colors">
                        <Play className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TimesheetList;