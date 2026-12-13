import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GroupProvider } from '@/context/GroupContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import Layout from '@/components/Layout';
import RequireAuth from '@/components/RequireAuth';
import HomePage from '@/pages/HomePage';
import GroupsPage from '@/pages/GroupsPage';
import AddExpensePage from '@/pages/AddExpensePage';
import ExpensesPage from '@/pages/ExpensesPage';
import ExpenseDetailPage from '@/pages/ExpenseDetailPage';
import SettleUpPage from '@/pages/SettleUpPage';
import BalancesPage from '@/pages/BalancesPage';
import UseCasesPage from '@/pages/UseCasesPage';
import FaqPage from '@/pages/FaqPage';
import SignUpPage from '@/pages/SignUpPage';
import LoginPage from '@/pages/LoginPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <GroupProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="/use-cases" element={<UseCasesPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route element={<RequireAuth />}>
                  <Route path="/group" element={<GroupsPage />} />
                  <Route path="/add-expense" element={<AddExpensePage />} />
                  <Route path="/expenses" element={<ExpensesPage />} />
                  <Route path="/expenses/:id" element={<ExpenseDetailPage />} />
                  <Route path="/groups/:groupId/settle-up" element={<SettleUpPage />} />
                  <Route path="/balances" element={<BalancesPage />} />
                </Route>
                <Route path="*" element={<HomePage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </GroupProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
