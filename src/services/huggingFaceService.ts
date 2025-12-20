import { HfInference } from '@huggingface/inference';
import { LoggerService } from './LoggerService';
import { loggerService } from './LoggerService';

// Define model types
export enum ModelType {
  TEXT_GENERATION = 'text-generation',
  TEXT_CLASSIFICATION = 'text-classification',
  SENTIMENT_ANALYSIS = 'sentiment-analysis',
  QUESTION_ANSWERING = 'question-answering',
  TRANSLATION = 'translation',
  SUMMARIZATION = 'summarization',
  ZERO_SHOT_CLASSIFICATION = 'zero-shot-classification',
  IMAGE_CLASSIFICATION = 'image-classification',
  IMAGE_GENERATION = 'image-generation',
  EMBEDDING = 'embedding'
}

// Define model configuration interface
export interface ModelConfig {
  id: string;
  name: string;
  type: ModelType;
  endpoint: string;
  modelName: string;
  description?: string;
  maxTokens: number;
  temperature: number;
  systemPrompt?: string;
  isDefault: boolean;
  capabilities: string[];
  createdAt: string;
}

// Define inference parameters interface
export interface InferenceParams {
  maxNewTokens?: number;
  temperature?: number;
  topP?: number;
  topK?: number;
  repetitionPenalty?: number;
  returnFullText?: boolean;
  truncate?: number;
}

// Hugging Face service class
export class HuggingFaceService {
  private hfInference: HfInference | null = null;
  private logger: LoggerService;
  private models: Map<string, ModelConfig> = new Map();
  private isInitialized: boolean = false;

  constructor() {
    this.logger = loggerService;
  }

  // Initialize Hugging Face service
  async initialize(): Promise<void> {
    try {
      // Create HF Inference instance if API key is available
      const apiKey = process.env.HUGGINGFACE_API_KEY;
      if (apiKey) {
        this.hfInference = new HfInference(apiKey);
      }

      // Load default models
      this.loadDefaultModels();
      
      this.isInitialized = true;
      this.logger.info('HuggingFaceService', 'Hugging Face service initialized successfully', 'success');
    } catch (error) {
      this.logger.error('HuggingFaceService', `Failed to initialize Hugging Face service: ${error}`, 'failure', error as string);
      throw error;
    }
  }

  // Load default models
  private loadDefaultModels(): void {
    const defaultModels: ModelConfig[] = [
      {
        id: 'gpt2',
        name: 'GPT-2',
        type: ModelType.TEXT_GENERATION,
        endpoint: 'https://api-inference.huggingface.co/models/gpt2',
        modelName: 'gpt2',
        description: 'OpenAI\'s GPT-2 model for text generation',
        maxTokens: 500,
        temperature: 0.7,
        isDefault: true,
        capabilities: ['text-generation'],
        createdAt: new Date().toISOString()
      },
      {
        id: 'distilbert-sentiment',
        name: 'DistilBERT Sentiment',
        type: ModelType.SENTIMENT_ANALYSIS,
        endpoint: 'https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english',
        modelName: 'distilbert-base-uncased-finetuned-sst-2-english',
        description: 'DistilBERT model for sentiment analysis',
        maxTokens: 512,
        temperature: 0.0,
        isDefault: true,
        capabilities: ['sentiment-analysis', 'text-classification'],
        createdAt: new Date().toISOString()
      },
      {
        id: 'bart-summarization',
        name: 'BART Summarization',
        type: ModelType.SUMMARIZATION,
        endpoint: 'https://api-inference.huggingface.co/models/facebook/bart-large-cnn',
        modelName: 'facebook/bart-large-cnn',
        description: 'BART model for text summarization',
        maxTokens: 130,
        temperature: 0.0,
        isDefault: true,
        capabilities: ['summarization'],
        createdAt: new Date().toISOString()
      },
      {
        id: 'sentence-transformer',
        name: 'Sentence Transformer',
        type: ModelType.EMBEDDING,
        endpoint: 'https://api-inference.huggingface.co/models/sentence-transformers/all-MiniLM-L6-v2',
        modelName: 'sentence-transformers/all-MiniLM-L6-v2',
        description: 'Sentence Transformer model for generating text embeddings',
        maxTokens: 512,
        temperature: 0.0,
        isDefault: true,
        capabilities: ['embedding'],
        createdAt: new Date().toISOString()
      }
    ];

    defaultModels.forEach(model => {
      this.models.set(model.id, model);
    });
  }

  // Get all models
  async getModels(): Promise<ModelConfig[]> {
    return Array.from(this.models.values());
  }

  // Get model by ID
  async getModelById(id: string): Promise<ModelConfig | undefined> {
    return this.models.get(id);
  }

  // Get default model for a specific type
  async getDefaultModel(type: ModelType): Promise<ModelConfig | undefined> {
    return Array.from(this.models.values()).find(model => model.type === type && model.isDefault);
  }

  // Add a new model
  async addModel(model: ModelConfig): Promise<ModelConfig> {
    this.models.set(model.id, model);
    this.logger.info('HuggingFaceService', `Added model: ${model.name}`, 'success', model);
    return model;
  }

  // Update an existing model
  async updateModel(id: string, updates: Partial<ModelConfig>): Promise<ModelConfig | null> {
    const model = this.models.get(id);
    if (!model) {
      return null;
    }

    const updatedModel = { ...model, ...updates };
    this.models.set(id, updatedModel);
    this.logger.info('HuggingFaceService', `Updated model: ${updatedModel.name}`, 'success', updatedModel);
    return updatedModel;
  }

