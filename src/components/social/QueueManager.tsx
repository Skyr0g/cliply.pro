import { useState } from 'react';
import { Plus, Clock, Trash2, Calendar, ToggleLeft, ToggleRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { usePublishingQueues, PublishingQueue } from '@/hooks/usePublishingQueues';

const DAYS = ['Nd', 'Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob'];

interface TimeSlot {
  dayOfWeek: number;
  hour: number;
  minute: number;
}

export function QueueManager() {
  const { queues, loading, createQueue, updateQueue, deleteQueue, getNextSlot } = usePublishingQueues();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newQueueName, setNewQueueName] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]); // Pon-Pt
  const [selectedTime, setSelectedTime] = useState('09:00');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateQueue = async () => {
    if (!newQueueName.trim()) {
      toast({ title: 'Błąd', description: 'Nazwa kolejki jest wymagana', variant: 'destructive' });
      return;
    }

    if (selectedDays.length === 0) {
      toast({ title: 'Błąd', description: 'Wybierz przynajmniej jeden dzień', variant: 'destructive' });
      return;
    }

    setIsCreating(true);
    try {
      const [hour, minute] = selectedTime.split(':').map(Number);
      const timeSlots: TimeSlot[] = selectedDays.map(day => ({
        dayOfWeek: day,
        hour,
        minute,
      }));

      await createQueue(newQueueName, timeSlots);
      toast({ title: 'Sukces', description: 'Kolejka została utworzona' });
      setShowCreateDialog(false);
      setNewQueueName('');
      setSelectedDays([1, 2, 3, 4, 5]);
      setSelectedTime('09:00');
    } catch (err) {
      toast({ title: 'Błąd', description: 'Nie udało się utworzyć kolejki', variant: 'destructive' });
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleActive = async (queue: PublishingQueue) => {
    try {
      await updateQueue(queue.id, { is_active: !queue.is_active });
      toast({ title: queue.is_active ? 'Kolejka wstrzymana' : 'Kolejka aktywowana' });
    } catch (err) {
      toast({ title: 'Błąd', description: 'Nie udało się zaktualizować kolejki', variant: 'destructive' });
    }
  };

  const handleDelete = async (queueId: string) => {
    try {
      await deleteQueue(queueId);
      toast({ title: 'Kolejka usunięta' });
    } catch (err) {
      toast({ title: 'Błąd', description: 'Nie udało się usunąć kolejki', variant: 'destructive' });
    }
  };

  const handleShowNextSlot = async (queueId: string) => {
    try {
      const nextSlot = await getNextSlot(queueId);
      if (nextSlot) {
        toast({
          title: 'Następny slot',
          description: nextSlot.toLocaleString('pl-PL'),
        });
      }
    } catch (err) {
      toast({ title: 'Błąd', description: 'Nie udało się pobrać następnego slotu', variant: 'destructive' });
    }
  };

  const formatTimeSlots = (slots: TimeSlot[]) => {
    if (!slots || slots.length === 0) return 'Brak skonfigurowanych slotów';
    
    const groupedByTime: Record<string, number[]> = {};
    slots.forEach(slot => {
      const timeKey = `${slot.hour.toString().padStart(2, '0')}:${slot.minute.toString().padStart(2, '0')}`;
      if (!groupedByTime[timeKey]) groupedByTime[timeKey] = [];
      groupedByTime[timeKey].push(slot.dayOfWeek);
    });

    return Object.entries(groupedByTime).map(([time, days]) => {
      const dayNames = days.sort().map(d => DAYS[d]).join(', ');
      return `${dayNames} o ${time}`;
    }).join(' | ');
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Kolejki publikacji
            </CardTitle>
            <CardDescription>
              Automatyczne sloty czasowe dla postów. Ustaw np. Pon-Pt o 9:00, a posty będą planowane automatycznie według kolejki.
            </CardDescription>
          </div>
          <Button size="sm" onClick={() => setShowCreateDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Nowa kolejka
          </Button>
        </CardHeader>
        <CardContent>
          {queues.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="font-medium">Brak kolejek</p>
              <p className="text-sm">Utwórz kolejkę, aby automatycznie planować posty</p>
            </div>
          ) : (
            <div className="space-y-3">
              {queues.map(queue => (
                <div
                  key={queue.id}
                  className="flex items-center gap-3 p-4 rounded-lg border border-border"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{queue.name}</p>
                      <Badge variant={queue.is_active ? 'default' : 'secondary'}>
                        {queue.is_active ? 'Aktywna' : 'Wstrzymana'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatTimeSlots(queue.time_slots)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleShowNextSlot(queue.id)}
                      title="Pokaż następny slot"
                    >
                      <Clock className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleToggleActive(queue)}
                    >
                      {queue.is_active ? (
                        <ToggleRight className="w-4 h-4 text-primary" />
                      ) : (
                        <ToggleLeft className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(queue.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Utwórz kolejkę publikacji</DialogTitle>
            <DialogDescription>
              Ustaw automatyczne sloty czasowe dla swoich postów
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nazwa kolejki</Label>
              <Input
                placeholder="np. Codzienne posty, Treści weekendowe"
                value={newQueueName}
                onChange={(e) => setNewQueueName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Dni</Label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day, index) => (
                  <div key={day} className="flex items-center gap-2">
                    <Checkbox
                      id={`day-${index}`}
                      checked={selectedDays.includes(index)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedDays([...selectedDays, index]);
                        } else {
                          setSelectedDays(selectedDays.filter(d => d !== index));
                        }
                      }}
                    />
                    <Label htmlFor={`day-${index}`} className="cursor-pointer">{day}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Godzina</Label>
              <Input
                type="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-32"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Anuluj
            </Button>
            <Button onClick={handleCreateQueue} disabled={isCreating}>
              {isCreating ? 'Tworzenie...' : 'Utwórz kolejkę'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
