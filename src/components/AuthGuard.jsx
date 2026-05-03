import React from 'react';
import { Navigate } from 'react-router-dom';

const AuthGuard = ({ children }) => {
  // 检查localStorage中是否有用户token
  const userToken = localStorage.getItem('userToken');
  
  // 如果没有token，重定向到登录页
  if (!userToken) {
    return <Navigate to="/" replace />;
  }
  
  // 如果有token，渲染子组件
  return children;
};

export default AuthGuard;