import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DataTable } from './DataTable';


const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 2 } }
});

function CentralArea() {
  return (      
            
     <QueryClientProvider client={queryClient}>
      <div className="app">
        <header className="app-header">         
        </header>
        <main>
          <DataTable />
        </main>
      </div>
    </QueryClientProvider>
      
  );
}

export default CentralArea;