import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestOnly, Protected } from './components/Protected';
import AuthPage from './pages/AuthPage';
import Workspace from './pages/Workspace';
export default function App() { return <Routes><Route element={<GuestOnly/>}><Route path="/login" element={<AuthPage/>}/><Route path="/register" element={<AuthPage register/>}/></Route><Route element={<Protected/>}><Route element={<Workspace/>}><Route index element={null}/><Route path="tasks" element={null}/><Route path="my-day" element={null}/><Route path="pending" element={null}/><Route path="completed" element={null}/><Route path="overdue" element={null}/><Route path="upcoming" element={null}/><Route path="profile" element={null}/></Route></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>; }
