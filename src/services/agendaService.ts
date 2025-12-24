import { Agenda } from 'agenda';
import { loggerService, OperationType } from './LoggerService';

// Define job types
export enum JobType {
  REMINDER = 'reminder',
  NOTIFICATION = 'notification',
  TASK_REMINDER = 'task-reminder',
  EVENT_REMINDER = 'event-reminder',
  DAILY_SUMMARY = 'daily-summary',
  WEEKLY_REPORT = 'weekly-report'
}

// Define job interface
export interface JobData {
  userId: string;
  title: string;
  description?: string;
  type: JobType;
  data?: any;
}

// Agenda service class
export class AgendaService {
  private agenda: Agenda | null = null;
  private logger: LoggerService;
  private isInitialized: boolean = false;

  constructor() {
    this.logger = loggerService;
  }

  // Initialize Agenda
  async initialize(): Promise<void> {
    try {
      // Create Agenda instance
      this.agenda = new Agenda({
        db: {
          address: process.env.MONGODB_URL || 'mongodb://localhost:27017/sop-agenda',
          collection: 'agendaJobs'
        },
        processEvery: '1 minute' // Check for jobs every minute
      });

      // Define job processors
      this.defineJobProcessors();

      // Start Agenda
      await this.agenda.start();
      this.isInitialized = true;
      
      this.logger.info(OperationType.INIT, 'Agenda service initialized successfully', 'success');
    } catch (error) {
      this.logger.error(OperationType.INIT, `Failed to initialize Agenda service: ${error}`, 'failure', error as string);
      throw error;
    }
  }

  // Define job processors
  private defineJobProcessors(): void {
    if (!this.agenda) return;

    // Reminder job processor
    this.agenda.define(JobType.REMINDER, async (job) => {
      const data = job.attrs.data as JobData;
      try {
        this.logger.info(OperationType.OTHER, `Processing reminder job: ${data.title}`, 'success', data);
        // Implement reminder logic here
        this.handleReminder(data);
      } catch (error) {
        this.logger.error(OperationType.OTHER, `Failed to process reminder job: ${data.title}`, 'failure', error as string, data);
      }
    });

    // Notification job processor
    this.agenda.define(JobType.NOTIFICATION, async (job) => {
      const data = job.attrs.data as JobData;
      try {
        this.logger.info(OperationType.OTHER, `Processing notification job: ${data.title}`, 'success', data);
        // Implement notification logic here
        this.handleNotification(data);
      } catch (error) {
        this.logger.error(OperationType.OTHER, `Failed to process notification job: ${data.title}`, 'failure', error as string, data);
      }
    });

    // Task reminder job processor
    this.agenda.define(JobType.TASK_REMINDER, async (job) => {
      const data = job.attrs.data as JobData;
      try {
        this.logger.info(OperationType.OTHER, `Processing task reminder job: ${data.title}`, 'success', data);
        // Implement task reminder logic here
        this.handleTaskReminder(data);
      } catch (error) {
        this.logger.error(OperationType.OTHER, `Failed to process task reminder job: ${data.title}`, 'failure', error as string, data);
      }
    });

    // Event reminder job processor
    this.agenda.define(JobType.EVENT_REMINDER, async (job) => {
      const data = job.attrs.data as JobData;
      try {
        this.logger.info(OperationType.OTHER, `Processing event reminder job: ${data.title}`, 'success', data);
        // Implement event reminder logic here
        this.handleEventReminder(data);
      } catch (error) {
        this.logger.error(OperationType.OTHER, `Failed to process event reminder job: ${data.title}`, 'failure', error as string, data);
      }
    });

    // Daily summary job processor
    this.agenda.define(JobType.DAILY_SUMMARY, async (job) => {
      const data = job.attrs.data as JobData;
      try {
        this.logger.info(OperationType.OTHER, `Processing daily summary job: ${data.title}`, 'success', data);
        // Implement daily summary logic here
        this.handleDailySummary(data);
      } catch (error) {
        this.logger.error(OperationType.OTHER, `Failed to process daily summary job: ${data.title}`, 'failure', error as string, data);
      }
    });

    // Weekly report job processor
    this.agenda.define(JobType.WEEKLY_REPORT, async (job) => {
      const data = job.attrs.data as JobData;
      try {
        this.logger.info(OperationType.OTHER, `Processing weekly report job: ${data.title}`, 'success', data);
        // Implement weekly report logic here
        this.handleWeeklyReport(data);
      } catch (error) {
        this.logger.error(OperationType.OTHER, `Failed to process weekly report job: ${data.title}`, 'failure', error as string, data);
      }
    });
  }

  // Schedule a job
  async scheduleJob(
    when: Date | string,
    type: JobType,
    data: JobData
  ): Promise<string | null> {
    if (!this.agenda || !this.isInitialized) {
      this.logger.error(OperationType.OTHER, 'Agenda service not initialized', 'failure');
      return null;
    }

    try {
      const job = await this.agenda.schedule(when, type, data);
      this.logger.info(OperationType.OTHER, `Scheduled job: ${data.title} for ${when}`, 'success', { ...data, jobId: job.attrs._id });
      return job.attrs._id?.toString() || null;
    } catch (error) {
      this.logger.error(OperationType.OTHER, `Failed to schedule job: ${data.title}`, 'failure', error as string, data);
      return null;
    }
  }

