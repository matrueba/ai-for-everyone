import type { Dict } from "../../dict";

export const modelTraining: Dict["modelTraining"] = {
    title: "Train the models",
    subtitle: "It's your turn! Put what you've learned into practice by training real AI models.",

    tabs: {
        regression: "Regression",
        classification: "Classification",
    },

    wizard: {
        label: "Training steps",
        progress: (step, total) => `Step ${step} of ${total}`,
        steps: {
            intro: "The problem",
            split: "Split",
            training: "Training",
            metrics: "Metrics",
            validation: "Validation",
            test: "Test",
        },
        back: "Back",
        next: "Next",
        restart: "Start over",
        retrain: "Train again",
        trainFirst: "Train the model to continue.",
        diverged: "The cost has blown up and there is no model to evaluate.",
        loading: "Loading the data…",
        loadError: "The data could not be loaded",
        trainError: "The model could not be trained",
        backendHint: "Check that the backend is running and try again.",
    },

    sets: {
        train: "Training",
        validation: "Validation",
        test: "Test",
    },

    variables: {
        battery: { name: "Battery capacity", short: "Battery", unit: "kWh" },
        weight: { name: "Vehicle weight", short: "Weight", unit: "kg" },
        drag: { name: "Drag coefficient (Cd), between 0.19 and 0.42", short: "Cd", unit: "" },
        toxicity: { name: "Toxicity, from 1 (lowest) to 5 (highest)", short: "Toxicity", unit: "" },
        exposure: { name: "Exposure time", short: "Exposure", unit: "h" },
        age: { name: "Age of the person", short: "Age", unit: "years" },
    },

    problems: {
        regression: {
            heading: "How many kilometers can an electric car travel?",
            problem:
                "A manufacturer wants to estimate the range of an electric vehicle. To do so, it has the specifications of other vehicles and the kilometers each one covers.",
            goal: "The goal is to train a linear regression model that predicts the range of a vehicle from its features.",
            hidden: "Each record also includes 200 readings from the vehicle's sensors, such as temperatures, voltages or tire pressure. The model uses them too, although they are not shown here.",
            target: { name: "Range", short: "Range", unit: "km" },
            goodMetrics: (goal) => (
                <>
                    Since we are predicting a number, we will use <strong>MAE</strong> and <strong>RMSE</strong>, which tell
                    us how many kilometers the model is off by, and <strong>R²</strong>, which tells us how much of the
                    variation in range it explains. We are looking for an MAE of at most <strong>{goal("mae")}</strong>, an RMSE of at
                    most <strong>{goal("rmse")}</strong> and an R² of at least <strong>{goal("r2")}</strong>.
                </>
            ),
        },
        classification: {
            heading: "Does exposure to a pollutant cause disease?",
            problem:
                "A medical team is studying a group of people who have been exposed to different pollutants. For each person, it knows the conditions of the exposure and whether or not they developed the disease.",
            goal: "The goal is to train a logistic regression model that predicts whether a person will fall ill from three features.",
            hidden: null,
            target: { name: "Disease (yes or no)", short: "Disease", unit: "" },
            goodMetrics: (goal) => (
                <>
                    There are more healthy people than ill ones, so <strong>accuracy</strong> can be misleading. We will look
                    at <strong>recall</strong>, because missing an ill person is the most serious mistake, and at the{" "}
                    <strong>F1 score</strong>, which balances it with precision. We are looking for an F1 score of at least{" "}
                    <strong>{goal("f1")}</strong>.
                </>
            ),
        },
    },

    intro: {
        variables: "The variables",
        dataset: "The dataset",
        datasetNote: (count) => `${count} synthetically generated records. Here are the first ones:`,
        metrics: "What would good metrics look like?",
    },

    split: {
        heading: "Split the dataset",
        lead: "Decide how many records the model will use to learn and how many you set aside to check whether it has learned well. The test set is whatever is left.",
        records: (count) => `${count} records`,
        resets: "If you change the split, you will have to train the model again.",
    },

    training: {
        heading: "Choose the hyperparameters and train",
        lead: "Press Train: the model will go through the training set epoch by epoch and you will see how the cost changes.",
        normalized:
            "Before starting, the data is normalized so that a variable with large numbers does not dominate the others.",
        learningRate: { label: "Learning rate", hint: "Size of each step." },
        epochs: { label: "Epochs", hint: "Passes over the whole set." },
        batchSize: { label: "Batch size", hint: "Records used in each adjustment." },
        l2: { label: "Strength (λ)", hint: "How strong L2 regularization is. 0 turns it off." },
        train: "Train",
        reset: "Reset training",
        chart: {
            title: { regression: "Cost (MSE) per epoch", classification: "Cost (Log Loss) per epoch" },
            epoch: "Epoch",
            cost: "Cost",
            empty: "The cost will be plotted here",
        },
        running: "Training…",
    },

    metrics: {
        mae: "MAE",
        rmse: "RMSE",
        r2: "R²",
        accuracy: "Accuracy",
        precision: "Precision",
        recall: "Recall",
        f1: "F1 score",
        metric: "Metric",
        undefined: "Undefined",
        goal: "Goal",
    },

    plot: {
        title: "Actual vs. predicted range",
        actual: "Actual (km)",
        predicted: "Predicted (km)",
        note: (count) => `Each point is a vehicle from a sample of ${count}. The closer it is to the diagonal, the better the prediction.`,
    },

    results: {
        heading: "How well has it learned?",
        lead: "These are the model's metrics on the training set, that is, on the same data it used to learn.",
        note: "Good metrics here are not enough: the model could have memorized the data. To find out whether it generalizes, we need to try it on the validation set.",
    },

    validation: {
        heading: "Evaluate the model on the validation set",
        lead: "Now the model predicts records it didn't use to learn. Compare its metrics with the training ones.",
        good: "This is looking good! How about we try the test set?",
        underfitting:
            "The model doesn't reach the goal even on the training data: this is underfitting. Review the hyperparameters and train it again.",
        overfitting:
            "The metrics get clearly worse on the validation set: this is overfitting. The model has adapted too closely to the training data. Review the hyperparameters and train it again.",
        short: "The model comes close but doesn't reach the goal on the validation set. Review the hyperparameters and train it again.",
        test: "Evaluate on the test set",
    },

    test: {
        heading: "The final exam: the test set",
        lead: "The model faces records that played no part in any decision. This is how it would behave in the real world.",
        samples: "Some predictions",
        actual: "Actual",
        predicted: "Prediction",
        yes: "Yes",
        no: "No",
        probabilityNote:
            "The percentage is the probability of falling ill calculated by the model. From 50% upwards, it predicts yes.",
        tryIt: {
            heading: "Try the model with your own data",
            lead: "Choose the values and the model will make its prediction right away.",
            hidden: "The sensor readings are estimated from these three values.",
            result: { regression: "Estimated range", classification: "Probability of falling ill" },
            answer: "Will they fall ill?",
        },
        failTitle: "Not yet",
        fail: (metrics) =>
            `The model doesn't reach the goal for ${metrics}. Train it again with other hyperparameters or change how the data is split.`,
        passTitle: "Congratulations!",
        pass: "Your model has reached the goal on the test set. It generalizes well to data it had never seen."
    },
};
