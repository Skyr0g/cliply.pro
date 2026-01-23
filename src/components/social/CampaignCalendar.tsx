import { useState, useMemo } from "react";
import { useCampaigns, Campaign } from "@/hooks/useCampaigns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Layers,
  Clock,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  isToday,
  parseISO,
} from "date-fns";
import { pl } from "date-fns/locale";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<Campaign["status"], string> = {
  draft: "bg-muted",
  scheduled: "bg-blue-500",
  active: "bg-green-500",
  completed: "bg-primary",
  paused: "bg-yellow-500",
};

export function CampaignCalendar() {
  const { campaigns } = useCampaigns();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Get calendar days including padding for complete weeks
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  // Map campaigns to dates for quick lookup
  const campaignsByDate = useMemo(() => {
    const map = new Map<string, Campaign[]>();

    campaigns.forEach((campaign) => {
      if (campaign.start_date) {
        const startDate = parseISO(campaign.start_date);
        const endDate = campaign.end_date ? parseISO(campaign.end_date) : startDate;

        const days = eachDayOfInterval({ start: startDate, end: endDate });
        days.forEach((day) => {
          const key = format(day, "yyyy-MM-dd");
          const existing = map.get(key) || [];
          if (!existing.find((c) => c.id === campaign.id)) {
            map.set(key, [...existing, campaign]);
          }
        });
      }
    });

    return map;
  }, [campaigns]);

  const getCampaignsForDate = (date: Date) => {
    const key = format(date, "yyyy-MM-dd");
    return campaignsByDate.get(key) || [];
  };

  const selectedDateCampaigns = selectedDate
    ? getCampaignsForDate(selectedDate)
    : [];

  const goToPreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => {
    setCurrentMonth(new Date());
    setSelectedDate(new Date());
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarDays className="h-5 w-5" />
            Kalendarz kampanii
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToToday}>
              Dziś
            </Button>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={goToPreviousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="min-w-[140px] text-center font-medium">
                {format(currentMonth, "LLLL yyyy", { locale: pl })}
              </span>
              <Button variant="ghost" size="icon" onClick={goToNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
          {/* Week day headers */}
          {["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Ndz"].map((day) => (
            <div
              key={day}
              className="bg-muted/50 p-2 text-center text-xs font-medium text-muted-foreground"
            >
              {day}
            </div>
          ))}

          {/* Calendar days */}
          {calendarDays.map((day) => {
            const dayCampaigns = getCampaignsForDate(day);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const hasMultipleCampaigns = dayCampaigns.length > 1;

            return (
              <Popover key={day.toISOString()}>
                <PopoverTrigger asChild>
                  <button
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      "relative min-h-[80px] p-1 bg-background text-left transition-colors hover:bg-muted/50",
                      !isCurrentMonth && "bg-muted/20 text-muted-foreground",
                      isSelected && "ring-2 ring-primary ring-inset",
                      isToday(day) && "bg-primary/5"
                    )}
                  >
                    <div
                      className={cn(
                        "text-sm font-medium mb-1",
                        isToday(day) &&
                          "bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center"
                      )}
                    >
                      {format(day, "d")}
                    </div>

                    {/* Campaign indicators */}
                    <div className="space-y-0.5">
                      {dayCampaigns.slice(0, 2).map((campaign) => (
                        <div
                          key={campaign.id}
                          className="flex items-center gap-1 truncate"
                        >
                          <div
                            className={cn(
                              "w-2 h-2 rounded-full shrink-0",
                              STATUS_COLORS[campaign.status]
                            )}
                          />
                          <span className="text-[10px] truncate">
                            {campaign.name}
                          </span>
                        </div>
                      ))}
                      {hasMultipleCampaigns && dayCampaigns.length > 2 && (
                        <span className="text-[10px] text-muted-foreground">
                          +{dayCampaigns.length - 2} więcej
                        </span>
                      )}
                    </div>
                  </button>
                </PopoverTrigger>
                {dayCampaigns.length > 0 && (
                  <PopoverContent className="w-64 p-0" align="start">
                    <div className="p-3 border-b">
                      <p className="font-medium">
                        {format(day, "d MMMM yyyy", { locale: pl })}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {dayCampaigns.length} kampanii
                      </p>
                    </div>
                    <ScrollArea className="max-h-[200px]">
                      <div className="p-2 space-y-2">
                        {dayCampaigns.map((campaign) => (
                          <div
                            key={campaign.id}
                            className="p-2 rounded-lg bg-muted/50 space-y-1"
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: campaign.color }}
                              />
                              <span className="font-medium text-sm truncate">
                                {campaign.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-[10px]",
                                  STATUS_COLORS[campaign.status],
                                  campaign.status !== "draft" &&
                                    "text-white border-transparent"
                                )}
                              >
                                {campaign.status}
                              </Badge>
                              <span className="flex items-center gap-1">
                                <Layers className="h-3 w-3" />
                                {campaign.posts_count || 0} postów
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </PopoverContent>
                )}
              </Popover>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-muted" />
            <span className="text-muted-foreground">Szkic</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-accent" />
            <span className="text-muted-foreground">Zaplanowana</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-secondary" />
            <span className="text-muted-foreground">Aktywna</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-destructive" />
            <span className="text-muted-foreground">Wstrzymana</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-primary" />
            <span className="text-muted-foreground">Zakończona</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
