"""
Trains the two small models of the "Train the models" page: linear regression
(electric range) and logistic regression (disease), with mini-batch gradient
descent and L2 regularization written in plain numpy.
"""
import numpy as np

from backend.api.neural_net import sigmoid

# The cost starts at 1 (regression) or 0.69 (classification): past this, training has blown up
DIVERGED_COST = 1e3
# Points of the cost curve, spread evenly over the run
HISTORY_POINTS = 200
# Records of each set sent to the page, enough for its plots and tables
SAMPLE_ROWS = 300


def split_dataset(X, y, train_percent, validation_percent):
    """Shuffles with a fixed seed, so the same percentages always give the same three sets."""
    order = np.random.default_rng(0).permutation(len(X))
    train_end = round(len(X) * train_percent / 100)
    validation_end = train_end + round(len(X) * validation_percent / 100)
    parts = np.split(order, [train_end, validation_end])
    return {name: (X[rows], y[rows]) for name, rows in zip(("train", "validation", "test"), parts)}


def regression_metrics(y, predictions):
    error = y - predictions
    return {
        "mae": float(np.mean(np.abs(error))),
        "rmse": float(np.sqrt(np.mean(error ** 2))),
        "r2": float(1 - np.sum(error ** 2) / np.sum((y - y.mean()) ** 2)),
    }


def classification_metrics(y, probabilities):
    """Precision, recall and F1 are None when there is nothing to divide by."""
    predicted, actual = probabilities >= 0.5, y == 1
    tp = int(np.sum(predicted & actual))
    tn = int(np.sum(~predicted & ~actual))
    fp = int(np.sum(predicted & ~actual))
    fn = int(np.sum(~predicted & actual))
    return {
        "accuracy": (tp + tn) / len(y),
        "precision": tp / (tp + fp) if tp + fp else None,
        "recall": tp / (tp + fn) if tp + fn else None,
        "f1": 2 * tp / (2 * tp + fp + fn) if tp + fp + fn else None,
        "confusion": {"tp": tp, "tn": tn, "fp": fp, "fn": fn},
    }


def train_model(problem, X, y, train_percent, validation_percent, learning_rate, epochs, batch_size, l2, sensors=None):
    """
    Returns the cost J on the training set along the run, and the metrics of the
    three sets with the predictions for a sample of each, and the trained model. When the learning rate is
    too big and the cost blows up, `diverged` is True and there are no results.

    `sensors` are extra inputs of each record that the page does not show: the
    model trains with them, but the records and the model returned only have X.
    """
    classification = problem == "classification"
    X = np.array(X, dtype=float)
    shown = X.shape[1]
    if sensors is not None:
        X = np.hstack([X, np.array(sensors, dtype=float)])
    sets = split_dataset(X, np.array(y, dtype=float), train_percent, validation_percent)
    X_train, y_train = sets["train"]

    # Normalize with the training set only: validation and test must stay unseen
    mean, std = X_train.mean(axis=0), X_train.std(axis=0)
    # The regression target too, so the cost is comparable whatever its unit is
    y_mean, y_std = (0.0, 1.0) if classification else (y_train.mean(), y_train.std())
    inputs, target = (X_train - mean) / std, (y_train - y_mean) / y_std

    w, b = np.zeros(inputs.shape[1]), 0.0

    def forward(rows):
        z = rows @ w + b
        return sigmoid(z) if classification else z

    def cost():
        output = forward(inputs)
        if classification:
            output = np.clip(output, 1e-12, 1 - 1e-12)
            loss = -np.mean(target * np.log(output) + (1 - target) * np.log(1 - output))
        else:
            loss = np.mean((target - output) ** 2)
        return float(loss + l2 * np.sum(w ** 2))

    rng = np.random.default_rng(0)
    starts = range(0, len(inputs), batch_size)
    updates = len(starts) * epochs
    every = max(1, updates // HISTORY_POINTS)
    history, diverged, update = [{"epoch": 0, "cost": cost()}], False, 0
    for epoch in range(epochs):
        order = rng.permutation(len(inputs))
        for start in starts:
            batch = order[start:start + batch_size]
            error = forward(inputs[batch]) - target[batch]
            # d(MSE) carries a 2 that d(Log Loss) does not
            scale = (1 if classification else 2) / len(batch)
            w = w - learning_rate * (scale * inputs[batch].T @ error + 2 * l2 * w)
            b = b - learning_rate * scale * error.sum()
            update += 1
            diverged = np.abs(w).max() > DIVERGED_COST
            if diverged or update % every == 0 or update == updates:
                current = min(cost(), DIVERGED_COST)
                diverged = diverged or current >= DIVERGED_COST
                history.append({"epoch": epoch + (start + len(batch)) / len(order), "cost": current})
            if diverged:
                break
        if diverged:
            break

    if diverged:
        return {"history": history, "diverged": True, "results": None, "model": None}

    metrics = classification_metrics if classification else regression_metrics
    results = {}
    for name, (rows, actual) in sets.items():
        predictions = forward((rows - mean) / std) * y_std + y_mean
        results[name] = {
            "metrics": metrics(actual, predictions),
            "X": rows[:SAMPLE_ROWS, :shown].tolist(),
            "actual": actual[:SAMPLE_ROWS].tolist(),
            "predicted": predictions[:SAMPLE_ROWS].tolist(),
        }

    # Same model for inputs in their real units, so the page can predict without normalizing
    weights = w * y_std / std
    bias = b * y_std + y_mean - weights @ mean
    if sensors is not None:
        # Fold the sensors into X: add what they usually contribute for given values of X
        inputs = np.column_stack([X_train[:, :shown], np.ones(len(X_train))])
        folded = np.linalg.lstsq(inputs, X_train[:, shown:] @ weights[shown:], rcond=None)[0]
        weights, bias = weights[:shown] + folded[:-1], bias + folded[-1]
    model = {"weights": weights.tolist(), "bias": float(bias)}
    return {"history": history, "diverged": False, "results": results, "model": model}
