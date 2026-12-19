import RequireSession from './components/RequireSession';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout';
import Login from './pages/login/login';
import Register from './pages/register/register';
import Dashboard from './pages/dashboard/dashboard';
import Debts from './pages/debts/debts';
import Archive from './pages/archive/archive';
import Contacts from './pages/contacts/contacts';
import Folders from './pages/folders/folders';
import Users from './pages/users/users';
import Profile from './pages/profile/profile';

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<RequireSession />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/debts" element={<Debts />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/folders" element={<Folders />} />
          <Route path="/users" element={<Users />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

export default App;
