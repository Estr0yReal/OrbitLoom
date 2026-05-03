import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Clock, 
  FileText, 
  CheckCircle, 
  Folder, 
  Users, 
  CreditCard, 
  Tag, 
  Target, 
  Layers, 
  Search, 
  ChevronDown, 
  Play, 
  X,  
  Plus, 
  Settings,
  ListChecks,
  List as ListIcon,
  User,
  BarChart3
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useLanguage } from '../context/LanguageContext';

const Layout = ({ 
  children, 
  timerState, 
  onTimerToggle, 
  onUpdateTimerTime,
  selectedProject,
  selectedTag,
  onProjectSelect,
  onTagSelect,
  taskDescription,
  onTaskDescriptionChange
}) => {
  // 从props中获取计时器状态
  const { time, isRunning, startTime } = timerState;
  
  // 获取当前路由
  const location = useLocation();
  
  // 下拉菜单状态
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [showTimerInput, setShowTimerInput] = useState(true);
  
  // 使用 timerState.isRunning 来判断计时器状态
  const isTimerStarted = isRunning;
  
  // 获取全局用户状态
  const { user } = useUser();
  const { t, language, toggleLanguage } = useLanguage();
  
  // 项目和标签数据
  const [projects, setProjects] = useState([]);
  const [tags, setTags] = useState([]);
  
  // 获取项目和标签数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        const projectsResponse = await fetch('http://localhost:8081/api/projects');
        if (projectsResponse.ok) {
          const projectsData = await projectsResponse.json();
          setProjects(projectsData);
        }
        
        const tagsResponse = await fetch('http://localhost:8081/api/tags');
        if (tagsResponse.ok) {
          const tagsData = await tagsResponse.json();
          setTags(tagsData);
        }
      } catch (error) {
        console.error('Error fetching projects and tags:', error);
      }
    };
    
    fetchData();

    const handleDataChanged = () => {
      fetchData();
    };
    window.addEventListener('projects-changed', handleDataChanged);
    window.addEventListener('tags-changed', handleDataChanged);
    return () => {
      window.removeEventListener('projects-changed', handleDataChanged);
      window.removeEventListener('tags-changed', handleDataChanged);
    };
  }, []);
  
  // 计时器逻辑
  useEffect(() => {
    let interval;
    if (isRunning && startTime) {
      interval = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now - startTime) / 1000);
        onUpdateTimerTime(elapsed);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isRunning, startTime, onUpdateTimerTime]);
  
  // 格式化时间
  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(1, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  return (
    <div className="flex h-screen bg-background text-text">
      {/* 左侧边栏 */}
      <aside className="w-53 bg-sidebar border-r border-border flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-primary">OrbitLoom</h1>
          <p className="text-sm text-gray-500">Mind in order, life in orbit</p>
        </div>
        
        <div className="flex-1 px-4">
          <div className="mb-8">
            <h2 className="text-xs uppercase text-gray-500 font-semibold mb-2">Track</h2>
            <ul>
              <li>
                <Link 
                  to="/overview" 
                  className={`flex items-center px-3 py-2 rounded-md text-xs ${location.pathname === '/overview' ? 'bg-primary bg-opacity-10 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  <span>{t('sidebar.overview')}</span>
                </Link>
              </li>
              <li>
                <Link 
                  to="/timer" 
                  className={`flex items-center px-3 py-2 rounded-md text-xs ${location.pathname === '/timer' ? 'bg-primary bg-opacity-10 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <Clock className="w-4 h-4 mr-2" />
                  <span>{t('sidebar.timer')}</span>
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="mb-8">
            <h2 className="text-xs uppercase text-gray-500 font-semibold mb-2">Analyze</h2>
            <ul>
              <li>
                <Link 
                  to="/reports" 
                  className={`flex items-center px-3 py-2 rounded-md text-xs ${location.pathname === '/reports' ? 'bg-primary bg-opacity-10 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  <span>{t('sidebar.reports')}</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/approval"
                  className={`flex items-center px-3 py-2 rounded-md text-xs ${location.pathname === '/approval' ? 'bg-primary bg-opacity-10 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  <span>{t('sidebar.approvals')}</span>
                </Link>
              </li>
            </ul>
          </div>
          
          <div className="mb-8">
            <h2 className="text-xs uppercase text-gray-500 font-semibold mb-2">Manage</h2>
            <ul>

              <li>
                <Link 
                  to="/projects" 
                  className={`flex items-center px-3 py-2 rounded-md text-xs ${location.pathname === '/projects' ? 'bg-primary bg-opacity-10 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <Folder className="w-4 h-4 mr-2" />
                  <span>{t('sidebar.projects')}</span>
                </Link>
              </li>
              <li>
                <Link 
                  to="/tags" 
                  className={`flex items-center px-3 py-2 rounded-md text-xs ${location.pathname === '/tags' ? 'bg-primary bg-opacity-10 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <Tag className="w-4 h-4 mr-2" />
                  <span>{t('sidebar.tags')}</span>
                </Link>
              </li>
              <li>
                <Link 
                  to="/goals" 
                  className={`flex items-center px-3 py-2 rounded-md text-xs ${location.pathname === '/goals' ? 'bg-primary bg-opacity-10 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <Target className="w-4 h-4 mr-2" />
                  <span>{t('sidebar.goals')}</span>
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h2 className="text-xs uppercase text-gray-500 font-semibold mb-2">Admin</h2>
            <ul>
              <li>
                <Link 
                  to="/settings" 
                  className={`flex items-center px-3 py-2 rounded-md text-xs ${location.pathname === '/settings' ? 'bg-primary bg-opacity-10 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  <span>{t('sidebar.settings')}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        {/* 用户个人资料 */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                {user.avatarUrl ? (
                  <img src={`http://localhost:8081${user.avatarUrl}`} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary font-medium">
                    {(user.nickname || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <div className="text-sm font-medium">{user.nickname || user.email || 'User'}</div>
                <div className="text-xs text-gray-500">{user.plan} {t('sidebar.plan')}</div>
              </div>
            </div>
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-1 text-xs text-gray-400 hover:text-gray-600 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
              title={language === 'en' ? '切换到中文' : 'Switch to English'}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
              </svg>
              <span>{language === 'en' ? '中' : 'EN'}</span>
            </button>
          </div>
        </div>
      </aside>
      
      {/* 主内容区域 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部导航栏 */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6">
          {/* Timer input - 左侧 */}
          {showTimerInput && (
            <div className="flex-1 mr-4">
              <input
                type="text"
                value={taskDescription}
                onChange={(e) => onTaskDescriptionChange(e.target.value)}
                placeholder={isTimerStarted ? "Add a description" : "What are you working on?"}
                className="w-full px-3 py-1.5 text-base font-medium focus:outline-none"
                autoFocus
              />
            </div>
          )}
          
          {/* Timer controls - 右侧 */}
          <div className="flex items-center space-x-4 bg-white p-3 rounded-lg shadow-sm border border-gray-100">
            {/* Project selection */}
            {showTimerInput && (
              <div className="relative">
                <button 
                  className="flex items-center space-x-1 text-gray-600 hover:text-primary border border-gray-300 rounded-md px-2 py-1.5 text-sm"
                  onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                >
                  <Folder className="w-4 h-4" />
                  <span>
                    {selectedProject ? selectedProject.name : 'Select Project'}
                  </span>
                </button>
                {showProjectDropdown && (
                  <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                    <div className="p-2 border-b border-gray-100">
                      <div className="text-xs font-medium text-gray-500">PROJECTS</div>
                    </div>
                    {projects.length > 0 ? (
                      projects.map(project => (
                        <div 
                          key={project.id}
                          className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center space-x-2"
                          onClick={() => {
                            onProjectSelect(project);
                            setShowProjectDropdown(false);
                          }}
                        >
                          <span 
                            className="w-2 h-2 rounded-full" 
                            style={{ backgroundColor: project.color || '#9CA3AF' }}
                          ></span>
                          <span>{project.name}</span>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-xs text-gray-400 italic">No projects available</div>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {/* Tag selection */}
            {showTimerInput && (
              <div className="relative">
                <button 
                  className="flex items-center space-x-1 text-gray-600 hover:text-primary border border-gray-300 rounded-md px-2 py-1.5 text-sm"
                  onClick={() => setShowTagDropdown(!showTagDropdown)}
                >
                  <Tag className="w-4 h-4" />
                  <span>
                    {selectedTag ? selectedTag.name : 'Select Tag'}
                  </span>
                </button>
                {showTagDropdown && (
                  <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                    {tags.length > 0 ? (
                      tags.map(tag => (
                        <div 
                          key={tag.id}
                          className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                          onClick={() => {
                            onTagSelect(tag);
                            setShowTagDropdown(false);
                          }}
                        >
                          {tag.name}
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-xs text-gray-400 italic">No tags available</div>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {/* Timer display and start button */}
            <div className="flex items-center space-x-4">
              <span className="text-xl font-mono font-medium">{formatTime(time)}</span>
              <button
                className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors"
                onClick={() => {
                  onTimerToggle();
                }}
              >
                {isRunning ? <X className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </header>
        
        {/* 内容区域 */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;