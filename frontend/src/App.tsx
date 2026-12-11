import React from 'react';
import { Toaster } from 'sonner';
import { AppProvider } from '@/contexts/AppContext';
import { ApprovalProvider } from '@/contexts/ApprovalContext';
import { ExpenseProvider } from '@/contexts/ExpenseContext';
import { InvoiceProvider } from '@/contexts/InvoiceContext';
import { AppRouter } from '@/routes/AppRouter';

export const App: React.FC = () => (
  <AppProvider>
    <ExpenseProvider>
      <InvoiceProvider>
        <ApprovalProvider>
          <AppRouter />
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              style: {
                fontFamily: 'Inter, Plus Jakarta Sans, sans-serif',
              },
            }}
          />
        </ApprovalProvider>
      </InvoiceProvider>
    </ExpenseProvider>
  </AppProvider>
);

export default App;
