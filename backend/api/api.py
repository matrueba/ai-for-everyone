from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from backend.api.models import (
    AttentionRequest,
    ModelInfo,
    GradientDescentRequest,
    InferenceRequest,
    ModelTrainingRequest,
    TrainingProblem,
    MAX_ITERATIONS,
    MAX_LEARNING_RATE,
)
from backend.transformer.transformer import Transformer
from backend.api.controller import get_attention_data
import json
import os
import torch
from transformers import AutoTokenizer
import numpy as np

from backend.api.backprop import (
    generate_adam_steps,
    generate_adam_3d,
    run_gradient_descent_matrix
)
from backend.api.model_training import train_model
from backend.api.neural_net import train_playground_network

class APIHandler:

    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.model_config = {}
        self.app = FastAPI(title="Transformer API", lifespan=self.lifespan)
        self.app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=False,
            allow_methods=["*"],
            allow_headers=["*"],
        )
        self.setup_routes()

    @asynccontextmanager
    async def lifespan(self, app: FastAPI):
        self.load_model()
        yield

    def setup_routes(self):
        self.app.get("/api/health")(self.health)
        self.app.get("/api/model-info", response_model=ModelInfo)(self.get_model_info)
        self.app.post("/api/attention")(self.compute_attention)
        self.app.get("/api/adam")(self.get_adam_data)
        self.app.get("/api/adam-3d")(self.get_adam_3d_data)
        self.app.post("/api/gradient-descent-matrix")(self.run_gradient_descent_matrix_handler)
        self.app.post("/api/logistic-regression-matrix")(self.run_logistic_regression_matrix_handler)
        self.app.post("/api/predict")(self.predict)
        self.app.get("/api/inference-scenario")(self.get_inference_scenario)
        self.app.get("/api/nn-playground")(self.get_nn_playground)
        self.app.get("/api/model-training/{problem}/dataset")(self.get_training_dataset)
        self.app.post("/api/model-training/{problem}")(self.run_model_training)

    def load_model(self):
        config_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "config", "transformer.json"))
        if os.path.exists(config_path):
            with open(config_path, "r") as f:
                self.model_config = json.load(f)
        else:
            raise RuntimeError(f"Config not found at {config_path}")

        self.model = Transformer(**self.model_config)
        self.model.eval()
        self.tokenizer = AutoTokenizer.from_pretrained("bert-base-uncased")

        # Load pre-trained linear regression models
        trained_models_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "trained_models", "simple_linear_reg.json"))
        if os.path.exists(trained_models_path):
            with open(trained_models_path, "r") as f:
                self.trained_linear_models = json.load(f)
        else:
            self.trained_linear_models = {}

        # Synthetic datasets of the "Train the models" page (see backend/datasets/generate.py)
        datasets_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "datasets", "model_training.json"))
        with open(datasets_path, "r") as f:
            self.training_datasets = json.load(f)

        # Train the tiny MLP for the neuron-activation playground (deterministic seed, <1s)
        self.nn_playground = train_playground_network()

    def health(self):
        return {"status": "ok", "model_loaded": self.model is not None, "trained_models_loaded": bool(self.trained_linear_models)}

    def get_model_info(self):
        return ModelInfo(**self.model_config)

    def compute_attention(self, req: AttentionRequest):
        try:
            data = get_attention_data(self.model, self.tokenizer, req.sentence_a, req.sentence_b)
            return data
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

    def get_adam_data(
        self,
        learning_rate: float = Query(0.01, gt=0, le=MAX_LEARNING_RATE),
        iterations: int = Query(100, ge=1, le=MAX_ITERATIONS),
    ):
        return generate_adam_steps(iterations=iterations, learning_rate=learning_rate)

    def get_adam_3d_data(
        self,
        learning_rate: float = Query(0.01, gt=0, le=MAX_LEARNING_RATE),
        iterations: int = Query(100, ge=1, le=MAX_ITERATIONS),
    ):
        return generate_adam_3d(iterations=iterations, learning_rate=learning_rate)

    def run_gradient_descent_matrix_handler(self, req: GradientDescentRequest):
        from backend.api.backprop import get_descent_window, get_linear_slice, get_matrix_cost_surface
        
        result = run_gradient_descent_matrix(
            X=req.X, 
            y=req.y, 
            iterations=req.iterations, 
            learning_rate=req.learning_rate
        )
        
        X_arr = np.array(req.X)
        if X_arr.ndim == 1 or (X_arr.ndim == 2 and X_arr.shape[1] == 1):
            # 1D case (1 feature)
            w_range = np.linspace(-1, 5, 50)
            b_range = np.linspace(-2, 4, 50)
            result["cost_surface"] = get_matrix_cost_surface(req.X, req.y, w_range, b_range, mode='wb')
        elif X_arr.ndim == 2 and X_arr.shape[1] == 2:
            # 2D case (2 features)
            fixed_b, minimum = get_linear_slice(req.X, req.y, result["steps"])
            w1_range, w2_range = get_descent_window(result["steps"], minimum)
            result["cost_surface"] = get_matrix_cost_surface(req.X, req.y, w1_range, w2_range, fixed_b=fixed_b, mode='ww')
            result["cost_surface"]["fixed_b"] = fixed_b
            
        return result

    def run_logistic_regression_matrix_handler(self, req: GradientDescentRequest):
        from backend.api.backprop import get_descent_window, run_logistic_regression_matrix, get_logistic_cost_surface
        
        result = run_logistic_regression_matrix(
            X=req.X, 
            y=req.y, 
            iterations=req.iterations, 
            learning_rate=req.learning_rate
        )
        
        X_arr = np.array(req.X)
        if X_arr.ndim == 1 or (X_arr.ndim == 2 and X_arr.shape[1] == 1):
            w_range = np.linspace(-10, 10, 50)
            b_range = np.linspace(-10, 10, 50)
            result["cost_surface"] = get_logistic_cost_surface(req.X, req.y, w_range, b_range, mode='wb')
        elif X_arr.ndim == 2 and X_arr.shape[1] == 2:
            # No closed-form minimum here: frame the view on where the run ended.
            final_step = result["steps"][-1]
            w1_range, w2_range = get_descent_window(result["steps"], final_step["weights"])
            result["cost_surface"] = get_logistic_cost_surface(req.X, req.y, w1_range, w2_range, fixed_b=final_step["bias"], mode='ww')
            result["cost_surface"]["fixed_b"] = final_step["bias"]
            
        return result


    def predict(self, req: InferenceRequest):
        if len(req.x) != len(req.weights):
            raise HTTPException(
                status_code=422,
                detail=f"x has {len(req.x)} features but weights has {len(req.weights)}"
            )
        prediction = np.dot(req.x, req.weights) + req.bias
        return {"prediction": float(prediction)}

    def get_nn_playground(self):
        return self.nn_playground

    def get_training_dataset(self, problem: TrainingProblem):
        """Size and first records of the dataset; the page does not need the rest."""
        dataset = self.training_datasets[problem]
        return {"records": len(dataset["X"]), "X": dataset["X"][:10], "y": dataset["y"][:10]}

    def run_model_training(self, problem: TrainingProblem, req: ModelTrainingRequest):
        dataset = self.training_datasets[problem]
        return train_model(problem, dataset["X"], dataset["y"], sensors=dataset.get("sensors"), **req.model_dump())

    def get_inference_scenario(self, scenario: str = "generic"):
        if scenario not in self.trained_linear_models:
            raise HTTPException(status_code=404, detail=f"Scenario '{scenario}' not found")

        data = self.trained_linear_models[scenario]
        return {
            "X": data["x"],
            "y": data["y"],
            "weights": data["weights"],
            "bias": data["bias"]
        }
