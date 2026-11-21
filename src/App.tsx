import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GroupProvider } from '@/context/GroupContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import Layout from '@/components/Layout';
import HomePage from '@/pages/HomePage';
import GroupPage from '@/pages/GroupPage';
import AddExpensePage from '@/pages/AddExpensePage';
import ExpensesPage from '@/pages/ExpensesPage';
import BalancesPage from '@/pages/BalancesPage';
import UseCasesPage from '@/pages/UseCasesPage';
import FaqPage from '@/pages/FaqPage';
import SignUpPage from '@/pages/SignUpPage';
import LoginPage from '@/pages/LoginPage';
import AccountPage from '@/pages/AccountPage';

export default function App() {
  return (
    <ThemeProvider>
      <GroupProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="/group" element={<GroupPage />} />
                <Route path="/add-expense" element={<AddExpensePage />} />
                <Route path="/expenses" element={<ExpensesPage />} />
                <Route path="/balances" element={<BalancesPage />} />
                <Route path="/use-cases" element={<UseCasesPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="*" element={<HomePage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </GroupProvider>
    </ThemeProvider>
  );
}
