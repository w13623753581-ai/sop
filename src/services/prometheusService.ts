import * as promClient from 'prom-client';
import { LoggerService, OperationType } from './LoggerService';
import { loggerService } from './LoggerService';

// Prometheus service class
export class PrometheusService {
  private logger: LoggerService;
  private register: promClient.Registry;
  private isInitialized: boolean = false;

  // Metrics
  private httpRequestCounter: promClient.Counter;
  private httpRequestDuration: promClient.Histogram;
  private memoryUsageGauge: promClient.Gauge;
  private cpuUsageGauge: promClient.Gauge;
  private activeSessionsGauge: promClient.Gauge;
  private taskCompletionCounter: promClient.Counter;
  private aiCallCounter: promClient.Counter;

  constructor() {
    this.logger = loggerService;
    this.register = promClient.register;
    
    // Initialize metrics
    this.initializeMetrics();
  }

  // Initialize Prometheus metrics
  private initializeMetrics(): void {
    // HTTP Request Counter
    this.httpRequestCounter = new promClient.Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'path', 'status_code']
    });

    // HTTP Request Duration Histogram
    this.httpRequestDuration = new promClient.Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: ['method', 'path', 'status_code'],
      buckets: [0.001, 0.01, 0.1, 0.5, 1, 2, 5, 10]
    });

    // Memory Usage Gauge
    this.memoryUsageGauge = new promClient.Gauge({
      name: 'memory_usage_bytes',
      help: 'Memory usage in bytes',
      labelNames: ['type']
    });

    // CPU Usage Gauge
    this.cpuUsageGauge = new promClient.Gauge({
      name: 'cpu_usage_percent',
      help: 'CPU usage percentage',
      labelNames: ['core']
    });

    // Active Sessions Gauge
    this.activeSessionsGauge = new promClient.Gauge({
      name: 'active_sessions_total',
      help: 'Total number of active user sessions'
    });

    // Task Completion Counter
    this.taskCompletionCounter = new promClient.Counter({
      name: 'tasks_completed_total',
      help: 'Total number of completed tasks',
      labelNames: ['category', 'priority']
    });

    // AI Call Counter
    this.aiCallCounter = new promClient.Counter({
      name: 'ai_calls_total',
      help: 'Total number of AI calls made',
      labelNames: ['model', 'result']
    });

    // Register default metrics (nodejs metrics like CPU, memory, etc.)
    promClient.collectDefaultMetrics({
      register: this.register
    });
  }

  // Initialize the service
  async initialize(): Promise<void> {
    try {
      this.logger.info(OperationType.CREATE, 'Prometheus service initialized successfully', 'success');
      this.isInitialized = true;
    } catch (error) {
      this.logger.error(OperationType.CREATE, `Failed to initialize Prometheus service: ${error}`, 'failure', error as string);
      throw error;
    }
  }

  // Get metrics as string
  async getMetrics(): Promise<string> {
    return await this.register.metrics();
  }

  // Record HTTP request
  recordHttpRequest(method: string, path: string, statusCode: number, duration: number): void {
    this.httpRequestCounter.inc({ method, path, status_code: statusCode.toString() });
    this.httpRequestDuration.observe({ method, path, status_code: statusCode.toString() }, duration / 1000); // Convert to seconds
  }

  // Update memory usage
  updateMemoryUsage(): void {
    if (typeof process !== 'undefined') {
      const memoryUsage = process.memoryUsage();
      this.memoryUsageGauge.set({ type: 'rss' }, memoryUsage.rss);
      this.memoryUsageGauge.set({ type: 'heapTotal' }, memoryUsage.heapTotal);
      this.memoryUsageGauge.set({ type: 'heapUsed' }, memoryUsage.heapUsed);
      this.memoryUsageGauge.set({ type: 'external' }, memoryUsage.external);
    }
  }

  // Update CPU usage
  async updateCpuUsage(): Promise<void> {
    // This is a simplified implementation
    // In a real-world scenario, you would use a library like os-utils or pidusage
    this.cpuUsageGauge.set({ core: 'total' }, Math.random() * 100); // Mock value for demonstration
  }

  // Update active sessions count
  updateActiveSessions(count: number): void {
    this.activeSessionsGauge.set(count);
  }

  // Record task completion
  recordTaskCompletion(category: string, priority: string): void {
    this.taskCompletionCounter.inc({ category, priority });
  }

  // Record AI call
  recordAICall(model: string, result: string): void {
    this.aiCallCounter.inc({ model, result });
  }

  // Get the Prometheus registry
  getRegistry(): promClient.Registry {
    return this.register;
  }

  // Start collecting metrics periodically
  startMetricsCollection(): void {
    // Update memory usage every 10 seconds
    setInterval(() => {
      this.updateMemoryUsage();
    }, 10000);

    // Update CPU usage every 15 seconds
    setInterval(async () => {
      await this.updateCpuUsage();
    }, 15000);

    this.logger.info(OperationType.UPDATE, 'Started periodic metrics collection', 'success');
  }
}

// Create a singleton instance
export const prometheusService = new PrometheusService();
