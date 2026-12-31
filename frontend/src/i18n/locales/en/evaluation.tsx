import type { Dict } from "../../dict";

export const evaluation: Dict["evaluation"] = {
    title: "Evaluation",
    subtitle: "Explore model evaluation through interactive metrics and real-time loss visualizations.",

    tabs: {
        split: "Splitting the dataset",
        metrics: "Evaluation metrics",
        hyperparameters: "Hyperparameters",
        regularization: "Regularization",
    },

    intro: {
        p1: "After a full training run, we need to ask ourselves several fundamental questions. How do we tell whether training was successful? Are the model's predictions good enough? Will it work properly with data that isn't part of the training set?",
        p2: (
            <>
                This process is called <strong>evaluation</strong>. It tells us whether training was successful and
                whether we chose suitable hyperparameters.
            </>
        ),
    },

    split: {
        p1: (
            <>
                Let's start with the following question: if I have a complete dataset,{" "}
                <strong>how do I split it so that the evaluation of the model is meaningful enough?</strong>
            </>
        ),
        p2: "There is no single right answer, and each problem calls for its own in-depth study. There is, however, an established convention: the dataset is generally split into three sets.",
        sets: {
            train: {
                title: "Training set",
                body: "The data used directly to train the model.",
            },
            validation: {
                title: "Validation set",
                body: "Used after each training run to assess how the hyperparameters should be adjusted and to compare different versions of the model.",
            },
            test: {
                title: "Test set",
                body: "Kept apart until the end and used to assess how well the model generalizes to data it has never seen.",
            },
        },
        ratio: "A common split is 70% / 15% / 15%. With millions of data points, validation and test can take up a much smaller percentage.",
    },

    metrics: {
        p1: "The second fundamental question we need to ask is: which metrics are the right ones to evaluate training?",
        p2: "There are different metrics that help us understand how a model behaves and what it is capable of. They depend on the type of problem, since a regression problem is not evaluated in the same way as a classification one. The most common ones in each category are:",

        regression: {
            heading: "Regression",
            symbols: "y: actual value · ŷ: model prediction · ȳ: mean of the actual values · n: number of records",
            mae: {
                title: "MAE (Mean Absolute Error)",
                body: "The average absolute error between the predictions and the actual values.",
            },
            rmse: {
                title: "RMSE (Root Mean Squared Error)",
                body: "The square root of the mean squared error (MSE). It penalizes the model's large errors especially heavily and is expressed in the same units as the value being predicted.",
            },
            r2: {
                title: "R² (R-squared)",
                body: "Indicates what percentage of the variance in the data the model manages to explain. In other words, how much better it predicts than if it always answered with the mean.",
            },
        },

        classification: {
            heading: "Classification",
            lead: (
                <>
                    When classifying between two classes, positive and negative, there are four possible outcomes, which
                    are collected in the <strong>confusion matrix</strong>:
                </>
            ),
            outcomes: {
                tp: { name: "True positive", short: "TP", body: "predicts positive and is right." },
                tn: { name: "True negative", short: "TN", body: "predicts negative and is right." },
                fp: { name: "False positive", short: "FP", body: "predicts positive, but it was negative." },
                fn: { name: "False negative", short: "FN", body: "predicts negative, but it was positive." },
            },
            matrix: {
                label: "Confusion matrix",
                predicted: "Predicted",
                actual: "Actual",
                positive: "Positive",
                negative: "Negative",
            },
            metricsLead: "The metrics are calculated from them:",
            accuracy: {
                title: "Accuracy",
                body: "The overall proportion of correct predictions. That is, out of all the records, how many the model got right.",
                formula: "(TP + TN) / (TP + TN + FP + FN)",
                warning:
                    'Although it is commonly used as the main measure, it can sometimes be misleading. For example, if only 10 out of 1,000 patients are ill, a model that always answers "healthy" will have 99% accuracy but won\'t detect a single ill patient. It is therefore a good idea to evaluate the model with additional metrics that give a more complete picture of its behavior.',
            },
            precision: {
                title: "Precision",
                body: "Of all the cases the model predicted as positive, how many really were.",
                formula: "TP / (TP + FP)",
            },
            recall: {
                title: "Recall (sensitivity)",
                body: "Of all the actual positives, how many the model detected.",
                formula: "TP / (TP + FN)",
            },
            f1: {
                title: "F1 score",
                body: "The harmonic mean of precision and recall. It is only high if both are.",
                formula: "2 · (Precision · Recall)\n/ (Precision + Recall)",
            },
        },

        goodModel: {
            heading: "When is a model good?",
            body: "How demanding we need to be before calling a model good depends on the characteristics and nature of the problem. For example, detecting diseases is far more critical and demands greater reliability than predicting whether the stock of a certain product will sell this season.",
        },
    },

    hyperparameters: {
        what: {
            heading: "What are hyperparameters and why do they matter?",
            p1: "Hyperparameters are the set of configurations chosen before training that determine how the model learns and how it performs along the way. Selecting and tuning them is one of the key disciplines in Artificial Intelligence.",
            distinction:
                "They should not be confused with the parameters (weights and bias). The model learns the parameters during training; we choose the hyperparameters before we start.",
            p2: "Choosing them well is almost as important as having a high-quality dataset, since it can be the difference between a model that performs superbly and one that is completely useless.",
        },

        list: {
            lead: "In the previous sections you have already had a first glimpse of some of them, such as the learning rate. Some of the most important ones in the algorithms studied so far are:",
            learningRate: {
                title: "Learning rate",
                body: 'Controls the size of the steps the model takes when adjusting its parameters. If it is too small, training will be excessively slow. If it is too large, the algorithm will "bounce" from side to side without reaching the global minimum.',
            },
            batchSize: {
                title: "Batch size",
                body: "Determines how many records from the dataset are passed to the algorithm at once during training. It is key in computational terms and is limited by the machine's memory. With a very large batch, each epoch usually takes less time, but the system is put under strain and can be pushed to a critical point. A very small batch uses less memory but significantly increases training time.",
            },
            epochs: {
                title: "Number of epochs",
                body: "The number of times the algorithm goes through the entire training set. Once all the batches have been processed, we say that an epoch has been completed. For example, with 1,000 records and batches of 100, each epoch has 10 iterations. A small number shortens training, but at the risk of the algorithm not reaching the minimum error. A large number gives it more chances to get close to it, although without any guarantee, in exchange for much longer training.",
            },
        },

        cost: {
            p1: "Keep in mind that factors such as time are crucial when training an AI system. We might think it is always best to use a small learning rate, a small batch size and a large number of epochs to get close to the minimum cost. However, training sets are generally huge and often contain millions of records, so the cost in time and money can be significant.",
            example:
                "For example, a poor choice of hyperparameters can turn a training run of a few days into one of months, and tens of euros into thousands. That is why choosing them is no trivial matter.",
            outro: "Along this journey we will meet many other hyperparameters; this is just a small sample. Next, you will have the chance to play with them and see how they affect the model's performance.",
        },
    },

    regularization: {
        overfitting: {
            heading: "Overfitting and regularization",
            p1: "Another fundamental question that may come up at this point is: if the metrics on the training set were good, why does the validation set matter?",
            p2: "To answer it, let's imagine the following example. We train a model that predicts whether an engine will fail once it is put into production, and its metrics on the training set, such as the F1 score, are very high. It seems to work really well. However, when we try it on the validation set, we see its metrics plummet.",
            p3: (
                <>
                    What happened? The answer is a problem called <strong>overfitting</strong>. Our model hasn't really
                    learned from the data; it has "memorized" it. That is why it fails on data that isn't in the training
                    set.
                </>
            ),
            p4: "This is why the validation set matters: the metrics computed on it tell us whether the model is generalizing well.",
        },

        technique: {
            heading: "How do we avoid it?",
            p1: (
                <>
                    To avoid this problem there is a set of techniques known as <strong>regularization</strong>. Their goal
                    is to keep the model from memorizing the noise in the data and to help it generalize better. The most
                    notable ones include <strong>L1</strong>, <strong>L2</strong> and, for neural networks,{" "}
                    <strong>dropout</strong>.
                </>
            ),
            p2: (
                <>
                    For simplicity, in this section we will only explore L2 regularization, also known as{" "}
                    <strong>Ridge</strong>. During training, this technique adds a penalty to the cost function that grows
                    with the size of the weights. This way, the model avoids very large weights, which tend to make it too
                    sensitive to small changes in the data.
                </>
            ),
            regression: "Regression",
            classification: "Classification",
            terms: "The first term is the cost function you already know, and the second is the penalty. The bias is not normally penalized.",
            lambda: (
                <>
                    The <strong>strength (λ)</strong> is the hyperparameter that controls regularization. If it is 0, there
                    is no penalty; the larger it is, the more the weights shrink.
                </>
            ),
        },

        balance: {
            heading: "Finding the balance",
            p1: "When we apply regularization, we accept a slightly higher error on the training set in exchange for better generalization to data the model hasn't seen.",
            p2: (
                <>
                    If we overdo it, we cause the opposite problem: <strong>underfitting</strong>. We will have penalized the
                    weights so much that the error shoots up even on the training set.
                </>
            ),
            table: {
                situation: "Situation",
                training: "Training error",
                validation: "Validation error",
                high: "High",
                low: "Low",
                underfitting: "Underfitting",
                good: "Good fit",
                overfitting: "Overfitting",
            },
        },

        test: {
            heading: "The acid test: the test set",
            p1: "Finally, we can't forget our test set. Since it played no part in training or validation, it is the definitive exam for assessing performance.",
            p2: "If the metrics are good, we can conclude that our model generalizes well and that training was a success. If not, we will need to reassess aspects such as the quality of the dataset, the algorithm used or the training process as a whole.",
        },

        yourTurn: {
            heading: "Now it's your turn!",
            body: "In the next section you will be able to train regression and classification models from scratch: you will choose the right dataset split and the right hyperparameters, evaluate the metrics and, ultimately, visualize in depth every step of training and of the inference process.",
        },
    },

    playground: {
        reset: "Reset",

        regression: {
            title: "Play with the regression metrics",
            subtitle: "A model predicts the price of five homes from their floor area.",
            plotLabel: "Actual price of each home and the model's line",
            pointLabel: (area) => `Actual price of the ${area} m² home, in thousands of euros`,
            xLabel: "Floor area (m²)",
            yLabel: "Price (thousands of €)",
            price: (value) => `€${value}k`,

            mae: {
                tab: "MAE",
                question: "How far off am I on average?",
                how: "Drag the points up and down. Each red line is an error: the distance between the actual price and the one the line predicts.",
                takeaway:
                    "The MAE is the average of those distances. It doesn't matter whether the model overshoots or falls short: only the size of the error counts.",
            },
            rmse: {
                tab: "RMSE",
                question: "What if one mistake is much bigger than the rest?",
                how: "Each error is now drawn as a square. Try the two example cases and compare the RMSE with the MAE.",
                takeaway:
                    "Both cases have the same MAE, but the RMSE is much higher when all the error is concentrated in a single mistake: squaring makes large errors weigh more.",
                spread: "Evenly spread errors",
                outlier: "One large error",
            },
            r2: {
                tab: "R²",
                question: "Does the model beat always answering with the mean?",
                how: "Move the line's weight and bias. The dashed line is the mean price: compare the model's errors (red) with those of always answering with the mean (orange).",
                takeaway:
                    "A 1 is a perfect model and a 0 is the same as always answering with the mean. If the model predicts even worse than the mean, R² is negative.",
                weight: "Weight (w)",
                bias: "Bias (b)",
                useMean: "Answer the mean",
                useBest: "Best line",
                modelError: "Model error (sum of squares)",
                meanError: "Mean error (sum of squares)",
                positive: (share) => `The model explains ${share} of the variance in prices.`,
                zero: "The model does no better than always answering with the mean.",
                negative: "Negative: the model predicts worse than always answering with the mean.",
                undefined: "undefined",
                undefinedNote: "All the prices are the same, so there is no variance to explain.",
            },
        },

        classification: {
            title: "Play with the classification metrics",
            subtitle: "A model tries to detect which patients are ill.",

            accuracy: {
                tab: "Accuracy",
                question: "Is a model with 99% accuracy any good?",
                how: "This model always answers \"healthy\". Change how many of the 1,000 patients are ill and watch the accuracy.",
                takeaway:
                    "When one class is very rare, accuracy can be extremely high even if the model doesn't detect a single case.",
                ill: "Ill patients",
                missed: "Ill patients missed",
                healthyTile: "Healthy: correct",
                illTile: "Ill: not detected",
                tileNote: (n) => `Each tile stands for ${n} patients.`,
            },
            precision: {
                tab: "Precision",
                question: "Whenever the model predicts \"ill\", is it right?",
                how: "Drag the threshold: the model predicts \"ill\" for the patients in the shaded area. Precision only looks at those patients.",
                takeaway:
                    "With a higher threshold, the model only says \"ill\" when it is very sure, and precision usually goes up. In exchange, it misses more ill patients.",
            },
            recall: {
                tab: "Recall",
                question: "Of all the ill patients, how many does it detect?",
                how: "Drag the threshold: the model predicts \"ill\" for the patients in the shaded area. Recall only looks at those who really are ill: the ones left in gray are the ones it misses.",
                takeaway:
                    "With a lower threshold, more ill patients are detected and recall goes up. In exchange, there are usually more false alarms and precision drops.",
            },
            threshold: {
                label: "Threshold",
                axis: "Probability of being ill according to the model",
                illRow: "Ill",
                healthyRow: "Healthy",
                hit: "Ill patient detected",
                falseAlarm: "False alarm",
                notFlagged: "The model predicts \"healthy\"",
                undefined: "undefined",
            },
            f1: {
                tab: "F1 score",
                question: "Can a good metric make up for a bad one?",
                how: "Move precision and recall, and compare the F1 score with the plain mean.",
                takeaway:
                    "The F1 score is never above the plain mean: the lower of the two drags it down. For it to be high, both have to be high.",
                average: "Plain mean",
            },
        },
    },
};