  // Delete a model
  async deleteModel(id: string): Promise<boolean> {
    const result = this.models.delete(id);
    if (result) {
      this.logger.info('HuggingFaceService', `Deleted model with ID: ${id}`, 'success', { id });
    }
    return result;
  }

  // Set default model for a specific type
  async setDefaultModel(id: string): Promise<boolean> {
    const model = this.models.get(id);
    if (!model) {
      return false;
    }

    // Unset all other default models of the same type
    const modelsOfSameType = Array.from(this.models.values()).filter(m => m.type === model.type);
    modelsOfSameType.forEach(m => {
      this.models.set(m.id, { ...m, isDefault: false });
    });

    // Set the new default model
    this.models.set(id, { ...model, isDefault: true });
    this.logger.info('HuggingFaceService', `Set default model: ${model.name}`, 'success', { id });
    return true;
  }

  // Generate text using Hugging Face API
  async generateText(
    modelId: string,
    prompt: string,
    params?: InferenceParams
  ): Promise<string | null> {
    if (!this.hfInference) {
      this.logger.error('HuggingFaceService', 'Hugging Face API key not configured', 'failure');
      return null;
    }

    try {
      const model = this.models.get(modelId);
      if (!model) {
        this.logger.error('HuggingFaceService', `Model not found: ${modelId}`, 'failure', { modelId });
        return null;
      }

      const result = await this.hfInference.textGeneration({
        model: model.modelName,
        inputs: prompt,
        parameters: {
          max_new_tokens: params?.maxNewTokens || model.maxTokens,
          temperature: params?.temperature || model.temperature,
          top_p: params?.topP || 0.95,
          top_k: params?.topK || 50,
          repetition_penalty: params?.repetitionPenalty || 1.0,
          return_full_text: params?.returnFullText || false,
          truncate: params?.truncate || 1024
        }
      });

      return result.generated_text;
    } catch (error) {
      this.logger.error('HuggingFaceService', `Failed to generate text: ${error}`, 'failure', error as string);
      return null;
    }
  }

  // Analyze sentiment using Hugging Face API
  async analyzeSentiment(
    modelId: string,
    text: string
  ): Promise<{ label: string; score: number } | null> {
    if (!this.hfInference) {
      this.logger.error('HuggingFaceService', 'Hugging Face API key not configured', 'failure');
      return null;
    }

    try {
      const model = this.models.get(modelId);
      if (!model) {
        this.logger.error('HuggingFaceService', `Model not found: ${modelId}`, 'failure', { modelId });
        return null;
      }

      const result = await this.hfInference.sentimentAnalysis({
        model: model.modelName,
        inputs: text
      });

      return result;
    } catch (error) {
      this.logger.error('HuggingFaceService', `Failed to analyze sentiment: ${error}`, 'failure', error as string);
      return null;
    }
  }

  // Classify text using Hugging Face API
  async classifyText(
    modelId: string,
    text: string,
    candidateLabels: string[]
  ): Promise<{ labels: string[]; scores: number[] } | null> {
    if (!this.hfInference) {
      this.logger.error('HuggingFaceService', 'Hugging Face API key not configured', 'failure');
      return null;
    }

    try {
      const model = this.models.get(modelId);
      if (!model) {
        this.logger.error('HuggingFaceService', `Model not found: ${modelId}`, 'failure', { modelId });
        return null;
      }

      const result = await this.hfInference.zeroShotClassification({
        model: model.modelName,
        inputs: text,
        candidate_labels: candidateLabels
      });

      return { labels: result.labels, scores: result.scores };
    } catch (error) {
      this.logger.error('HuggingFaceService', `Failed to classify text: ${error}`, 'failure', error as string);
      return null;
    }
  }

  // Generate text embedding using Hugging Face API
  async generateEmbedding(
    modelId: string,
    text: string
  ): Promise<number[] | null> {
    if (!this.hfInference) {
      this.logger.error('HuggingFaceService', 'Hugging Face API key not configured', 'failure');
      return null;
    }

    try {
      const model = this.models.get(modelId);
      if (!model) {
        this.logger.error('HuggingFaceService', `Model not found: ${modelId}`, 'failure', { modelId });
        return null;
      }

      const result = await this.hfInference.embeddings({
        model: model.modelName,
        inputs: text
      });

      return result[0].embedding;
    } catch (error) {
      this.logger.error('HuggingFaceService', `Failed to generate embedding: ${error}`, 'failure', error as string);
      return null;
    }
  }

  // Summarize text using Hugging Face API
  async summarizeText(
    modelId: string,
    text: string,
    params?: InferenceParams
  ): Promise<string | null> {
    if (!this.hfInference) {
      this.logger.error('HuggingFaceService', 'Hugging Face API key not configured', 'failure');
      return null;
    }

    try {
      const model = this.models.get(modelId);
      if (!model) {
        this.logger.error('HuggingFaceService', `Model not found: ${modelId}`, 'failure', { modelId });
        return null;
      }

      const result = await this.hfInference.summarization({
        model: model.modelName,
        inputs: text,
        parameters: {
          max_new_tokens: params?.maxNewTokens || model.maxTokens,
          temperature: params?.temperature || model.temperature
        }
      });

      return result.summary_text;
    } catch (error) {
      this.logger.error('HuggingFaceService', `Failed to summarize text: ${error}`, 'failure', error as string);
      return null;
    }
  }
}

// Create a singleton instance
export const huggingFaceService = new HuggingFaceService();
