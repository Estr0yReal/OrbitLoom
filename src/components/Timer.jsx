﻿import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const Timer = ({ timerState, selectedProject, taskDescription }) => {
  // 获取当前位置，用于监听路由变
  const location = useLocation();
  
  // 网格任务状
  const [tasks, setTasks] = useState({});
  
  // 日期数据
  const [weekData, setWeekData] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(today);
    startOfWeek.setDate(diff);
    return startOfWeek;
  });
  
  // 视图状
  const [currentView, setCurrentView] = useState('calendar'); // calendar, list, timesheet
  
  // 选中的任
  const [selectedTasks, setSelectedTasks] = useState([]);
  
  // 编辑窗口状
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    taskName: '',
    projectId: '',
    goalId: '',
    tagIds: [],
    startTime: '',
    endTime: '',
    duration: 60,
    day: '',
    hourIndex: 0
  });
  const [editFormErrors, setEditFormErrors] = useState({});
  
  // 目标相关状
  const [showCreateGoalModal, setShowCreateGoalModal] = useState(false);
  const [goalForm, setGoalForm] = useState({
    name: '',
    track: '',
    condition: 'at least',
    hours: 2,
    frequency: 'every day',
    endDate: '',
    noEndDate: false
  });
  const [goals, setGoals] = useState([]);
  
  // 项目列表
  const [projects, setProjects] = useState([]);
  
  // 项目选择下拉菜单状
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  
  // 创建项目模态框状
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectColor, setNewProjectColor] = useState('#2563EB');
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [tags, setTags] = useState([]);
  const [showGoalDropdown, setShowGoalDropdown] = useState(false);

  // 跟踪已保存的时间记录，防止重复保?
  const [savedTimeLogs, setSavedTimeLogs] = useState(new Set());
  
  // 格式化时间为12小时制（AM/PM）
  const formatTime = (date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const period = hours < 12 ? 'AM' : 'PM';
    if (hours === 0) hours = 12;
    if (hours > 12) hours -= 12;
    return `${hours}:${minutes} ${period}`;
  };
  
  // 格式化日期为本地ISO字符串（避免时区转换问题）
  const toLocalISOString = (date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };
  
  // 获取某天的所有任务
  const getTasksForDay = (day) => {
    return Object.entries(tasks)
      .filter(([_, task]) => task.day === day)
      .map(([key, task]) => ({ key, ...task }));
  };
  // 计算重叠任务的布局信息（窗户式并列显示）
  const calculateOverlapLayout = (dayTasks) => {
    if (dayTasks.length === 0) return [];
    
    const sorted = [...dayTasks].sort((a, b) => {
      const aStart = a.startHour * 60 + (a.startMinute || 0);
      const bStart = b.startHour * 60 + (b.startMinute || 0);
      return aStart - bStart || (a.endHour * 60 + (a.endMinute || 0)) - (b.endHour * 60 + (b.endMinute || 0));
    });
    
    // 给每个任务分配列，贪心算法
    const columns = []; // 每列的最后结束时间
    
    sorted.forEach(task => {
      const taskStart = task.startHour * 60 + (task.startMinute || 0);
      const taskEnd = task.endHour * 60 + (task.endMinute || 0);
      
      // 找到第一个可以放入的列（该列最后一个任务的结束时间 < 当前任务开始时间，即不相接也不重叠）
      let placedCol = -1;
      for (let col = 0; col < columns.length; col++) {
        if (columns[col] < taskStart) {
          placedCol = col;
          break;
        }
      }
      
      if (placedCol === -1) {
        placedCol = columns.length;
        columns.push(0);
      }
      
      task._col = placedCol;
      columns[placedCol] = taskEnd;
    });
    
    // 找出重叠组，每组内的任务共享总列数
    // 两个任务相接或重叠 = 时间区间有交集或相接（会影响窗格查看）
    const visited = new Array(sorted.length).fill(false);
    const groups = [];
    
    for (let i = 0; i < sorted.length; i++) {
      if (visited[i]) continue;
      const group = [i];
      visited[i] = true;
      
      let changed = true;
      while (changed) {
        changed = false;
        for (let j = 0; j < sorted.length; j++) {
          if (visited[j]) continue;
          const jStart = sorted[j].startHour * 60 + (sorted[j].startMinute || 0);
          const jEnd = sorted[j].endHour * 60 + (sorted[j].endMinute || 0);
          
          for (const idx of group) {
            const iStart = sorted[idx].startHour * 60 + (sorted[idx].startMinute || 0);
            const iEnd = sorted[idx].endHour * 60 + (sorted[idx].endMinute || 0);
            if (jStart <= iEnd && jEnd >= iStart) {
              group.push(j);
              visited[j] = true;
              changed = true;
              break;
            }
          }
        }
      }
      groups.push(group);
    }
    
    // 每个重叠组内，总列数 = 组内任务的最大列号 + 1
    groups.forEach(group => {
      const maxCol = Math.max(...group.map(idx => sorted[idx]._col));
      const groupTotalCols = maxCol + 1;
      group.forEach(idx => {
        sorted[idx]._overlappingTotal = groupTotalCols;
      });
    });
    
    // 单独任务（不在任何重叠组中）设为1列
    sorted.forEach(task => {
      if (task._overlappingTotal === undefined) {
        task._overlappingTotal = 1;
        task._col = 0;
      }
    });
    
    return sorted;
  };
  
  // 获取项目数据和时间日志数?
  const fetchData = async () => {
    try {
      // 先清空tasks状态
      setTasks({});
      
      // 调用后端API获取项目列表
      const projectsResponse = await fetch('http://localhost:8081/api/projects');
      if (projectsResponse.ok) {
        const projectsData = await projectsResponse.json();
        // 转换项目数据格式，确保包含id、name和color字段
        const formattedProjects = projectsData.map(project => ({
          id: project.id.toString(),
          name: project.name,
          color: project.color || '#9CA3AF' // 默认为灰?
        }));
        setProjects(formattedProjects);
      } else {
        console.error('Failed to fetch projects:', projectsResponse.status);
        setProjects([]);
      }
      
      // 调用后端API获取标签列表
      const tagsResponse = await fetch('http://localhost:8081/api/tags');
      if (tagsResponse.ok) {
        const tagsData = await tagsResponse.json();
        const formattedTags = tagsData.map(tag => ({
          id: tag.id.toString(),
          name: tag.name
        }));
        setTags(formattedTags);
      } else {
        console.error('Failed to fetch tags:', tagsResponse.status);
        setTags([]);
      }
      
      const timeLogsResponse = await fetch('http://localhost:8081/api/time-logs');
      if (timeLogsResponse.ok) {
        const timeLogsData = await timeLogsResponse.json();
        const formattedTasks = {};
        
        const weekStart = new Date(currentWeekStart);
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);
        weekEnd.setHours(0, 0, 0, 0);
        
        timeLogsData.forEach(log => {
          const startTime = new Date(log.startTime);
          const endTime = log.endTime ? new Date(log.endTime) : new Date(startTime.getTime() + 60 * 60 * 1000);
          
          if (startTime >= weekStart && startTime < weekEnd) {
            const startDayStart = new Date(startTime);
            startDayStart.setHours(0, 0, 0, 0);
            const endDayStart = new Date(endTime);
            endDayStart.setHours(0, 0, 0, 0);
            
            const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
            const baseTask = {
              id: log.id.toString(),
              projectId: log.projectId ? log.projectId.toString() : '',
              goalId: log.goalId ? log.goalId.toString() : '',
              taskName: log.taskName || 'Task',
              projectName: log.projectName || '',
              projectColor: log.projectColor || '#9CA3AF',
              tagNames: log.tags || [],
              duration: Math.ceil((log.durationSeconds || 0) / 60) || 60,
            };
            
            if (startDayStart.getTime() === endDayStart.getTime()) {
              const dayOfWeek = dayNames[startTime.getDay()];
              const hourIndex = startTime.getHours() - 2;
              if (hourIndex >= 0 && hourIndex < 22) {
                const key = `task-${log.id}`;
                formattedTasks[key] = {
                  ...baseTask,
                  startTime: formatTime(startTime),
                  endTime: formatTime(endTime),
                  date: startTime.toDateString(),
                  day: dayOfWeek,
                  startHour: startTime.getHours(),
                  startMinute: startTime.getMinutes(),
                  endHour: endTime.getHours(),
                  endMinute: endTime.getMinutes(),
                  segmentIndex: 0,
                  totalSegments: 1
                };
              }
            } else {
              let currentDay = new Date(startDayStart);
              let segIndex = 0;
              const totalDays = Math.round((endDayStart - startDayStart) / (24 * 60 * 60 * 1000)) + 1;
              
              while (currentDay <= endDayStart) {
                const dayOfWeek = dayNames[currentDay.getDay()];
                const isStartDay = currentDay.getTime() === startDayStart.getTime();
                const isEndDay = currentDay.getTime() === endDayStart.getTime();
                
                const segStart = isStartDay ? startTime : new Date(currentDay);
                const segEnd = isEndDay ? endTime : new Date(currentDay.getFullYear(), currentDay.getMonth(), currentDay.getDate(), 23, 59, 59);
                
                const segStartHour = segStart.getHours();
                const segStartMinute = segStart.getMinutes();
                const segEndHour = isEndDay ? segEnd.getHours() : 24;
                const segEndMinute = isEndDay ? segEnd.getMinutes() : 0;
                
                const overlapsGrid = (segStartHour < 24 && segEndHour > 2) || (segEndHour <= 2 && segStartHour < segEndHour);
                
                if (overlapsGrid) {
                  const displayStartHour = Math.max(segStartHour, 2);
                  const displayStartMinute = segStartHour < 2 ? 0 : segStartMinute;
                  const displayEndHour = segEndHour <= 2 ? 2 : Math.min(segEndHour, 24);
                  const displayEndMinute = segEndHour >= 24 ? 0 : (segEndHour <= 2 ? 30 : segEndMinute);
                  const isBeforeGrid = segEndHour <= 2;
                  
                  const key = `task-${log.id}-seg${segIndex}`;
                  formattedTasks[key] = {
                    ...baseTask,
                    startTime: isStartDay ? formatTime(startTime) : '12:00 AM',
                    endTime: isEndDay ? formatTime(endTime) : '11:59 PM',
                    date: currentDay.toDateString(),
                    day: dayOfWeek,
                    startHour: displayStartHour,
                    startMinute: displayStartMinute,
                    endHour: displayEndHour,
                    endMinute: displayEndMinute,
                    segmentIndex: segIndex,
                    totalSegments: totalDays,
                    parentTaskId: log.id.toString(),
                    isBeforeGrid
                  };
                }
                
                currentDay.setDate(currentDay.getDate() + 1);
                segIndex++;
              }
            }
          }
        });
        setTasks(formattedTasks);
      } else {
        console.error('Failed to fetch time logs:', timeLogsResponse.status);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setProjects([]);
      setTags([]);
    }
  };
  
  // 组件挂载和每次返回时重新获取数据
  useEffect(() => {
    fetchData();
    fetchGoals();
  }, [location]);

  useEffect(() => {
    const handleDataChanged = () => {
      fetchData();
      fetchGoals();
    };
    window.addEventListener('projects-changed', handleDataChanged);
    window.addEventListener('tags-changed', handleDataChanged);
    return () => {
      window.removeEventListener('projects-changed', handleDataChanged);
      window.removeEventListener('tags-changed', handleDataChanged);
    };
  }, []);
  
  // 切换周时重新获取数据
  useEffect(() => {
    fetchData();
  }, [currentWeekStart]);
  
  useEffect(() => {
    const { isRunning, startTime, endTime, time } = timerState;
    console.log('Timer state changed:', { isRunning, startTime, endTime, time });

    if (!isRunning && startTime && endTime) {
      // 生成唯一标识符来避免重复保存
      const logId = `${startTime}-${endTime}`;
      
      // 检查是否已经保存过这个时间记录
      if (savedTimeLogs.has(logId)) {
        console.log('Time log already saved, skipping:', logId);
        return;
      }

      const duration = Math.max(1, Math.floor(time / 60));
      const startDate = new Date(startTime);
      const endDate = new Date(endTime);
      const dayOfWeek = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][startDate.getDay()];
      const hourIndex = startDate.getHours() - 2;

      console.log('Stopping timer:', { duration, startDate, endDate, hourIndex });

      if (hourIndex >= 0 && hourIndex < 22) {
        const id = Date.now().toString();
        
        const newTask = {
          id: id,
          projectId: selectedProject ? selectedProject.id.toString() : '',
          taskName: timerState.taskDescription || 'Untitled Task',
          startTime: formatTime(startDate),
          endTime: formatTime(endDate),
          duration: duration,
          date: startDate.toDateString(),
          day: dayOfWeek,
          startHour: startDate.getHours(),
          startMinute: startDate.getMinutes(),
          endHour: endDate.getHours(),
          endMinute: endDate.getMinutes()
        };
        
        const key = `task-${id}`;

        setSavedTimeLogs(prev => new Set([...prev, logId]));

        setTasks(prev => ({
          ...prev,
          [key]: newTask
        }));

        const saveTimeLog = async () => {
          try {
            const startIso = toLocalISOString(new Date(startTime));
            const endIso = toLocalISOString(new Date(endTime));

            const response = await fetch('http://localhost:8081/api/time-logs', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                taskName: timerState.taskDescription || 'Untitled Task',
                projectId: newTask.projectId ? parseInt(newTask.projectId) : null,
                startTime: startIso,
                endTime: endIso,
                duration: duration,
                goalId: null
              })
            });

            if (response.ok) {
              const savedTimeLog = await response.json();
              setTasks(prev => {
                const updated = { ...prev };
                delete updated[key];
                updated[`task-${savedTimeLog.id}`] = {
                  ...newTask,
                  id: savedTimeLog.id.toString()
                };
                return updated;
              });
              fetchGoals();
            } else {
              console.error('Failed to save time log:', response.status);
            }
          } catch (error) {
            console.error('Error saving time log:', error);
          }
        };

        saveTimeLog();
      }
    }
  }, [timerState, selectedProject, savedTimeLogs]);
  
  // 计算周数
  const calculateWeekNumber = (date) => {
    const firstWeekStart = new Date(2025, 11, 29);
    const timeDiff = date - firstWeekStart;
    const weekDiff = Math.ceil(timeDiff / (7 * 24 * 60 * 60 * 1000));
    return Math.max(1, weekDiff);
  };
  
  // 生成一周的日期数据
  useEffect(() => {
    const today = new Date();
    const week = [];
    const startOfWeek = new Date(currentWeekStart);
    const dayNames = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      
      let totalTime = 0;
      Object.values(tasks).forEach(task => {
        if (task.day === dayNames[i]) {
          if (task.totalSegments > 1) {
            const segMinutes = ((task.endHour - task.startHour) * 60) + (task.endMinute - task.startMinute);
            totalTime += segMinutes;
          } else {
            totalTime += task.duration;
          }
        }
      });
      
      const hours = Math.floor(totalTime / 60);
      const minutes = totalTime % 60;
      const formattedTime = `${hours}:${minutes.toString().padStart(2, '0')}:00`;
      
      week.push({
        date: date,
        dayOfWeek: date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
        dayOfMonth: date.getDate(),
        totalTime: formattedTime,
        isToday: date.toDateString() === today.toDateString()
      });
    }
    
    setWeekData(week);
  }, [tasks, currentWeekStart]);
  
  // 更新当前时间
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  // 计时器逻辑
  useEffect(() => {
    let interval;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const handleStartTimer = () => {
    setIsTimerRunning(true);
    setElapsedTime(0);
  };

  const handleStopTimer = async () => {
    setIsTimerRunning(false);
    const durationMinutes = Math.ceil(elapsedTime / 60);
    if (durationMinutes > 0) {
      const now = new Date();
      const endTime = new Date(now);
      const startTime = new Date(now.getTime() - elapsedTime * 1000);
      
      try {
        const response = await fetch('http://localhost:8081/api/time-logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            taskName: editForm.taskName || 'Timer entry',
            projectId: editForm.projectId ? parseInt(editForm.projectId) : null,
            goalId: editForm.goalId ? parseInt(editForm.goalId) : null,
            tagIds: (editForm.tagIds || []).map(id => parseInt(id)),
            startTime: toLocalISOString(startTime),
            endTime: toLocalISOString(endTime),
            duration: durationMinutes,
          }),
        });
        if (response.ok) {
          setEditForm(prev => ({ ...prev, taskName: '', projectId: '', goalId: '', tagIds: [] }));
          fetchData();
        }
      } catch (error) {
        console.error('Error saving timer entry:', error);
      }
    }
    setElapsedTime(0);
  };

  // 处理网格点击
  const handleGridClick = (day, hourIndex, existingTask = null) => {
    const hour = hourIndex + 2;
    const period = hour < 12 ? 'AM' : 'PM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    const nextHour = hour + 1;
    const nextPeriod = nextHour < 12 ? 'AM' : 'PM';
    const nextDisplayHour = nextHour > 12 ? nextHour - 12 : nextHour === 0 ? 12 : nextHour;
    
    const defaultStartTime = `${displayHour}:00 ${period}`;
    const defaultEndTime = `${nextDisplayHour}:00 ${nextPeriod}`;
    
    const existingTagIds = existingTask && existingTask.tagNames
      ? existingTask.tagNames.map(name => {
          const matchedTag = tags.find(t => t.name === name);
          return matchedTag ? matchedTag.id : null;
        }).filter(id => id !== null)
      : [];

    setEditForm({
      taskName: existingTask ? existingTask.taskName : '',
      projectId: existingTask ? existingTask.projectId : '',
      goalId: existingTask ? existingTask.goalId : '',
      tagIds: existingTask ? existingTagIds : [],
      startTime: existingTask ? existingTask.startTime : defaultStartTime,
      endTime: existingTask ? existingTask.endTime : defaultEndTime,
      duration: existingTask ? existingTask.duration : 60,
      day: day,
      hourIndex: hourIndex,
      existingTaskId: existingTask ? (existingTask.parentTaskId || existingTask.id) : null
    });
    setShowEditModal(true);
  };
  
  // 处理表单输入变化
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // 更新表单数据
    const updatedForm = {
      ...editForm,
      [name]: value
    };
    
    if (name === 'startTime' || name === 'endTime') {
      const parseTime = (timeStr) => {
        const [time, period] = timeStr.split(' ');
        const [hours, minutes] = time.split(':').map(Number);
        let totalHours = hours;
        if (period === 'PM' && hours < 12) {
          totalHours += 12;
        } else if (period === 'AM' && hours === 12) {
          totalHours = 0;
        }
        return totalHours * 60 + minutes;
      };
      
      try {
        const startTimeMinutes = parseTime(updatedForm.startTime);
        const endTimeMinutes = parseTime(updatedForm.endTime);
        let duration = endTimeMinutes - startTimeMinutes;
        
        if (duration < 0) {
          duration += 24 * 60;
        }
        
        updatedForm.duration = duration;
      } catch (error) {
        console.error('Error parsing time:', error);
      }
    }
    
    setEditForm(updatedForm);
    
    if (editFormErrors[name]) {
      setEditFormErrors(prev => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };
  
  // 处理项目选择
  const handleProjectSelect = (projectId) => {
    setEditForm(prev => ({
      ...prev,
      projectId
    }));
    setShowProjectDropdown(false);
  };
  
  const handleGoalSelect = (goalId) => {
    setEditForm(prev => ({
      ...prev,
      goalId
    }));
    setShowGoalDropdown(false);
  };

  const handleTagToggle = (tagId) => {
    setEditForm(prev => {
      const currentTagIds = prev.tagIds || [];
      const newTagIds = currentTagIds.includes(tagId)
        ? currentTagIds.filter(id => id !== tagId)
        : [...currentTagIds, tagId];
      return { ...prev, tagIds: newTagIds };
    });
  };
  
  // 处理目标表单输入变化
  const handleGoalFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setGoalForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // 获取目标列表
  const fetchGoals = async () => {
    try {
      const response = await fetch('http://localhost:8081/api/goals/all');
      if (response.ok) {
        const data = await response.json();
        setGoals(data);
      }
    } catch (error) {
      console.error('Failed to fetch goals:', error);
    }
  };
  
  // 处理创建目标
  const handleCreateGoal = async () => {
    if (goalForm.name.trim() !== '') {
      try {
        const goalData = {
          title: goalForm.name,
          targetValue: goalForm.hours,
          currentValue: 0,
          deadline: goalForm.noEndDate ? null : (goalForm.endDate && goalForm.endDate !== 'Select new date' ? goalForm.endDate : null),
          frequency: goalForm.frequency,
          status: 'ACTIVE'
        };
        
        const response = await fetch('http://localhost:8081/api/goals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(goalData)
        });
        
        if (response.ok) {
          const newGoal = await response.json();
          setGoals(prevGoals => [...prevGoals, newGoal]);
          setShowCreateGoalModal(false);
          // 重置表单
          setGoalForm({
            name: '',
            track: '',
            condition: 'at least',
            hours: 2,
            frequency: 'every day',
            endDate: '',
            noEndDate: false
          });
        }
      } catch (error) {
        console.error('Failed to create goal:', error);
      }
    }
  };
  
  // 打开创建项目模态框
  const handleOpenCreateProjectModal = () => {
    setShowProjectDropdown(false);
    setShowCreateProjectModal(true);
  };
  
  // 处理创建项目
  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return;
    
    try {
      // 调用后端API创建项目
      const response = await fetch('http://localhost:8081/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newProjectName,
          color: newProjectColor
        })
      });
      
      if (response.ok) {
        const newProject = await response.json();
        // 更新项目列表
        setProjects(prev => [...prev, {
          id: newProject.id.toString(),
          name: newProject.name,
          color: newProject.color || '#9CA3AF'
        }]);
        // 自动选择新创建的项目
        setEditForm(prev => ({
          ...prev,
          projectId: newProject.id.toString()
        }));
        // 关闭模态框
        setShowCreateProjectModal(false);
        // 重置表单
        setNewProjectName('');
      } else {
        console.error('Failed to create project:', response.status);
      }
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };
  
  // 关闭创建项目模态框
  const handleCancelCreateProject = () => {
    setShowCreateProjectModal(false);
    setNewProjectName('');
  };
  
  // 处理添加/更新任务
  const handleAddTask = async () => {
    const { taskName, projectId, goalId, startTime, endTime, duration, day, hourIndex, existingTaskId } = editForm;
    
    const errors = {};
    if (!taskName.trim()) {
      errors.taskName = 'Please enter a task description';
    }
    if (!startTime) {
      errors.startTime = 'Please select a start time';
    }
    if (!endTime) {
      errors.endTime = 'Please select an end time';
    }
    
    if (Object.keys(errors).length > 0) {
      setEditFormErrors(errors);
      return;
    }
    setEditFormErrors({});
    
    const dayIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(day);
    const taskDate = new Date(currentWeekStart);
    taskDate.setDate(currentWeekStart.getDate() + dayIndex);
    taskDate.setHours(0, 0, 0, 0);
    
    const parseTime = (timeStr) => {
      const [time, period] = timeStr.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      let totalHours = hours;
      if (period === 'PM' && hours < 12) {
        totalHours += 12;
      } else if (period === 'AM' && hours === 12) {
        totalHours = 0;
      }
      return { hours: totalHours, minutes };
    };
    
    const start = parseTime(startTime);
    const end = parseTime(endTime);
    const startHour = start.hours;
    const startMinute = start.minutes;
    const endHour = end.hours;
    const endMinute = end.minutes;
    
    const startDateTime = new Date(taskDate);
    startDateTime.setHours(startHour, startMinute, 0, 0);
    
    const endDateTime = new Date(taskDate);
    endDateTime.setHours(endHour, endMinute, 0, 0);
    
    const timeLogData = {
      projectId: projectId ? parseInt(projectId) : null,
      taskName: taskName,
      startTime: toLocalISOString(startDateTime),
      endTime: toLocalISOString(endDateTime),
      duration: duration,
      goalId: goalId ? parseInt(goalId) : null,
      tagIds: (editForm.tagIds || []).map(id => parseInt(id))
    };
    
    try {
      let response;
      if (existingTaskId) {
        response = await fetch(`http://localhost:8081/api/time-logs/${existingTaskId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(timeLogData)
        });
      } else {
        response = await fetch('http://localhost:8081/api/time-logs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(timeLogData)
        });
      }
      
      if (response.ok) {
        fetchData();
        fetchGoals();
        setShowEditModal(false);
        setEditFormErrors({});
      } else {
        console.error('Failed to save time log:', response.status);
      }
    } catch (error) {
      console.error('Error saving time log:', error);
    }
  };
  
  // 处理取消编辑
  const handleCancelEdit = () => {
    setShowEditModal(false);
    setEditFormErrors({});
  };
  
  // 处理删除任务
  const handleDeleteTask = async () => {
    const { existingTaskId } = editForm;
    if (existingTaskId) {
      try {
        const response = await fetch(`http://localhost:8081/api/time-logs/${existingTaskId}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          fetchData();
        } else {
          console.error('Failed to delete time log:', response.status);
        }
      } catch (error) {
        console.error('Error deleting time log:', error);
      }
    }
    setShowEditModal(false);
    setEditFormErrors({});
  };
  
  // 处理日期导航
  const handlePrevWeek = () => {
    const prevWeekStart = new Date(currentWeekStart);
    prevWeekStart.setDate(currentWeekStart.getDate() - 7);
    setCurrentWeekStart(prevWeekStart);
  };
  
  const handleNextWeek = () => {
    const nextWeekStart = new Date(currentWeekStart);
    nextWeekStart.setDate(currentWeekStart.getDate() + 7);
    setCurrentWeekStart(nextWeekStart);
  };
  
  // 计算周总时
  const calculateWeekTotal = () => {
    let totalMinutes = 0;
    const countedIds = new Set();
    Object.values(tasks).forEach(task => {
      const taskId = task.parentTaskId || task.id;
      if (countedIds.has(taskId)) return;
      countedIds.add(taskId);
      totalMinutes += task.duration;
    });
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}:00`;
  };
  
  // 格式化经过的时间
  const formatElapsedTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // 按日期分组任
  const getTasksByDate = () => {
    const tasksByDate = {};
    Object.values(tasks).forEach(task => {
      if (!tasksByDate[task.date]) {
        tasksByDate[task.date] = [];
      }
      tasksByDate[task.date].push(task);
    });
    return tasksByDate;
  };
  
  // 计算每日总时
  const calculateDailyTotal = (dateTasks) => {
    const totalMinutes = dateTasks.reduce((total, task) => total + task.duration, 0);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}:00`;
  };
  
  // 处理任务选择
  const handleTaskSelect = (taskId) => {
    setSelectedTasks(prev => {
      if (prev.includes(taskId)) {
        return prev.filter(id => id !== taskId);
      } else {
        return [...prev, taskId];
      }
    });
  };
  
  // 处理日期选择
  const handleDateSelect = (date) => {
    const dateTasks = getTasksByDate()[date] || [];
    const dateTaskIds = dateTasks.map(task => task.id);
    setSelectedTasks(prev => {
      const allSelected = dateTaskIds.every(id => prev.includes(id));
      if (allSelected) {
        return prev.filter(id => !dateTaskIds.includes(id));
      } else {
        return [...prev, ...dateTaskIds.filter(id => !prev.includes(id))];
      }
    });
  };
  
  // 处理快速重
  const handleQuickRestart = (task) => {
    // 实现快速重启逻辑
    console.log('Restarting task:', task);
  };
  
  return (
    <div className="flex flex-col h-full">
      {/* 周导航和视图切换 */}
      <div className="px-6 py-3 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            <button onClick={handlePrevWeek} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={handleNextWeek} className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <h2 className="text-sm font-semibold text-gray-800">
            {(() => {
              const today = new Date();
              const thisWeekStart = new Date(today);
              const day = today.getDay();
              const diff = today.getDate() - day + (day === 0 ? -6 : 1);
              thisWeekStart.setDate(diff);
              const isCurrentWeek = currentWeekStart.toDateString() === thisWeekStart.toDateString();
              const weekNum = calculateWeekNumber(currentWeekStart);
              const startStr = currentWeekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              const weekEndDate = new Date(currentWeekStart);
              weekEndDate.setDate(currentWeekStart.getDate() + 6);
              const endStr = weekEndDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              return isCurrentWeek 
                ? `This week · W${weekNum}` 
                : `${startStr} - ${endStr} · W${weekNum}`;
            })()}
          </h2>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-xs text-gray-500">
            WEEK TOTAL <span className="font-bold text-gray-900">{calculateWeekTotal()}</span>
          </div>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button 
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${currentView === 'calendar' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setCurrentView('calendar')}
            >
              Calendar
            </button>
            <button 
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${currentView === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setCurrentView('list')}
            >
              List
            </button>
            <button 
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${currentView === 'timesheet' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setCurrentView('timesheet')}
            >
              Timesheet
            </button>
          </div>
        </div>
      </div>
      
      {/* 编辑窗口 */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-4 w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Add a description</h3>
              <button 
                className="text-gray-400 hover:text-gray-600"
                onClick={handleCancelEdit}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="mb-4">
              <input
                type="text"
                name="taskName"
                value={editForm.taskName}
                onChange={handleInputChange}
                placeholder="Add a description *"
                className={`w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary ${editFormErrors.taskName ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
              />
              {editFormErrors.taskName && (
                <p className="mt-1 text-sm text-red-500">{editFormErrors.taskName}</p>
              )}
            </div>
            
            <div className="flex items-center space-x-2 mb-4">
              {/* 项目选择 */}
              <div className="relative">
                <button 
                  className="flex items-center space-x-1 border border-gray-300 rounded-md px-2 py-1 text-sm"
                  onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  {editForm.projectId ? (
                    <span className="flex items-center">
                      <span 
                        className="w-2 h-2 rounded-full mr-1" 
                        style={{ backgroundColor: projects.find(p => p.id === editForm.projectId)?.color || '#9CA3AF' }}
                      ></span>
                      {projects.find(p => p.id === editForm.projectId)?.name || 'Select Project'}
                    </span>
                  ) : (
                    <span>Select Project</span>
                  )}
                </button>
                
                {showProjectDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg w-64 z-50">
                    <div className="p-2 border-b border-gray-100">
                      <input 
                        type="text" 
                        placeholder="Search by project, task or client"
                        className="w-full border border-gray-300 rounded-md p-1 text-sm"
                      />
                    </div>
                    <div className="p-2">
                      <div className="text-xs font-medium text-gray-500 mb-1">No Project</div>
                      <div 
                        className="flex items-center p-1 rounded cursor-pointer hover:bg-gray-100"
                        onClick={() => handleProjectSelect('')}
                      >
                        <input 
                          type="radio" 
                          checked={!editForm.projectId}
                          className="mr-2"
                        />
                        <span>No Project</span>
                      </div>
                    </div>
                    <div className="p-2 border-t border-gray-100">
                      <div className="text-xs font-medium text-gray-500 mb-1">SELECTED PROJECT</div>
                      {projects.length > 0 ? (
                        projects.map(project => (
                          <div 
                            key={project.id}
                            className="flex items-center p-1 rounded cursor-pointer hover:bg-gray-100"
                            onClick={() => handleProjectSelect(project.id)}
                          >
                            <input 
                              type="radio" 
                              checked={editForm.projectId === project.id}
                              className="mr-2"
                            />
                            <span className="flex items-center">
                              <span 
                                className="w-2 h-2 rounded-full mr-1" 
                                style={{ backgroundColor: project.color }}
                              ></span>
                              {project.name}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-xs text-gray-400 py-2 italic">No projects available</div>
                      )}
                    </div>
                    <div className="p-2 border-t border-gray-100">
                      <button 
                        className="text-primary text-sm flex items-center hover:bg-gray-50 p-1 rounded"
                        onClick={handleOpenCreateProjectModal}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Create a new project
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Goal选择 */}
              <div className="relative">
                <button 
                  className="flex items-center space-x-1 border border-gray-300 rounded-md px-2 py-1 text-sm"
                  onClick={() => setShowGoalDropdown(!showGoalDropdown)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {editForm.goalId ? (
                    <span className="flex items-center">
                      <span className="w-2 h-2 rounded-full mr-1 bg-green-500"></span>
                      {goals.find(g => g.id.toString() === editForm.goalId)?.title || 'Select Goal'}
                    </span>
                  ) : (
                    <span>Select Goal</span>
                  )}
                </button>
                
                {showGoalDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg w-56 z-50">
                    <div className="p-2">
                      <div 
                        className="flex items-center p-1 rounded cursor-pointer hover:bg-gray-100"
                        onClick={() => handleGoalSelect('')}
                      >
                        <input 
                          type="radio" 
                          checked={!editForm.goalId}
                          className="mr-2"
                        />
                        <span>No Goal</span>
                      </div>
                    </div>
                    {goals.filter(g => g.status !== 'COMPLETED').length > 0 && (
                      <div className="p-2 border-t border-gray-100">
                        <div className="text-xs font-medium text-gray-500 mb-1">ACTIVE GOALS</div>
                        {goals.filter(g => g.status !== 'COMPLETED').map(goal => (
                          <div 
                            key={goal.id}
                            className="flex items-center p-1 rounded cursor-pointer hover:bg-gray-100"
                            onClick={() => handleGoalSelect(goal.id.toString())}
                          >
                            <input 
                              type="radio" 
                              checked={editForm.goalId === goal.id.toString()}
                              className="mr-2"
                            />
                            <span className="flex items-center">
                              <span className="w-2 h-2 rounded-full mr-1 bg-green-500"></span>
                              {goal.title}
                              <span className="text-xs text-gray-400 ml-1">({goal.currentValue?.toFixed(1) || 0}/{goal.targetValue}h)</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {goals.filter(g => g.status === 'COMPLETED').length > 0 && (
                      <div className="p-2 border-t border-gray-100">
                        <div className="text-xs font-medium text-gray-500 mb-1">ACHIEVED</div>
                        {goals.filter(g => g.status === 'COMPLETED').map(goal => (
                          <div 
                            key={goal.id}
                            className="flex items-center p-1 rounded cursor-pointer hover:bg-gray-100 opacity-60"
                            onClick={() => handleGoalSelect(goal.id.toString())}
                          >
                            <input 
                              type="radio" 
                              checked={editForm.goalId === goal.id.toString()}
                              className="mr-2"
                            />
                            <span className="flex items-center">
                              <span className="w-2 h-2 rounded-full mr-1 bg-green-500"></span>
                              {goal.title}
                              <span className="text-xs text-green-600 ml-1">✓ Achieved</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* 标签图标 */}
              <div className="relative">
                <button 
                  className="p-1 rounded hover:bg-gray-100"
                  onClick={() => setShowTagDropdown(!showTagDropdown)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                </button>
                
                {showTagDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg w-48 z-50">
                    <div className="p-2 border-b border-gray-100">
                      <input 
                        type="text" 
                        placeholder="Search tags"
                        className="w-full border border-gray-300 rounded-md p-1 text-sm"
                      />
                    </div>
                    <div className="p-2">
                      {tags.length > 0 ? (
                        tags.map(tag => (
                          <div 
                            key={tag.id}
                            className={`flex items-center p-1 rounded cursor-pointer ${(editForm.tagIds || []).includes(tag.id) ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                            onClick={() => handleTagToggle(tag.id)}
                          >
                            <input 
                              type="checkbox" 
                              checked={(editForm.tagIds || []).includes(tag.id)}
                              className="mr-2"
                              readOnly
                            />
                            <span>#{tag.name}</span>
                          </div>
                        ))
                      ) : (
                        <div className="text-xs text-gray-400 py-2 italic">No tags available</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* 文件夹图?*/}
              <button className="p-1 rounded hover:bg-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              </button>
              
              {/* 美元图标 */}
              <button className="p-1 rounded hover:bg-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            </div>
            
            <div className="flex items-center space-x-2 mb-4">
              <input
                type="text"
                name="startTime"
                value={editForm.startTime}
                onChange={handleInputChange}
                className={`border rounded-md px-2 py-1 text-sm w-32 ${editFormErrors.startTime ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                placeholder="8:00 AM"
              />
              <span>-</span>
              <input
                type="text"
                name="endTime"
                value={editForm.endTime}
                onChange={handleInputChange}
                className={`border rounded-md px-2 py-1 text-sm w-32 ${editFormErrors.endTime ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                placeholder="9:00 AM"
              />
              <span className="text-sm text-gray-500">
                {Math.floor(editForm.duration / 60)}:{(editForm.duration % 60).toString().padStart(2, '0')}:00
              </span>
            </div>
            {(editFormErrors.startTime || editFormErrors.endTime) && (
              <p className="text-sm text-red-500 mb-4">
                {editFormErrors.startTime || editFormErrors.endTime}
              </p>
            )}
            
            <div className="flex justify-end space-x-2">
              {editForm.existingTaskId && (
                <button 
                  className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                  onClick={handleDeleteTask}
                >
                  Delete
                </button>
              )}
              <button 
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
              <button 
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-purple-700"
                onClick={handleAddTask}
              >
                {editForm.existingTaskId ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 创建项目模态框 */}
      {showCreateProjectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-4 w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Create new project</h3>
              <button 
                className="text-gray-400 hover:text-gray-600"
                onClick={handleCancelCreateProject}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="mb-4">
              <div className="flex items-center mb-2">
                <span 
                  className="w-4 h-4 rounded-full mr-2"
                  style={{ backgroundColor: newProjectColor }}
                ></span>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Project name"
                  className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              {!newProjectName.trim() && (
                <div className="text-xs text-red-500">Please enter a Project name</div>
              )}
            </div>
            
            <div className="mb-4">
              <div className="text-sm font-medium text-gray-500 mb-2">Select color</div>
              <div className="flex space-x-2">
                {['#2563EB', '#6366F1', '#F97316', '#10B981', '#EC4899', '#8B5CF6', '#14B8A6', '#F59E0B', '#EF4444', '#10B981'].map(color => (
                  <button
                    key={color}
                    className={`w-6 h-6 rounded-full border-2 ${newProjectColor === color ? 'border-black' : 'border-transparent'}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewProjectColor(color)}
                  />
                ))}
              </div>
            </div>
            
            <div className="flex justify-end">
              <button 
                className="w-full py-2 bg-primary text-white rounded-md text-sm hover:bg-primary/90"
                onClick={handleCreateProject}
                disabled={!newProjectName.trim()}
              >
                Create project
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 创建目标模态框 */}
      {showCreateGoalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Create a goal</h3>
              <button 
                className="text-gray-400 hover:text-gray-600"
                onClick={() => setShowCreateGoalModal(false)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Goal Name */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">GOAL</label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  name="name"
                  value={goalForm.name}
                  onChange={handleGoalFormChange}
                  placeholder="Goal name"
                  className="flex-1 border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button className="p-2 border border-gray-300 rounded-md hover:bg-gray-50">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                </button>
              </div>
            </div>
            
            {/* Track */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">TRACK <span className="text-xs text-gray-500">i</span></label>
              <input
                type="text"
                name="track"
                value={goalForm.track}
                onChange={handleGoalFormChange}
                placeholder="Search for projects, tasks, billable..."
                className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            
            {/* For */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">FOR <span className="text-xs text-gray-500">i</span></label>
              <div className="flex items-center space-x-2">
                <select
                  name="condition"
                  value={goalForm.condition}
                  onChange={handleGoalFormChange}
                  className="border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>at least</option>
                  <option>less than</option>
                </select>
                <input
                  type="number"
                  name="hours"
                  value={goalForm.hours}
                  onChange={handleGoalFormChange}
                  className="border border-gray-300 rounded-md p-2 w-20 focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <span className="text-gray-500">hours</span>
                <select
                  name="frequency"
                  value={goalForm.frequency}
                  onChange={handleGoalFormChange}
                  className="border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>every day</option>
                  <option>every week</option>
                  <option>weekdays</option>
                </select>
              </div>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">UNTIL</label>
              <div className="space-y-2">
                <input
                  type="date"
                  name="endDate"
                  value={goalForm.endDate}
                  onChange={handleGoalFormChange}
                  disabled={goalForm.noEndDate}
                  className={`w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary ${goalForm.noEndDate ? 'bg-gray-50' : ''}`}
                />
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    name="noEndDate"
                    checked={goalForm.noEndDate}
                    onChange={handleGoalFormChange}
                    className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                  <label className="text-sm text-gray-700">No end date</label>
                </div>
              </div>
            </div>
            
            {/* Note */}
            <div className="mb-6 text-xs text-gray-500">
              Note: you cannot change the projects, tasks, tags, billable or recurrence period of a created goal.
            </div>
            
            {/* Buttons */}
            <div className="flex justify-end space-x-2">
              <button 
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                onClick={() => setShowCreateGoalModal(false)}
              >
                Cancel
              </button>
              <button 
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
                onClick={handleCreateGoal}
              >
                Create goal
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex space-x-6">
        {/* 左侧时间表格 */}
        <div className="flex-1">
        {/* 视图内容 */}
        {currentView === 'calendar' ? (
        /* 日历网格 */
        <div className="border border-border rounded-lg overflow-hidden">
          {/* 日期标题 */}
          <div className="grid grid-cols-[40px_1fr_1fr_1fr_1fr_1fr_1fr_1fr] border-b border-gray-100">
            <div></div>
            {weekData.map((day, index) => (
              <div key={index} className={`flex items-center py-2.5 pl-3 ${index < 6 ? 'border-r border-gray-50' : ''}`}>
                <div className="flex items-center space-x-2">
                  <span className={`text-2xl font-bold leading-none ${day.isToday ? 'w-8 h-8 flex items-center justify-center rounded-full bg-primary text-white' : 'text-gray-900'}`}>
                    {day.dayOfMonth}
                  </span>
                  <div className="flex flex-col">
                    <span className={`text-[13px] font-semibold uppercase tracking-wider leading-tight ${day.isToday ? 'text-primary' : 'text-gray-800'}`}>
                      {day.dayOfWeek}
                    </span>
                    <span className="text-[13px] font-medium text-gray-500 leading-tight">
                      {day.totalTime}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* 时间网格 */}
          <div className="grid grid-cols-[40px_1fr_1fr_1fr_1fr_1fr_1fr_1fr]">
            <div className="relative" style={{ height: '720px' }}>
              {[2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24].map((hour, index) => {
                const label = hour === 24 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`;
                return (
                  <span key={index} className="absolute text-[10px] text-gray-400 font-bold" style={{ top: `${index * 60 + 42}px`, right: '4px' }}>{label}</span>
                );
              })}
            </div>
            
            {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map(day => {
              const dayTasks = getTasksForDay(day);
              const layoutTasks = calculateOverlapLayout(dayTasks);
              if (dayTasks.length > 0) {
                console.log(`Day ${day}: ${dayTasks.length} tasks, layout:`, layoutTasks.map(t => ({ 
                  name: t.taskName, 
                  time: `${t.startHour}:${String(t.startMinute).padStart(2,'0')}-${t.endHour}:${String(t.endMinute).padStart(2,'0')}`,
                  col: t._col, 
                  total: t._overlappingTotal 
                })));
              }
              
              return (
                <div key={day} className="border-r border-border relative" style={{ height: '720px' }}>
                  {[2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24].map((hour, index) => (
                    <div key={index} className="absolute w-full border-b border-border" style={{ top: `${index * 60}px`, height: '60px' }} />
                  ))}
                  {layoutTasks.map(task => {
                    const startHour = task.startHour;
                    const endHour = task.endHour;
                    const top = Math.max(0, Math.min(700, ((startHour - 2) * 60 + (task.startMinute || 0)) * 30 / 60));
                    const maxHeight = 720 - top;
                    const height = Math.min(maxHeight, Math.max(16, ((endHour - startHour) * 60 + (task.endMinute || 0) - (task.startMinute || 0)) * 30 / 60));
                    const project = projects.find(p => p.id === task.projectId);
                    const taskColor = project?.color || task.projectColor || '#9CA3AF';
                    
                    const totalCols = task._overlappingTotal || 1;
                    const colIndex = task._col || 0;
                    const leftPercent = (colIndex / totalCols) * 100;
                    const widthPercent = (1 / totalCols) * 100;
                    
                    const isMultiDay = task.totalSegments > 1;
                    const isFirstSegment = isMultiDay && task.segmentIndex === 0;
                    const isLastSegment = isMultiDay && task.segmentIndex === task.totalSegments - 1;
                    const isMiddleSegment = isMultiDay && !isFirstSegment && !isLastSegment;
                    const isBeforeGrid = task.isBeforeGrid;
                    
                    const borderRadius = isBeforeGrid 
                      ? '0px 0px 6px 6px'
                      : isMultiDay 
                        ? `${isFirstSegment ? '6px' : '0px'} ${isFirstSegment ? '6px' : '0px'} ${isLastSegment ? '6px' : '0px'} ${isLastSegment ? '6px' : '0px'}`
                        : '6px';
                    
                    return (
                      <div
                        key={task.key}
                        className="absolute p-0.5 cursor-pointer overflow-hidden time-block"
                        style={{ 
                          top: `${isBeforeGrid ? 0 : top}px`, 
                          height: `${isBeforeGrid ? Math.max(24, height) : height}px`,
                          left: `${leftPercent + 1}%`,
                          width: `${widthPercent - 2}%`,
                          backgroundColor: `${taskColor}18`,
                          borderLeft: `3px solid ${taskColor}`,
                          borderRadius,
                          borderTop: isBeforeGrid ? `2px dashed ${taskColor}` : (isMiddleSegment || isLastSegment ? `2px dashed ${taskColor}` : 'none'),
                          borderBottom: isFirstSegment || isMiddleSegment ? `2px dashed ${taskColor}` : 'none',
                          zIndex: 10
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGridClick(day, startHour - 2, task);
                        }}
                      >
                        <div className="font-medium text-xs truncate text-gray-900">{task.taskName}</div>
                        {(isFirstSegment || !isMultiDay) && (
                          <div className="flex items-center flex-wrap gap-x-1 mt-0.5">
                            {task.projectId && project && (
                              <span className="text-[10px] truncate underline" style={{ color: taskColor }}>
                                {project.name}
                              </span>
                            )}
                            {task.projectId && project && task.goalId && goals.find(g => g.id.toString() === task.goalId) && (
                              <span className="text-[10px]" style={{ color: taskColor }}>·</span>
                            )}
                            {task.goalId && goals.find(g => g.id.toString() === task.goalId) && (
                              <span className="text-[10px] truncate underline" style={{ color: taskColor }}>
                                {goals.find(g => g.id.toString() === task.goalId)?.title}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="text-[10px] text-gray-500 mt-0.5">
                          {task.duration ? `${Math.floor(task.duration / 60)}h ${task.duration % 60}m` : ''}
                          {isMultiDay && isFirstSegment && <span style={{ color: taskColor }} className="ml-0.5">→</span>}
                          {isMultiDay && isLastSegment && <span style={{ color: taskColor }} className="mr-0.5">←</span>}
                          {isMultiDay && isMiddleSegment && <span style={{ color: taskColor }}>↕</span>}
                        </div>
                      </div>
                    );
                  })}
                  <div 
                    className="absolute inset-0 cursor-pointer"
                    style={{ zIndex: 0 }}
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const y = e.clientY - rect.top;
                      const hourIndex = Math.floor(y / 60);
                      handleGridClick(day, hourIndex);
                    }}
                  />
                  {(() => {
                    const now = new Date();
                    const dayIndex = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(day);
                    const weekDay = now.getDay();
                    const todayDayIndex = weekDay === 0 ? 6 : weekDay - 1;
                    if (dayIndex === todayDayIndex) {
                      const currentHour = now.getHours();
                      const currentMinute = now.getMinutes();
                      const topPx = ((currentHour - 2) * 60 + currentMinute) * 30 / 60;
                      if (topPx >= 0 && topPx <= 720) {
                        return (
                          <div className="absolute left-0 right-0 z-20 pointer-events-none" style={{ top: `${topPx}px` }}>
                            <div className="flex items-center">
                              <div className="w-2 h-2 rounded-full bg-red-500 -ml-1"></div>
                              <div className="flex-1 h-px bg-red-500"></div>
                            </div>
                          </div>
                        );
                      }
                    }
                    return null;
                  })()}
                </div>
              );
            })}
          </div>
        </div>
      ) : currentView === 'list' ? (
        /* 列表视图 */
        <div className="bg-white rounded-lg overflow-hidden">
          {/* 批量操作工具?*/}
          {selectedTasks.length > 0 && (
            <div className="bg-gray-50 border-b border-gray-200 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm">{selectedTasks.length} items selected</span>
                <button className="text-sm text-red-500 hover:text-red-700">Delete</button>
                <button className="text-sm text-blue-500 hover:text-blue-700">Edit</button>
              </div>
              <button 
                className="text-sm text-gray-500 hover:text-gray-700"
                onClick={() => setSelectedTasks([])}
              >
                Clear selection
              </button>
            </div>
          )}
          
          {/* 任务列表 */}
          <div className="divide-y divide-gray-100">
            {Object.entries(getTasksByDate()).map(([date, dateTasks]) => {
              const dateObj = new Date(date);
              const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
              const dailyTotal = calculateDailyTotal(dateTasks);
              const allSelected = dateTasks.every(task => selectedTasks.includes(task.id));
              
              return (
                <div key={date} className="py-2">
                  {/* 日期标题 */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <input 
                        type="checkbox" 
                        checked={allSelected} 
                        onChange={() => handleDateSelect(date)}
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      <span className="text-sm font-medium text-gray-900">{formattedDate}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-900">{dailyTotal}</span>
                  </div>
                  
                  {/* 任务条目 */}
                  {dateTasks.map(task => {
                    const isSelected = selectedTasks.includes(task.id);
                    const hours = Math.floor(task.duration / 60);
                    const minutes = task.duration % 60;
                    const formattedDuration = `${hours}:${minutes.toString().padStart(2, '0')}:00`;
                    const project = projects.find(p => p.id === task.projectId);
                    const taskColor = project?.color || task.projectColor || '#9CA3AF';
                    
                    return (
                      <div key={task.id} className={`flex items-center justify-between px-4 py-3 ${isSelected ? 'bg-gray-50' : ''}`}>
                        <div className="flex items-center space-x-3">
                          <input 
                            type="checkbox" 
                            checked={isSelected} 
                            onChange={() => handleTaskSelect(task.id)}
                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                          />
                          <div className="flex items-center space-x-2">
                            <div className="text-sm font-medium text-gray-900">{task.taskName}</div>
                            {task.projectId && project && (
                              <div className="flex items-center space-x-1">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: taskColor }}></div>
                                <div className="text-xs" style={{ color: taskColor }}>{project.name}</div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-xs text-gray-500">{task.startTime} - {task.endTime}</div>
                          <div className="text-sm font-bold text-gray-900">{formattedDuration}</div>
                          <div className="flex items-center space-x-2">
                            <button className="text-gray-400 hover:text-gray-600">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                              </svg>
                            </button>
                            <button 
                              className="text-primary hover:text-purple-700"
                              onClick={() => handleQuickRestart(task)}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Timesheet视图 */
        <TimesheetView 
          projects={projects}
          tasks={tasks}
          currentWeekStart={currentWeekStart}
          calculateWeekTotal={calculateWeekTotal}
          handlePrevWeek={handlePrevWeek}
          handleNextWeek={handleNextWeek}
          calculateWeekNumber={calculateWeekNumber}
          setCurrentView={setCurrentView}
          setCurrentWeekStart={setCurrentWeekStart}
          fetchData={fetchData}
        />
      )}
        </div>
        
        {/* 右侧Goals方框 */}
        <div className="w-64">
          <div className="bg-white rounded-lg border border-border p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Goals</h3>
              <button className="text-primary hover:text-purple-700" onClick={() => setShowCreateGoalModal(true)}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-3">
              {goals.length > 0 ? (
                goals.map(goal => {
                  const isAchieved = goal.status === 'COMPLETED';
                  const progress = goal.targetValue > 0 ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100)) : 0;
                  return (
                    <div key={goal.id} className={`p-3 rounded-md ${isAchieved ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                      <div className="flex items-center space-x-2 mb-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isAchieved ? 'bg-green-500' : 'bg-primary/10'}`}>
                          {isAchieved ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className={`font-medium text-sm truncate ${isAchieved ? 'text-green-700' : ''}`}>{goal.title}</div>
                          {isAchieved && (
                            <span className="text-xs text-green-600 font-medium">✓ Achieved</span>
                          )}
                        </div>
                      </div>
                      <div className="mb-1">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>{(goal.currentValue || 0).toFixed(1)}/{goal.targetValue}h</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className={`h-1.5 rounded-full transition-all duration-300 ${isAchieved ? 'bg-green-500' : 'bg-primary'}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-xs text-gray-400">
                        {goal.frequency === 'every week' ? 'Weekly' : goal.frequency === 'weekdays' ? 'Weekdays' : 'Daily'}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No goals yet
                </div>
              )}
              
              <button className="w-full py-2 border border-dashed border-gray-300 rounded-md text-center text-gray-500 hover:bg-gray-50 transition-colors" onClick={() => setShowCreateGoalModal(true)}>
                + Create a Goal
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TimesheetView = ({ 
  projects, tasks, currentWeekStart, 
  calculateWeekTotal, handlePrevWeek, handleNextWeek, 
  calculateWeekNumber, setCurrentView, setCurrentWeekStart, fetchData
}) => {
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [showCopyDropdown, setShowCopyDropdown] = useState(false);

  const dayNames = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const dayNameToIndex = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };

  const getWeekDates = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(currentWeekStart);
      d.setDate(d.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const getProjectHoursMap = () => {
    const hoursMap = {};
    projects.forEach(p => {
      hoursMap[p.id] = Array(7).fill(0);
    });
    hoursMap['none'] = Array(7).fill(0);

    Object.values(tasks).forEach(task => {
      const pid = task.projectId || 'none';
      if (!hoursMap[pid]) {
        hoursMap[pid] = Array(7).fill(0);
      }
      const dayIndex = dayNameToIndex[task.day];
      if (dayIndex !== undefined) {
        let minutes = 0;
        if (task.totalSegments > 1) {
          minutes = ((task.endHour - task.startHour) * 60) + (task.endMinute - task.startMinute);
        } else {
          minutes = task.duration || 0;
        }
        hoursMap[pid][dayIndex] += minutes;
      }
    });

    return hoursMap;
  };

  const projectHoursMap = getProjectHoursMap();

  const getProjectRows = () => {
    const rows = [];
    projects.forEach(p => {
      const hours = projectHoursMap[p.id] || Array(7).fill(0);
      const totalMinutes = hours.reduce((a, b) => a + b, 0);
      rows.push({
        id: p.id,
        name: p.name,
        color: p.color || '#9CA3AF',
        hours,
        totalMinutes,
      });
    });

    const noneHours = projectHoursMap['none'] || Array(7).fill(0);
    const noneTotal = noneHours.reduce((a, b) => a + b, 0);
    if (noneTotal > 0) {
      rows.push({
        id: 'none',
        name: 'Without project',
        color: '#9CA3AF',
        hours: noneHours,
        totalMinutes: noneTotal,
      });
    }

    return rows;
  };

  const projectRows = getProjectRows();

  const dailyTotals = Array(7).fill(0);
  projectRows.forEach(p => {
    p.hours.forEach((m, i) => {
      dailyTotals[i] += m;
    });
  });
  const grandTotalMinutes = dailyTotals.reduce((a, b) => a + b, 0);

  const formatMinutes = (minutes) => {
    if (minutes === 0) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}:${m.toString().padStart(2, '0')}`;
  };

  const formatTotalHours = (totalMinutes) => {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${h}.${Math.round(m / 60 * 10)} h`;
  };

  const formatWeekTotal = (totalMinutes) => {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const s = 0;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCellDoubleClick = (projectId, dayIndex, currentMinutes) => {
    setEditingCell({ projectId, dayIndex });
    setEditValue(currentMinutes > 0 ? formatMinutes(currentMinutes) : '');
  };

  const handleCellSave = async () => {
    if (!editingCell) return;
    
    const { projectId, dayIndex } = editingCell;
    const parsed = parseTimeInput(editValue);
    if (parsed === null) {
      setEditingCell(null);
      return;
    }

    const existingMinutes = projectHoursMap[projectId]?.[dayIndex] || 0;
    const diffMinutes = parsed - existingMinutes;

    if (diffMinutes !== 0 && projectId !== 'none') {
      const taskDate = new Date(currentWeekStart);
      taskDate.setDate(taskDate.getDate() + dayIndex);
      const startHour = 8;
      const startDateTime = new Date(taskDate);
      startDateTime.setHours(startHour, 0, 0, 0);
      const endDateTime = new Date(startDateTime);
      endDateTime.setMinutes(endDateTime.getMinutes() + Math.abs(diffMinutes));

      try {
        if (diffMinutes > 0) {
          await fetch('http://localhost:8081/api/time-logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId: parseInt(projectId),
              taskName: 'Timesheet entry',
              startTime: toLocalISOString(startDateTime),
              endTime: toLocalISOString(endDateTime),
              duration: diffMinutes,
              goalId: null,
            }),
          });
        }
        fetchData();
      } catch (error) {
        console.error('Error saving timesheet entry:', error);
      }
    }

    setEditingCell(null);
    setEditValue('');
  };

  const parseTimeInput = (value) => {
    if (!value || !value.trim()) return 0;
    const trimmed = value.trim();
    
    const colonMatch = trimmed.match(/^(\d+):(\d+)$/);
    if (colonMatch) {
      return parseInt(colonMatch[1]) * 60 + parseInt(colonMatch[2]);
    }
    
    const dotMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*h$/i);
    if (dotMatch) {
      return Math.round(parseFloat(dotMatch[1]) * 60);
    }
    
    const numMatch = trimmed.match(/^(\d+(?:\.\d+)?)$/);
    if (numMatch) {
      return Math.round(parseFloat(numMatch[1]) * 60);
    }
    
    return null;
  };

  const handleCopyLastWeek = async () => {
    setShowCopyDropdown(false);
    const lastWeekStart = new Date(currentWeekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(lastWeekStart);
    lastWeekEnd.setDate(lastWeekStart.getDate() + 7);

    const formatLocalDateTime = (date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}T00:00:00`;
    };

    try {
      const response = await fetch(
        `http://localhost:8081/api/time-logs/week?startDate=${formatLocalDateTime(lastWeekStart)}&endDate=${formatLocalDateTime(lastWeekEnd)}`
      );
      if (response.ok) {
        const lastWeekLogs = await response.json();
        for (const log of lastWeekLogs) {
          const origStart = new Date(log.startTime);
          const newStart = new Date(origStart);
          newStart.setDate(newStart.getDate() + 7);
          const newEnd = new Date(newStart);
          newEnd.setMinutes(newEnd.getMinutes() + (log.duration || 0));

          const toLocalISOString = (date) => {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            const h = String(date.getHours()).padStart(2, '0');
            const min = String(date.getMinutes()).padStart(2, '0');
            const s = String(date.getSeconds()).padStart(2, '0');
            return `${y}-${m}-${d}T${h}:${min}:${s}`;
          };

          await fetch('http://localhost:8081/api/time-logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId: log.projectId,
              taskName: log.taskName,
              startTime: toLocalISOString(newStart),
              endTime: toLocalISOString(newEnd),
              duration: log.duration,
              goalId: log.goalId,
            }),
          });
        }
        fetchData();
      }
    } catch (error) {
      console.error('Error copying last week:', error);
    }
  };

  const toLocalISOString = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d}T${h}:${min}:${s}`;
  };

  const weekNum = calculateWeekNumber(currentWeekStart);
  const today = new Date();
  const thisWeekStart = new Date(today);
  const thisDay = today.getDay();
  const thisDiff = today.getDate() - thisDay + (thisDay === 0 ? -6 : 1);
  thisWeekStart.setDate(thisDiff);
  const isCurrentWeek = currentWeekStart.toDateString() === thisWeekStart.toDateString();
  const startStr = currentWeekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const weekEndDate = new Date(currentWeekStart);
  weekEndDate.setDate(currentWeekStart.getDate() + 6);
  const endStr = weekEndDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <div className="flex-1">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <button onClick={handlePrevWeek} className="p-1 hover:bg-gray-100 rounded transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 mx-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm font-medium text-gray-700 min-w-[200px] text-center">
              {startStr} - {endStr} · W{weekNum}
            </span>
            <button onClick={handleNextWeek} className="p-1 hover:bg-gray-100 rounded transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            {!isCurrentWeek && (
              <button 
                onClick={() => {
                  const t = new Date();
                  const d = t.getDay();
                  const diff = t.getDate() - d + (d === 0 ? -6 : 1);
                  const start = new Date(t);
                  start.setDate(diff);
                  setCurrentWeekStart(start);
                }}
                className="ml-1 p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <div className="text-sm text-gray-600">
            WEEK TOTAL <span className="font-bold text-gray-900">{formatWeekTotal(grandTotalMinutes)}</span>
          </div>
        </div>
        <button 
          onClick={() => setCurrentView('calendar')}
          className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors flex items-center space-x-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Calendar</span>
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider min-w-[200px]">
                  PROJECT
                </th>
                {dayNames.map((name, i) => (
                  <th key={i} className={`text-center px-2 py-3 text-xs font-semibold uppercase tracking-wider min-w-[90px] ${
                    i >= 5 ? 'text-gray-300' : 'text-gray-400'
                  }`}>
                    <div>{name}</div>
                    <div className={`text-[10px] ${i >= 5 ? 'text-gray-200' : 'text-gray-300'}`}>
                      {weekDates[i] && `${weekDates[i].getMonth() + 1}/${weekDates[i].getDate()}`}
                    </div>
                  </th>
                ))}
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50 min-w-[80px]">
                  TOTAL
                </th>
              </tr>
            </thead>
            <tbody>
              {projectRows.map((project, idx) => (
                <tr 
                  key={project.id} 
                  className={`border-b border-gray-50 hover:bg-blue-50/30 transition-colors ${
                    idx % 2 === 1 ? 'bg-gray-50/20' : ''
                  }`}
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                      <span className="text-sm font-medium text-gray-800">{project.name}</span>
                    </div>
                  </td>
                  {project.hours.map((minutes, i) => {
                    const isEditing = editingCell?.projectId === project.id && editingCell?.dayIndex === i;
                    return (
                      <td key={i} className={`px-2 py-2.5 ${i >= 5 ? 'bg-gray-50/30' : ''}`}>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={handleCellSave}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleCellSave();
                              if (e.key === 'Escape') { setEditingCell(null); setEditValue(''); }
                            }}
                            className="w-full text-center text-sm border border-primary rounded-md px-1 py-1 focus:outline-none focus:ring-1 focus:ring-primary"
                            autoFocus
                            placeholder="0:00"
                          />
                        ) : (
                          <div
                            className={`text-center text-sm rounded-md px-2 py-1 cursor-pointer border transition-colors ${
                              minutes > 0 
                                ? 'bg-gray-50 border-gray-200 text-gray-800 hover:border-primary' 
                                : 'border-transparent hover:border-gray-200 hover:bg-gray-50 text-gray-300'
                            }`}
                            onDoubleClick={() => handleCellDoubleClick(project.id, i, minutes)}
                            title="Double-click to edit"
                          >
                            {minutes > 0 ? formatMinutes(minutes) : ''}
                          </div>
                        )}
                      </td>
                    );
                  })}
                  <td className="text-right px-4 py-2.5 text-sm font-semibold text-gray-900 bg-gray-50/50">
                    {formatTotalHours(project.totalMinutes)}
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={9} className="px-4 py-2">
                  <button 
                    className="flex items-center space-x-1 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                    onClick={() => {
                      const name = prompt('Enter project name:');
                      if (name && name.trim()) {
                        fetch('http://localhost:8081/api/projects', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ name: name.trim(), color: '#6B7280' }),
                        }).then(res => {
                          if (res.ok) fetchData();
                        });
                      }
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Add row</span>
                  </button>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 border-t border-gray-200">
                <td className="px-4 py-3 text-sm font-bold text-gray-900">TOTAL</td>
                {dailyTotals.map((totalMinutes, i) => (
                  <td key={i} className={`text-center px-2 py-3 text-sm font-semibold ${
                    i >= 5 ? 'text-gray-300' : 'text-gray-900'
                  }`}>
                    {totalMinutes > 0 ? formatMinutes(totalMinutes) : '-'}
                  </td>
                ))}
                <td className="text-right px-4 py-3 text-sm font-bold text-gray-900 bg-gray-100/50">
                  {formatTotalHours(grandTotalMinutes)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="relative">
          <button 
            onClick={() => setShowCopyDropdown(!showCopyDropdown)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors flex items-center space-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <span>Copy last week</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showCopyDropdown && (
            <div className="absolute left-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-48 py-1">
              <button
                onClick={handleCopyLastWeek}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Copy from last week
              </button>
            </div>
          )}
        </div>
        <div className="text-sm text-gray-400">
          {projectRows.length} projects · {formatTotalHours(grandTotalMinutes)} total
        </div>
      </div>
    </div>
  );
};

export default Timer;



