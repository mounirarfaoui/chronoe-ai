
export enum DaySegment {
  SUNRISE = 'Sunrise (5am-9am)',
  MORNING = 'Morning (9am-12pm)',
  AFTERNOON = 'Afternoon (12pm-5pm)',
  EVENING = 'Evening (5pm-9pm)',
  NIGHT = 'Night (9pm-5am)'
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  segment: DaySegment;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'pro';
  generationsLeft: number;
}

export interface DailyPlanResponse {
  tasks: Array<{
    title: string;
    description: string;
    segment: DaySegment;
    priority: 'low' | 'medium' | 'high';
  }>;
  summary: string;
}

export interface DayInsight {
  segment: string;
  count: number;
}
