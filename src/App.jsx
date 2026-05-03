import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Timer from './components/Timer';
import Overview from './components/Overview';
import Projects from './components/Projects';
import Tags from './components/Tags';
import Settings from './components/Settings';
import Goals from './components/Goals';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Register from './components/Register';
import Reports from './components/Reports';
import Approval from './components/Approval';
import AuthGuard from './components/AuthGuard';
import { UserProvider } from './context/UserContext';
import { LanguageProvider } from './context/LanguageContext';

function App() {
  // 时间记录状态
  const [timerState, setTimerState] = useState({
    time: 0,
    isRunning: false,
    startTime: null,
    endTime: null
  });
  
  // 项目和标签状态
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedTag, setSelectedTag] = useState(null);
  const [taskDescription, setTaskDescription] = useState('');
  
  // 处理计时器切换
  const handleTimerToggle = () => {
    if (!timerState.isRunning) {
      // 开始计时
      const now = new Date();
      setTimerState(prev => ({
        ...prev,
        startTime: now,
        endTime: null,
        isRunning: true,
        time: 0
      }));
    } else {
      // 结束计时
      const now = new Date();
      setTimerState(prev => ({
        ...prev,
        endTime: now,
        isRunning: false,
        taskDescription: taskDescription
      }));
      // 重置任务描述为初始状态
      setTaskDescription('');
    }
  };
  
  // 更新计时器时间
  const updateTimerTime = (time) => {
    setTimerState(prev => ({
      ...prev,
      time
    }));
  };
  
  // 处理任务描述变化
  const handleTaskDescriptionChange = (description) => {
    setTaskDescription(description);
  };
  
  // 处理项目选择
  const handleProjectSelect = (project) => {
    setSelectedProject(project);
  };
  
  // 处理标签选择
  const handleTagSelect = (tag) => {
    setSelectedTag(tag);
  };

  return (
    <LanguageProvider>
    <UserProvider>
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/timer" element={
          <AuthGuard>
            <Layout 
              timerState={timerState}
              onTimerToggle={handleTimerToggle}
              onUpdateTimerTime={updateTimerTime}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
              onProjectSelect={handleProjectSelect}
              onTagSelect={handleTagSelect}
              taskDescription={taskDescription}
              onTaskDescriptionChange={handleTaskDescriptionChange}
            >
              <Timer
                timerState={timerState}
                selectedProject={selectedProject}
                selectedTag={selectedTag}
                taskDescription={taskDescription}
              />
            </Layout>
          </AuthGuard>
        } />
        <Route path="/overview" element={
          <AuthGuard>
            <Layout 
              timerState={timerState}
              onTimerToggle={handleTimerToggle}
              onUpdateTimerTime={updateTimerTime}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
              onProjectSelect={handleProjectSelect}
              onTagSelect={handleTagSelect}
              taskDescription={taskDescription}
              onTaskDescriptionChange={handleTaskDescriptionChange}
            >
              <Overview />
            </Layout>
          </AuthGuard>
        } />
        <Route path="/projects" element={
          <AuthGuard>
            <Layout 
              timerState={timerState}
              onTimerToggle={handleTimerToggle}
              onUpdateTimerTime={updateTimerTime}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
              onProjectSelect={handleProjectSelect}
              onTagSelect={handleTagSelect}
              taskDescription={taskDescription}
              onTaskDescriptionChange={handleTaskDescriptionChange}
            >
              <Projects />
            </Layout>
          </AuthGuard>
        } />
        <Route path="/tags" element={
          <AuthGuard>
            <Layout 
              timerState={timerState}
              onTimerToggle={handleTimerToggle}
              onUpdateTimerTime={updateTimerTime}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
              onProjectSelect={handleProjectSelect}
              onTagSelect={handleTagSelect}
              taskDescription={taskDescription}
              onTaskDescriptionChange={handleTaskDescriptionChange}
            >
              <Tags />
            </Layout>
          </AuthGuard>
        } />

        <Route path="/goals" element={
          <AuthGuard>
            <Layout 
              timerState={timerState}
              onTimerToggle={handleTimerToggle}
              onUpdateTimerTime={updateTimerTime}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
              onProjectSelect={handleProjectSelect}
              onTagSelect={handleTagSelect}
              taskDescription={taskDescription}
              onTaskDescriptionChange={handleTaskDescriptionChange}
            >
              <Goals />
            </Layout>
          </AuthGuard>
        } />
        <Route path="/settings" element={
          <AuthGuard>
            <Layout 
              timerState={timerState}
              onTimerToggle={handleTimerToggle}
              onUpdateTimerTime={updateTimerTime}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
              onProjectSelect={handleProjectSelect}
              onTagSelect={handleTagSelect}
              taskDescription={taskDescription}
              onTaskDescriptionChange={handleTaskDescriptionChange}
            >
              <Settings />
            </Layout>
          </AuthGuard>
        } />
        <Route path="/reports" element={
          <AuthGuard>
            <Layout 
              timerState={timerState}
              onTimerToggle={handleTimerToggle}
              onUpdateTimerTime={updateTimerTime}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
              onProjectSelect={handleProjectSelect}
              onTagSelect={handleTagSelect}
              taskDescription={taskDescription}
              onTaskDescriptionChange={handleTaskDescriptionChange}
            >
              <Reports />
            </Layout>
          </AuthGuard>
        } />
        <Route path="/approval" element={
          <AuthGuard>
            <Layout 
              timerState={timerState}
              onTimerToggle={handleTimerToggle}
              onUpdateTimerTime={updateTimerTime}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
              onProjectSelect={handleProjectSelect}
              onTagSelect={handleTagSelect}
              taskDescription={taskDescription}
              onTaskDescriptionChange={handleTaskDescriptionChange}
            >
              <Approval />
            </Layout>
          </AuthGuard>
        } />
      </Routes>
    </Router>
    </UserProvider>
    </LanguageProvider>
  );
}

export default App;