import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Calendar as CalendarIcon, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  MapPin,
  User,
  CheckCircle,
  AlertCircle,
  Coffee
} from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths, startOfWeek, endOfWeek, isSameMonth } from "date-fns";

interface CalendarEvent {
  id: number;
  title: string;
  description?: string;
  date: string;
  endDate?: string;
  time?: string;
  endTime?: string;
  allDay?: boolean;
  type: 'task' | 'appointment' | 'reminder' | 'meeting' | 'personal';
  priority: 'low' | 'medium' | 'high';
  completed?: boolean;
  location?: string;
  createdAt: string;
}

export default function CalendarPage() {
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [showNewEventDialog, setShowNewEventDialog] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: '',
    endDate: '',
    time: '',
    endTime: '',
    allDay: false,
    type: 'task' as CalendarEvent['type'],
    priority: 'medium' as CalendarEvent['priority'],
    location: ''
  });

  // Fetch calendar events
  const { data: events = [], isLoading } = useQuery<CalendarEvent[]>({
    queryKey: ['/api/calendar-events']
  });

  // Create event mutation
  const createEventMutation = useMutation({
    mutationFn: async (eventData: typeof newEvent) => {
      const response = await fetch('/api/calendar-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      });
      if (!response.ok) throw new Error('Failed to create event');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
      setShowNewEventDialog(false);
      setNewEvent({
        title: '',
        description: '',
        date: '',
        endDate: '',
        time: '',
        endTime: '',
        allDay: false,
        type: 'task' as CalendarEvent['type'],
        priority: 'medium' as CalendarEvent['priority'],
        location: ''
      });
    }
  });

  // Toggle event completion
  const toggleEventMutation = useMutation({
    mutationFn: async ({ eventId, completed }: { eventId: number; completed: boolean }) => {
      const response = await fetch(`/api/calendar-events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed })
      });
      if (!response.ok) throw new Error('Failed to update event');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calendar-events'] });
    }
  });

  // Calculate calendar range based on view mode
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  let calendarDays: Date[];
  if (viewMode === 'week') {
    const weekStart = startOfWeek(currentDate);
    const weekEnd = endOfWeek(currentDate);
    calendarDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  } else {
    const weekStart = startOfWeek(monthStart);
    const weekEnd = endOfWeek(monthEnd);
    calendarDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  }

  const getEventTypeIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'task': return <CheckCircle className="w-3 h-3" />;
      case 'appointment': return <User className="w-3 h-3" />;
      case 'meeting': return <Coffee className="w-3 h-3" />;
      case 'reminder': return <AlertCircle className="w-3 h-3" />;
      default: return <CalendarIcon className="w-3 h-3" />;
    }
  };

  const getEventTypeColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'task': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300';
      case 'appointment': return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300';
      case 'meeting': return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300';
      case 'reminder': return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300';
      default: return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  const getEventsForDate = (date: Date) => {
    return events.filter((event: CalendarEvent) => 
      isSameDay(new Date(event.date), date)
    );
  };

  const openNewEventDialog = (date?: Date) => {
    if (date) {
      setNewEvent({
        ...newEvent,
        date: format(date, 'yyyy-MM-dd')
      });
    }
    setShowNewEventDialog(true);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen w-full">
        <div className="max-w-7xl mx-auto container-responsive py-4 sm:py-6 lg:py-8">
          <div className="bg-muted animate-pulse rounded-lg p-6 h-96" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full">
      <div className="max-w-7xl mx-auto container-responsive py-4 sm:py-6 lg:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Calendar</h1>
            <p className="text-muted-foreground">Plan and schedule your tasks and events</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={viewMode} onValueChange={(value: 'month' | 'week') => setViewMode(value)}>
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="week">Week</SelectItem>
              </SelectContent>
            </Select>
            <Dialog open={showNewEventDialog} onOpenChange={setShowNewEventDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Event
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New Event</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Title</label>
                    <Input
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                      placeholder="Event title..."
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Description</label>
                    <Textarea
                      value={newEvent.description}
                      onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                      placeholder="Event description..."
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Date</label>
                      <Input
                        type="date"
                        value={newEvent.date}
                        onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Time</label>
                      <Input
                        type="time"
                        value={newEvent.time}
                        onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Type</label>
                      <Select
                        value={newEvent.type}
                        onValueChange={(value: CalendarEvent['type']) => setNewEvent({ ...newEvent, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="task">Task</SelectItem>
                          <SelectItem value="appointment">Appointment</SelectItem>
                          <SelectItem value="meeting">Meeting</SelectItem>
                          <SelectItem value="reminder">Reminder</SelectItem>
                          <SelectItem value="personal">Personal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Priority</label>
                      <Select
                        value={newEvent.priority}
                        onValueChange={(value: CalendarEvent['priority']) => setNewEvent({ ...newEvent, priority: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Location</label>
                    <Input
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                      placeholder="Event location (optional)"
                    />
                  </div>
                  <Button 
                    onClick={() => createEventMutation.mutate(newEvent)}
                    disabled={createEventMutation.isPending || !newEvent.title || !newEvent.date}
                    className="w-full"
                  >
                    Create Event
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Calendar Navigation */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                if (viewMode === 'week') {
                  setCurrentDate(new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000));
                } else {
                  setCurrentDate(subMonths(currentDate, 1));
                }
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h2 className="text-lg font-semibold min-w-[200px] text-center">
              {viewMode === 'week' 
                ? `Week of ${format(startOfWeek(currentDate), 'MMM d, yyyy')}`
                : format(currentDate, 'MMMM yyyy')
              }
            </h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                if (viewMode === 'week') {
                  setCurrentDate(new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000));
                } else {
                  setCurrentDate(addMonths(currentDate, 1));
                }
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </Button>
        </div>

        {/* Calendar Grid */}
        <Card>
          <CardContent className="p-4">
            {/* Calendar Header */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-sm font-medium text-muted-foreground p-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className={`grid gap-2 ${viewMode === 'week' ? 'grid-cols-7' : 'grid-cols-7'}`}>
              {calendarDays.map((day) => {
                const dayEvents = getEventsForDate(day);
                const isCurrentMonth = viewMode === 'week' || isSameMonth(day, currentDate);
                const isDayToday = isToday(day);

                return (
                  <div
                    key={day.toISOString()}
                    className={`${viewMode === 'week' ? 'min-h-[120px]' : 'min-h-[100px]'} p-2 border rounded-lg cursor-pointer transition-colors ${
                      isDayToday 
                        ? 'bg-primary/10 border-primary/20' 
                        : isCurrentMonth 
                        ? 'bg-background border-border hover:bg-muted/50' 
                        : 'bg-muted/30 text-muted-foreground'
                    }`}
                    onClick={() => openNewEventDialog(day)}
                  >
                    <div className={`text-sm font-medium mb-2 ${isDayToday ? 'text-primary' : ''}`}>
                      {viewMode === 'week' 
                        ? format(day, 'EEE d') 
                        : format(day, 'd')
                      }
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, viewMode === 'week' ? 4 : 2).map((event: CalendarEvent) => (
                        <div
                          key={event.id}
                          className={`text-xs p-1 rounded border text-wrap ${getEventTypeColor(event.type)} ${
                            event.completed ? 'opacity-50 line-through' : ''
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (event.type === 'task') {
                              toggleEventMutation.mutate({
                                eventId: event.id,
                                completed: !event.completed
                              });
                            }
                          }}
                        >
                          <div className="flex items-center gap-1">
                            {getEventTypeIcon(event.type)}
                            <span className="truncate">{event.title}</span>
                          </div>
                          {event.time && (
                            <div className="flex items-center gap-1 mt-1">
                              <Clock className="w-2 h-2" />
                              <span>{event.time}</span>
                            </div>
                          )}
                        </div>
                      ))}
                      {dayEvents.length > (viewMode === 'week' ? 4 : 2) && (
                        <div className="text-xs text-muted-foreground text-center">
                          +{dayEvents.length - (viewMode === 'week' ? 4 : 2)} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Today's Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              {events.filter((event: CalendarEvent) => 
                isSameDay(new Date(event.date), new Date())
              ).length > 0 ? (
                <div className="space-y-3">
                  {events
                    .filter((event: CalendarEvent) => isSameDay(new Date(event.date), new Date()))
                    .map((event: CalendarEvent) => (
                      <div key={event.id} className="flex items-center gap-3 p-3 border rounded-lg">
                        <div className={`p-1 rounded border ${getEventTypeColor(event.type)}`}>
                          {getEventTypeIcon(event.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`font-medium text-wrap ${event.completed ? 'line-through opacity-50' : ''}`}>
                              {event.title}
                            </span>
                            <Badge variant="outline" className={getEventTypeColor(event.type)}>
                              {event.type}
                            </Badge>
                          </div>
                          {event.time && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                              <Clock className="w-3 h-3" />
                              {event.time}
                            </div>
                          )}
                          {event.location && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                              <MapPin className="w-3 h-3" />
                              <span className="text-wrap">{event.location}</span>
                            </div>
                          )}
                        </div>
                        {event.type === 'task' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleEventMutation.mutate({
                              eventId: event.id,
                              completed: !event.completed
                            })}
                            disabled={toggleEventMutation.isPending}
                          >
                            {event.completed ? (
                              <CheckCircle className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <CheckCircle className="w-4 h-4 text-muted-foreground" />
                            )}
                          </Button>
                        )}
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">No events scheduled for today</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{events.length}</div>
                  <div className="text-sm text-muted-foreground">Total Events</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-600">
                    {events.filter((e: CalendarEvent) => e.completed).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {events.filter((e: CalendarEvent) => 
                      isSameDay(new Date(e.date), new Date())
                    ).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Today</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-600">
                    {events.filter((e: CalendarEvent) => 
                      new Date(e.date) > new Date() && !e.completed
                    ).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Upcoming</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}