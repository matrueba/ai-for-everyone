const API_BASE = "http://localhost:8000";

export interface HealthResponse {
  status: string;
}

export interface ModelInfoResponse {
  src_vocab_size: number;
  tgt_vocab_size: number;
  d_model: number;
  num_heads: number;
  num_layers: number;
  d_ff: number;
  max_seq_length: number;
  dropout: number;
}

export interface AttentionResponse {
  sentence_a: string[];
  sentence_b: string[] | null;
  attention: number[][][][]; // [layer, head, row, col]
}

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error("Backend unreachable");
  return res.json();
}

export async function fetchModelInfo(): Promise<ModelInfoResponse> {
  const res = await fetch(`${API_BASE}/api/model-info`);
  if (!res.ok) throw new Error("Failed to fetch model info");
  return res.json();
}

export interface NNPlaygroundResponse {
  architecture: number[];
  activation_hidden: string;
  activation_output: string;
  W1: number[][]; // [2][hidden]
  b1: number[];   // [hidden]
  W2: number[];   // [hidden]
  b2: number;
  radius: number;
  accuracy: number;
  data: { x1: number[]; x2: number[]; label: number[] };
}

export async function fetchNNPlayground(): Promise<NNPlaygroundResponse> {
  const res = await fetch(`${API_BASE}/api/nn-playground`);
  if (!res.ok) throw new Error("Failed to fetch neural network playground");
  return res.json();
}

export async function fetchAttention(sentenceA: string, sentenceB: string | null = null): Promise<AttentionResponse> {
  const body: { sentence_a: string; sentence_b?: string } = { sentence_a: sentenceA };
  if (sentenceB) body.sentence_b = sentenceB;

  const res = await fetch(`${API_BASE}/api/attention`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    throw new Error(detail.detail || "Failed to compute attention");
  }
  return res.json();
}

/* ── "Train the models" page ── */

export type TrainingProblem = "regression" | "classification";
export type DatasetPart = "train" | "validation" | "test";

export interface TrainingDataset {
  records: number;
  /** First records only, as a preview. */
  X: number[][];
  y: number[];
}

export interface TrainingRequest {
  train_percent: number;
  validation_percent: number;
  learning_rate: number;
  epochs: number;
  batch_size: number;
  l2: number;
}

export interface RegressionMetrics {
  mae: number;
  rmse: number;
  r2: number;
}

/** A metric is null when it is undefined (division by zero). */
export interface ClassificationMetrics {
  accuracy: number;
  precision: number | null;
  recall: number | null;
  f1: number | null;
  confusion: { tp: number; tn: number; fp: number; fn: number };
}

export interface PartResult {
  metrics: RegressionMetrics | ClassificationMetrics;
  /** The rest are a sample of the set; the metrics cover all of it. */
  X: number[][];
  actual: number[];
  /** Predicted value, or probability of the positive class. */
  predicted: number[];
}

export interface TrainingResponse {
  /** Cost along the run; `epoch` is fractional, 0 being the untrained model. */
  history: { epoch: number; cost: number }[];
  diverged: boolean;
  /** Null when training diverged, like `model`. */
  results: Record<DatasetPart, PartResult> | null;
  /** Parameters for inputs in their real units. */
  model: { weights: number[]; bias: number } | null;
}

export async function fetchTrainingDataset(problem: TrainingProblem): Promise<TrainingDataset> {
  const res = await fetch(`${API_BASE}/api/model-training/${problem}/dataset`);
  if (!res.ok) throw new Error("Failed to fetch the training dataset");
  return res.json();
}

export async function trainModel(problem: TrainingProblem, request: TrainingRequest): Promise<TrainingResponse> {
  const res = await fetch(`${API_BASE}/api/model-training/${problem}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  if (!res.ok) throw new Error("Failed to train the model");
  return res.json();
}