  // Create a recurring job
  async createRecurringJob(
    interval: string,
    type: JobType,
    data: JobData,
    options?: { timezone?: string; skipImmediate?: boolean }
  ): Promise<string | null> {
    if (!this.agenda || !this.isInitialized) {
      this.logger.error(OperationType.OTHER, 'Agenda service not initialized', 'failure');
      return null;
    }

    try {
      const jobName = `${type}-${data.userId}-${Date.now()}`;
      const job = await this.agenda.every(interval, jobName, data, options);
      this.logger.info(OperationType.OTHER, `Created recurring job: ${jobName} with interval ${interval}`, 'success', { ...data, jobId: job.attrs._id });
      return job.attrs._id?.toString() || null;
    } catch (error) {
      this.logger.error(OperationType.OTHER, `Failed to create recurring job: ${data.title}`, 'failure', error as string, data);
      return null;
    }
  }

  // Cancel a job
  async cancelJob(jobId: string): Promise<number> {
    if (!this.agenda || !this.isInitialized) {
      this.logger.error(OperationType.OTHER, 'Agenda service not initialized', 'failure');
      return 0;
    }

    try {
      const result = await this.agenda.cancel({ _id: jobId });
      this.logger.info(OperationType.OTHER, `Cancelled job: ${jobId}`, 'success', { jobId });
      return result;
    } catch (error) {
      this.logger.error(OperationType.OTHER, `Failed to cancel job: ${jobId}`, 'failure', error as string, { jobId });
      return 0;
    }
  }

  // Cancel jobs by query
  async cancelJobs(query: any): Promise<number> {
    if (!this.agenda || !this.isInitialized) {
      this.logger.error(OperationType.OTHER, 'Agenda service not initialized', 'failure');
      return 0;
    }

    try {
      const result = await this.agenda.cancel(query);
      this.logger.info(OperationType.OTHER, `Cancelled jobs matching query`, 'success', { query });
      return result;
    } catch (error) {
      this.logger.error(OperationType.OTHER, `Failed to cancel jobs matching query`, 'failure', error as string, { query });
      return 0;
    }
  }

  // Get all jobs
  async getAllJobs(): Promise<any[]> {
    if (!this.agenda || !this.isInitialized) {
      this.logger.error(OperationType.OTHER, 'Agenda service not initialized', 'failure');
      return [];
    }

    try {
      const jobs = await this.agenda.jobs();
      return jobs;
    } catch (error) {
      this.logger.error(OperationType.OTHER, `Failed to get all jobs`, 'failure', error as string);
      return [];
    }
  }

  // Get jobs by query
  async getJobs(query: any): Promise<any[]> {
    if (!this.agenda || !this.isInitialized) {
      this.logger.error(OperationType.OTHER, 'Agenda service not initialized', 'failure');
      return [];
    }

    try {
      const jobs = await this.agenda.jobs(query);
      return jobs;
    } catch (error) {
      this.logger.error(OperationType.OTHER, `Failed to get jobs matching query`, 'failure', error as string, { query });
      return [];
    }
  }

  // Close Agenda connection
  async close(): Promise<void> {
    if (!this.agenda || !this.isInitialized) {
      return;
    }

    try {
      await this.agenda.close();
      this.isInitialized = false;
      this.logger.info(OperationType.OTHER, 'Agenda service closed successfully', 'success');
    } catch (error) {
      this.logger.error(OperationType.OTHER, `Failed to close Agenda service`, 'failure', error as string);
    }
  }

  // Job handlers
  private handleReminder(data: JobData): void {
    // Implement reminder logic
    console.log(`[Agenda] Sending reminder: ${data.title} to user ${data.userId}`);
    // This could emit an event, send a notification, or call another service
  }

  private handleNotification(data: JobData): void {
    // Implement notification logic
    console.log(`[Agenda] Sending notification: ${data.title} to user ${data.userId}`);
  }

  private handleTaskReminder(data: JobData): void {
    // Implement task reminder logic
    console.log(`[Agenda] Sending task reminder: ${data.title} to user ${data.userId}`);
  }

  private handleEventReminder(data: JobData): void {
    // Implement event reminder logic
    console.log(`[Agenda] Sending event reminder: ${data.title} to user ${data.userId}`);
  }

  private handleDailySummary(data: JobData): void {
    // Implement daily summary logic
    console.log(`[Agenda] Generating daily summary for user ${data.userId}`);
  }

  private handleWeeklyReport(data: JobData): void {
    // Implement weekly report logic
    console.log(`[Agenda] Generating weekly report for user ${data.userId}`);
  }
}

// Create a singleton instance
export const agendaService = new AgendaService();
