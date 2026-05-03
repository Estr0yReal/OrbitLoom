import React, { useState, useEffect } from 'react';

const Overview = () => {
  // 状态管理
  const [summaryData, setSummaryData] = useState([
    {
      title: "Today's Tracked Time",
      value: '0h 0m',
      change: '+0% from yesterday',
      color: 'bg-blue-50 border-blue-100'
    },
    {
      title: "Weekly Total",
      value: '0h 0m',
      change: '+0% from last week',
      color: 'bg-purple-50 border-purple-100'
    },
    {
      title: "Most Tracked Project",
      value: 'None',
      change: '0% of total time',
      color: 'bg-green-50 border-green-100'
    }
  ]);
  
  const [weeklyData, setWeeklyData] = useState([
    { day: 'Mon', hours: 0 },
    { day: 'Tue', hours: 0 },
    { day: 'Wed', hours: 0 },
    { day: 'Thu', hours: 0 },
    { day: 'Fri', hours: 0 },
    { day: 'Sat', hours: 0 },
    { day: 'Sun', hours: 0 }
  ]);
  
  const [projectData, setProjectData] = useState([
    { name: 'None', percentage: 100, color: '#9CA3AF' }
  ]);
  
  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 格式化持续时间（秒 -> hh:mm）
  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  // 格式化日期
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // 获取时间日志数据
  const fetchTimeLogs = async () => {
    setIsLoading(true);
    try {
      // 调用后端API
      const response = await fetch('http://localhost:8081/api/time-logs');
      if (response.ok) {
        const data = await response.json();
        processTimeLogData(data);
      } else {
        console.error('Failed to fetch time logs:', response.status);
      }
    } catch (error) {
      console.error('Error fetching time logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理时间日志数据
  const processTimeLogData = (timeLogs) => {
    if (!timeLogs || timeLogs.length === 0) {
      return;
    }

    // 计算所有时间的总时间
    const allTotalSeconds = timeLogs.reduce((total, log) => total + log.durationSeconds, 0);
    const allFormatted = formatDuration(allTotalSeconds);

    // 计算今天的总时间
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayLogs = timeLogs.filter(log => {
      const logDate = new Date(log.startTime);
      logDate.setHours(0, 0, 0, 0);
      return logDate.getTime() === today.getTime();
    });
    
    const todayTotalSeconds = todayLogs.reduce((total, log) => total + log.durationSeconds, 0);
    const todayFormatted = formatDuration(todayTotalSeconds);

    // 计算本周的总时间
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weekLogs = timeLogs.filter(log => {
      const logDate = new Date(log.startTime);
      return logDate >= weekStart;
    });
    
    const weekTotalSeconds = weekLogs.reduce((total, log) => total + log.durationSeconds, 0);
    const weekFormatted = formatDuration(weekTotalSeconds);

    // 计算每天的时间（本周）
    const dailyHours = [];
    for (let i = 0; i < 7; i++) {
      const currentDay = new Date(weekStart);
      currentDay.setDate(weekStart.getDate() + i);
      currentDay.setHours(0, 0, 0, 0);
      
      const dayLogs = timeLogs.filter(log => {
        const logDate = new Date(log.startTime);
        logDate.setHours(0, 0, 0, 0);
        return logDate.getTime() === currentDay.getTime();
      });
      
      const dayTotalSeconds = dayLogs.reduce((total, log) => total + log.durationSeconds, 0);
      const dayHours = dayTotalSeconds / 3600;
      
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      dailyHours.push({ day: dayNames[i], hours: dayHours });
    }

    // 计算项目分解（基于本周数据）
    const projectMap = new Map();
    weekLogs.forEach(log => {
      const projectName = log.projectName || 'Unknown';
      if (projectMap.has(projectName)) {
        projectMap.set(projectName, { duration: projectMap.get(projectName).duration + log.durationSeconds, color: log.projectColor || projectMap.get(projectName).color });
      } else {
        projectMap.set(projectName, { duration: log.durationSeconds, color: log.projectColor || '#9CA3AF' });
      }
    });

    const weekTotalTime = weekLogs.reduce((total, log) => total + log.durationSeconds, 0);
    const projectList = [];
    projectMap.forEach((data, projectName) => {
      const percentage = weekTotalTime > 0 ? Math.round((data.duration / weekTotalTime) * 100) : 0;
      projectList.push({
        name: projectName,
        percentage: percentage,
        color: data.color
      });
    });

    // 找到最常跟踪的项目
    let mostTrackedProject = 'None';
    let highestPercentage = 0;
    if (projectList.length > 0) {
      projectList.sort((a, b) => b.percentage - a.percentage);
      mostTrackedProject = projectList[0].name;
      highestPercentage = projectList[0].percentage;
    }

    // 准备最近活动数据
    const recent = timeLogs
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
      .slice(0, 5)
      .map((log, index) => ({
        id: index + 1,
        project: log.projectName || 'Unknown',
        task: log.taskName || 'Unknown Task',
        date: formatDate(log.startTime),
        duration: formatDuration(log.durationSeconds)
      }));

    // 更新状态
    setSummaryData([
      {
        title: "Total Tracked Time",
        value: allFormatted,
        change: 'All time',
        color: 'bg-blue-50 border-blue-100'
      },
      {
        title: "Weekly Total",
        value: weekFormatted,
        change: '+0% from last week', // 简化处理，实际应该比较上周的数据
        color: 'bg-purple-50 border-purple-100'
      },
      {
        title: "Most Tracked Project",
        value: mostTrackedProject,
        change: `${highestPercentage}% of total time`,
        color: 'bg-green-50 border-green-100'
      }
    ]);

    setWeeklyData(dailyHours);
    setProjectData(projectList.length > 0 ? projectList : [{ name: 'None', percentage: 100, color: '#9CA3AF' }]);
    setRecentActivity(recent);
  };

  // 初始加载和定时刷新
  useEffect(() => {
    fetchTimeLogs();
    
    // 每30秒刷新一次数据
    const interval = setInterval(fetchTimeLogs, 30000);
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Overview</h2>
      </div>
      
      {/* 摘要卡片 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {summaryData.map((item, index) => (
          <div key={index} className={`rounded-xl border ${item.color} p-4`}>
            <div className="text-sm text-gray-500 mb-1">{item.title}</div>
            <div className="text-2xl font-semibold mb-2">{item.value}</div>
            <div className="text-xs text-green-500">{item.change}</div>
          </div>
        ))}
      </div>
      
      {/* 图表行 */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* 性能图表 */}
        <div className="border border-border rounded-xl p-4">
          <h3 className="text-lg font-semibold mb-4">Time Spent This Week</h3>
          <div className="h-64">
            <div className="flex justify-between items-end h-full">
              {weeklyData.map((day, index) => {
                const maxHours = Math.max(...weeklyData.map(d => d.hours), 1);
                const barHeightPercent = (day.hours / maxHours) * 100;
                return (
                  <div key={index} className="flex flex-col items-center justify-end h-full" style={{ width: '12%' }}>
                    <div 
                      className="bg-primary rounded-t-md transition-all duration-300 hover:bg-primary/80 min-h-[2px]"
                      style={{ height: `${barHeightPercent}%`, width: '60%' }}
                    ></div>
                    <div className="mt-2 text-xs text-gray-500">{day.day}</div>
                    <div className="text-xs font-medium">{day.hours.toFixed(1)}h</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        {/* 项目分解 */}
        <div className="border border-border rounded-xl p-4">
          <h3 className="text-lg font-semibold mb-4">Project Breakdown</h3>
          <div className="h-64 flex flex-col items-center justify-center">
            <div className="flex items-center gap-6 w-full">
              <div className="relative w-40 h-40 flex-shrink-0">
                <div 
                  className="w-full h-full rounded-full" 
                  style={{ 
                    background: projectData.length > 0 && projectData.some(p => p.percentage > 0)
                      ? `conic-gradient(
                          ${projectData.map((project, index) => {
                            const startPercentage = projectData.slice(0, index).reduce((sum, p) => sum + p.percentage, 0);
                            return `${project.color} ${startPercentage}% ${startPercentage + project.percentage}%`;
                          }).join(', ')}
                        )` 
                      : '#E5E7EB'
                  }}
                ></div>
                <div className="absolute inset-6 rounded-full bg-white flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-lg font-semibold">
                      {projectData.length > 0 ? projectData.filter(p => p.name !== 'None').length : 0}
                    </div>
                    <div className="text-xs text-gray-500">Projects</div>
                  </div>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                {projectData.map((project, index) => (
                  <div key={index} className="flex items-center justify-between mb-3">
                    <div className="flex items-center min-w-0">
                      <div 
                        className="w-3 h-3 rounded-full mr-2 flex-shrink-0" 
                        style={{ backgroundColor: project.color }}
                      ></div>
                      <span className="text-sm truncate">{project.name}</span>
                    </div>
                    <span className="text-sm font-medium ml-2 flex-shrink-0">{project.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* 最近活动 */}
      <div className="border border-border rounded-xl p-4">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Project</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Task</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Duration</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.length > 0 ? (
                recentActivity.map((activity, index) => (
                  <tr key={index} className="border-b border-border hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm">{activity.project}</td>
                    <td className="py-3 px-4 text-sm">{activity.task}</td>
                    <td className="py-3 px-4 text-sm">{activity.date}</td>
                    <td className="py-3 px-4 text-sm font-medium">{activity.duration}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-500">No recent activity</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Overview;