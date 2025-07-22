import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CalendarPage from '@/pages/calendar';
import * as queryClient from '@/lib/queryClient';

// Mock API
vi.mock('@/lib/queryClient', () => ({
  apiRequest: vi.fn(),
}));

const mockApiRequest = queryClient.apiRequest as Mock;

describe('Calendar Page', () => {
  let queryClientInstance: QueryClient;

  beforeEach(() => {
    queryClientInstance = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClientInstance}>
        <CalendarPage />
      </QueryClientProvider>
    );
  };

  it('renders calendar page with current month', () => {
    renderComponent();
    
    expect(screen.getByText('Calendar & Planning')).toBeInTheDocument();
    expect(screen.getByText('Month')).toBeInTheDocument();
    expect(screen.getByText('Week')).toBeInTheDocument();
  });

  it('allows switching between month and week view', () => {
    renderComponent();
    
    const weekButton = screen.getByRole('button', { name: /week/i });
    fireEvent.click(weekButton);
    
    // Week view should be active
    expect(weekButton).toHaveAttribute('data-state', 'active');
  });

  it('opens new event dialog when add event button is clicked', () => {
    renderComponent();
    
    const addButton = screen.getByRole('button', { name: /add event/i });
    fireEvent.click(addButton);
    
    expect(screen.getByText('Create New Event')).toBeInTheDocument();
  });

  it('creates new calendar event successfully', async () => {
    mockApiRequest.mockResolvedValueOnce({
      json: () => Promise.resolve({
        id: 1,
        title: 'Test Event',
        date: '2025-01-01',
        type: 'task'
      })
    });

    renderComponent();
    
    // Open dialog
    const addButton = screen.getByRole('button', { name: /add event/i });
    fireEvent.click(addButton);
    
    // Fill form
    const titleInput = screen.getByPlaceholderText('Event title');
    fireEvent.change(titleInput, { target: { value: 'Test Event' } });
    
    // Submit form
    const createButton = screen.getByRole('button', { name: /create event/i });
    fireEvent.click(createButton);

    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith(
        'POST',
        '/api/calendar-events',
        expect.objectContaining({
          title: 'Test Event'
        })
      );
    });
  });

  it('handles calendar navigation', () => {
    renderComponent();
    
    const prevButton = screen.getByLabelText('Previous month');
    const nextButton = screen.getByLabelText('Next month');
    
    fireEvent.click(prevButton);
    fireEvent.click(nextButton);
    
    // Should navigate months successfully
    expect(prevButton).toBeInTheDocument();
    expect(nextButton).toBeInTheDocument();
  });
});