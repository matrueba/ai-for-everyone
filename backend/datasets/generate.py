"""
Builds the synthetic datasets of the "Train the models" page and saves them to
model_training.json. The file is committed; run this only to change the data:

    uv run backend/datasets/generate.py
"""
import json
import os

import numpy as np

VEHICLES, SENSORS = 400, 200
PEOPLE = 10_000
OUTPUT = os.path.join(os.path.dirname(__file__), "model_training.json")


def electric_range(rng):
    """
    Range in km of an electric car, from its battery, weight and drag coefficient,
    plus many sensor readings that partly repeat what those three say. Few cars and
    many noisy, related inputs: without L2 regularization, a long training overfits.
    """
    battery = rng.uniform(25, 110, VEHICLES)
    # A bigger battery makes a heavier car
    extra_weight = rng.normal(0, 170, VEHICLES)
    weight = 950 + 11 * battery + extra_weight
    drag = np.clip(rng.normal(0.29, 0.045, VEHICLES), 0.19, 0.42)

    # Each sensor follows its own mix of the three variables, buried in noise
    causes = np.column_stack([(battery - 67.5) / 24.5, extra_weight / 170, (drag - 0.29) / 0.045])
    mix = rng.normal(size=(3, SENSORS))
    mix /= np.linalg.norm(mix, axis=0)
    sensors = 0.5 * causes @ mix + np.sqrt(0.75) * rng.normal(size=(VEHICLES, SENSORS))

    battery, weight, drag = battery.round(1), weight.round(-1), drag.round(3)
    # Consumption in kWh/100 km grows with weight and drag
    consumption = 3.5 + 0.0045 * weight + 17 * drag
    distance = 100 * battery / consumption + rng.normal(0, 50, VEHICLES)
    return {
        "features": ["battery", "weight", "drag"],
        "X": np.column_stack([battery, weight, drag]).tolist(),
        "sensors": sensors.round(2).tolist(),
        "y": distance.round().tolist(),
    }


def pollutant_disease(rng):
    """Whether a person falls ill (1) or not (0), from toxicity, hours of exposure and age."""
    toxicity = rng.integers(1, 6, PEOPLE)
    # The more toxic the pollutant, the less time people spend near it
    exposure = np.clip(11.5 - 1.7 * toxicity + rng.normal(0, 1.9, PEOPLE), 0.5, 14).round(1)
    age = rng.integers(18, 86, PEOPLE)

    z = 5.2 * (toxicity - 3) + 2.6 * (exposure - 6.4) + 0.16 * (age - 52) - 3.5
    ill = rng.random(PEOPLE) < 1 / (1 + np.exp(-z))
    return {
        "features": ["toxicity", "exposure", "age"],
        "X": np.column_stack([toxicity, exposure, age]).tolist(),
        "y": ill.astype(int).tolist(),
    }


if __name__ == "__main__":
    datasets = {
        "regression": electric_range(np.random.default_rng(26)),
        "classification": pollutant_disease(np.random.default_rng(50)),
    }
    with open(OUTPUT, "w") as f:
        json.dump(datasets, f, separators=(",", ":"))
